import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const key = process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

async function main() {
  const rs = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
  const data = await rs.json();
  console.log("AVAILABLE MODELS:", data.models?.map((m: any) => m.name).filter((n: string) => n.includes('embed')));
}
main();
