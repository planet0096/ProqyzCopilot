import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const PINECONE_API_KEY = process.env.PINECONE_API_KEY!;
const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME || process.env.PINECONE_INDEX || 'supportbot';

if (!PINECONE_API_KEY) {
  console.error('Missing PINECONE_API_KEY in .env.local');
  process.exit(1);
}

const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

async function checkPinecone() {
  try {
    const index = pinecone.Index(PINECONE_INDEX_NAME);
    
    // 1. Get overall index statistics
    const stats = await index.describeIndexStats();
    console.log('\n--- Pinecone Index Stats ---');
    console.log(`Total Vectors: ${stats.totalRecordCount}`);
    
    // 2. Fetch a few vectors to see what's inside
    console.log('\n--- Sample Records in DB ---');
    const listResult = await index.listPaginated({ limit: 5 });
    
    if (listResult.vectors && listResult.vectors.length > 0) {
        for (const vector of listResult.vectors) {
            console.log(`- ID: ${vector.id}`);
        }
    } else {
        console.log('No records found in database.');
    }

    console.log('\n✅ Connection successful!');
  } catch (error) {
    console.error('Error connecting to Pinecone:', error);
  }
}

checkPinecone();
