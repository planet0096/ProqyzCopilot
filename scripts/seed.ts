import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const GITBOOK_SPACE_ID = process.env.GITBOOK_SPACE_ID;
const GITBOOK_API_TOKEN = process.env.GITBOOK_API_TOKEN;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME || process.env.PINECONE_INDEX || 'supportbot'; // Default index name

if (!GITBOOK_API_TOKEN || !GITBOOK_SPACE_ID || !GOOGLE_API_KEY || !PINECONE_API_KEY) {
  console.error('Missing required environment variables. Please check your .env.local file.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

// Interfaces for GitBook API responses
interface GitBookPage {
  id: string;
  title: string;
  path?: string;
  pages?: GitBookPage[];
}

interface GitBookPageContent {
  document: {
    nodes: any[];
  };
}

// Helper to chunk text
function chunkText(text: string, maxTokens: number = 800): string[] {
  // A simple chunking strategy by paragraphs, then splitting large paragraphs by sentences if needed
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

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// Convert GitBook AST to Markdown/Text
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
        if (node.nodes) {
          text += extractTextFromDocument(node.nodes);
        }
    }
  }
  return text;
}


async function fetchGitBookPages(spaceId: string, token: string): Promise<GitBookPage[]> {
  console.log(`Fetching pages for space: ${spaceId}...`);
  const response = await fetch(`https://api.gitbook.com/v1/spaces/${spaceId}/content`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch pages: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  // Flatten the page tree
  const pages: GitBookPage[] = [];
  function extractPages(pageNode: any) {
    if (!pageNode) return;
    pages.push({ id: pageNode.id, title: pageNode.title, path: pageNode.path });
    if (pageNode.pages) {
      pageNode.pages.forEach(extractPages);
    }
  }

  // Debug GitBook response
  console.log('API Response Keys:', Object.keys(data));
  if (data.pages) {
      data.pages.forEach(extractPages);
  } else if (data.page) {
      extractPages(data.page);
  } else {
      console.log('Unrecognized response structure:', JSON.stringify(data, null, 2).substring(0, 500));
  }
  return pages;
}

async function fetchPageContent(spaceId: string, pageId: string, token: string): Promise<string> {
  const response = await fetch(`https://api.gitbook.com/v1/spaces/${spaceId}/content/page/${pageId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    console.error(`Failed to fetch content for page ${pageId}: ${response.status}`);
    return '';
  }

  const data = await response.json();
  if (!data.document || !data.document.nodes) {
    console.log(`Page ${pageId} has no document content.`);
    return '';
  }

  return extractTextFromDocument(data.document.nodes);
}


async function generateEmbeddings(textChunks: string[]): Promise<number[][]> {
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
    const embeddings: number[][] = [];
    
    for (const chunk of textChunks) {
        // Embed content
         const result = await model.embedContent(chunk);
         embeddings.push(result.embedding.values);
    }
    
    return embeddings;
}


async function main() {
  try {
    const index = pinecone.Index(PINECONE_INDEX_NAME);
    
    // 1. Fetch all pages
    const pages = await fetchGitBookPages(GITBOOK_SPACE_ID!, GITBOOK_API_TOKEN!);
    console.log(`Found ${pages.length} pages.`);

    // 2. Process each page
    let totalChunks = 0;
    for (const page of pages) {
      console.log(`Processing page: ${page.title} (${page.id})`);
      const content = await fetchPageContent(GITBOOK_SPACE_ID!, page.id, GITBOOK_API_TOKEN!);
      
      if (!content.trim()) {
        console.log(`Skipping empty page: ${page.title}`);
        continue;
      }

      // 3. Chunk the text
      // We prepend the page title to provide better context for each chunk.
      const chunkedContent = chunkText(`Title: ${page.title}\n\n${content}`);
      
      if (chunkedContent.length === 0) continue;

      // 4. Generate Embeddings
      console.log(`Generating embeddings for ${chunkedContent.length} chunks...`);
      const embeddings = await generateEmbeddings(chunkedContent);

      // 5. Upsert to Pinecone
      console.log(`Upserting to Pinecone...`);
      const pineconeRecords = chunkedContent.map((chunk, i) => ({
        id: `${page.id}-chunk-${i}`,
        values: embeddings[i],
        metadata: {
          title: page.title,
          urlPath: page.path || '',
          text: chunk,
        },
      }));

      const batchSize = 100;
      for (let i = 0; i < pineconeRecords.length; i += batchSize) {
         const batch = pineconeRecords.slice(i, i + batchSize);
         await index.upsert({ records: batch });
      }
      totalChunks += chunkedContent.length;
    }

    console.log(`\n✅ Successfully indexed ${totalChunks} chunks into Pinecone!`);

  } catch (error) {
    console.error('Error during indexing:', error);
    process.exit(1);
  }
}

main();
