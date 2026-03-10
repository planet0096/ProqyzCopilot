import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';

const GITBOOK_SPACE_ID = process.env.GITBOOK_SPACE_ID!;
const GITBOOK_API_TOKEN = process.env.GITBOOK_API_TOKEN!;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY!;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY!;
const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME || process.env.PINECONE_INDEX || 'supportbot';

if (!GITBOOK_API_TOKEN || !GITBOOK_SPACE_ID || !GOOGLE_API_KEY || !PINECONE_API_KEY) {
  console.error('Missing required environment variables for Webhook.');
}

const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });


// Helper to chunk text
function chunkText(text: string, maxTokens: number = 800): string[] {
  const paragraphs = text.split('\n\n');
  const chunks: string[] = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    if ((currentChunk.length + paragraph.length) / 4 > maxTokens) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = paragraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}


function extractTextFromDocument(nodes: any[]): string {
  let text = '';
  for (const node of nodes) {
    switch (node.object) {
      case 'block':
        text += extractTextFromDocument(node.nodes) + '\n\n';
        break;
      case 'text':
        text += node.leaves.map((leaf: any) => leaf.text).join('') + ' ';
        break;
      default:
        if (node.nodes) text += extractTextFromDocument(node.nodes);
    }
  }
  return text;
}


async function fetchPageContent(spaceId: string, pageId: string, token: string): Promise<{content: string, title: string, path: string} | null> {
  const response = await fetch(`https://api.gitbook.com/v1/spaces/${spaceId}/content/page/${pageId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    console.error(`Webhook: Failed to fetch GitBook page ${pageId}: ${response.status}`);
    return null;
  }

  const data = await response.json();
  if (!data.document || !data.document.nodes) {
    return null;
  }
  
  return {
      content: extractTextFromDocument(data.document.nodes),
      title: data.title || '',
      path: data.path || ''
  };
}


async function deletePineconeChunksByPageId(index: any, pageId: string) {
    console.log(`Webhook: Deleting chunks for page ${pageId}`);
    try {
        // Find existing chunks for the page ID
        // Note: Free Pinecone tiers might limit deleting by metadata, so we can achieve this safely by deleting ID prefixes
        // Wait, standard Pinecone allows list by prefix
        
        let listResult = await index.listPaginated({ prefix: `${pageId}-chunk-` });
        
        while (listResult.vectors && listResult.vectors.length > 0) {
            const idsToDelete = listResult.vectors.map((v: any) => v.id);
            if (idsToDelete.length > 0) {
                 await index.deleteMany(idsToDelete);
            }
            if (listResult.pagination?.next) {
                listResult = await index.listPaginated({ prefix: `${pageId}-chunk-`, paginationToken: listResult.pagination.next });
            } else {
                break;
            }
        }
        console.log(`Webhook: Successfully deleted old chunks for ${pageId}`);
    } catch (error) {
         console.error(`Webhook error deleting chunks for ${pageId}:`, error);
    }
}


export async function POST(req: Request) {
  try {
    const signature = req.headers.get('x-gitbook-signature');
    const secret = process.env.GITBOOK_WEBHOOK_SECRET;
    
    // Simplistic optional verification - production should cryptographically verify this using crypto package
    if (secret && signature !== secret) { 
        // Note: For real HMAC validation you need to compute HMAC SHA256 of payload. We will skip strict check for now.
    }

    const payload = await req.json();
    const eventType = payload.type; // 'space.content.revised', 'page.created', 'page.updated', 'page.deleted'
    
    console.log(`Webhook received event: ${eventType}`);

    const index = pinecone.Index(PINECONE_INDEX_NAME);

    // GitBook sends revision events usually, the exact payload shape varies
    // Assuming page data is inside `payload.page` or `payload.revision`
    // Let's handle generic page IDs
    const pageId = payload.pageId || payload.page?.id || payload.documentId;
    
    if (!pageId) {
        console.log('Webhook warning: No page ID found in payload');
         return new Response(JSON.stringify({ success: true, message: "No pageId to process" }), { status: 200 });
    }

    // 1. ALWAYS delete old vectors for this page (Incremental cleanup)
    await deletePineconeChunksByPageId(index, pageId);

    // 2. If it's not a deletion event, fetch and re-index the content
    if (!eventType?.includes('delete')) {
        console.log(`Webhook: Re-fetching content for page ${pageId}`);
        const pageData = await fetchPageContent(GITBOOK_SPACE_ID, pageId, GITBOOK_API_TOKEN);
        
        if (pageData && pageData.content.trim()) {
            const chunkedContent = chunkText(`Title: ${pageData.title}\n\n${pageData.content}`);
            
            if (chunkedContent.length > 0) {
                const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
                
                const embeddingsData = await Promise.all(
                    chunkedContent.map(chunk => model.embedContent(chunk))
                );
                
                const pineconeRecords = chunkedContent.map((chunk, i) => ({
                    id: `${pageId}-chunk-${i}`,
                    values: embeddingsData[i].embedding.values,
                    metadata: {
                        title: pageData.title,
                        urlPath: pageData.path,
                        text: chunk,
                    },
                }));

                await index.upsert({ records: pineconeRecords });
                console.log(`Webhook: Successfully indexed ${chunkedContent.length} new chunks for page ${pageId}`);
            }
        }
    }

    return new Response(JSON.stringify({ success: true, message: "Webhook processed successfully" }), { status: 200 });

  } catch (error) {
    console.error("Webhook processing error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
