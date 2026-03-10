import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import { generateText, streamText } from 'ai';
import { google } from '@ai-sdk/google';

// Environment variables
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY!;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY!;
const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME || process.env.PINECONE_INDEX || 'supportbot';

if (!GOOGLE_API_KEY || !PINECONE_API_KEY) {
  throw new Error("Missing required environment variables for API connection.");
}

const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

// System Instruction
const SYSTEM_PROMPT = `You are a helpful and professional customer support chatbot.
Your job is to answer user queries accurately based ONLY on the provided Documentation Guide below.
If the answer is not contained within the given context, gracefully inform the user that you don't have that information. Do not makeup answers or hallucinate.
Maintain a friendly and concise tone. Format your answers clearly (use bullet points or lists if applicable).
IMPORTANT: When you provide an answer from the documentation, ALWAYS append the sources you used at the very end of your response EXACTLY in the following format:

---SOURCES---
- [Source Document Title](URL)
- [Another Source Title](URL)`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    
    // Get the latest user message
    const lastUserMessage = messages[messages.length - 1];
    
    if (!lastUserMessage || lastUserMessage.role !== 'user') {
      return new Response(JSON.stringify({ error: "No user message found" }), { status: 400 });
    }

    const query = lastUserMessage.content;

    // 1. Embed the user query
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
    const queryEmbeddingResult = await model.embedContent(query);
    const queryEmbedding = queryEmbeddingResult.embedding.values;

    // 2. Query Pinecone
    const index = pinecone.Index(PINECONE_INDEX_NAME);
    const queryResponse = await index.query({
      vector: queryEmbedding,
      topK: 5, // Retrieve top 5 most relevant documentation chunks
      includeMetadata: true,
    });

    // 3. Construct Context from Retrieved Chunks
    const contextChunks = queryResponse.matches
      .map((match) => {
        const metadata = match.metadata as any;
        // Fix the path correctly for standard GitBook urls
        let urlPath = metadata.urlPath || '';
        urlPath = urlPath.replace(/^\/+|\/+$/g, '');
        return `[Source Document: ${metadata.title} | URL: https://docs.spacetree.org/${urlPath}]\n${metadata.text}`;
      })
      .join('\n\n---\n\n');

    const augmentedSystemPrompt = `${SYSTEM_PROMPT}\n\n=== DOCUMENTATION CONTEXT ===\n${contextChunks}\n===========================`;

    // 4. Stream response back using ai-sdk
    const result = streamText({
      model: google('gemini-2.5-flash'), // or gemini-1.5-pro for more complex reasoning
      system: augmentedSystemPrompt,
      messages: messages, // Send full conversation history
    });

    return result.toDataStreamResponse();

  } catch (error) {
    console.error("Error in chat API route:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
