import { ChromaClient } from "chromadb";
import { DefaultEmbeddingFunction } from "@chroma-core/default-embed";
import { env } from "../config/env.js";

const embedder = new DefaultEmbeddingFunction();
const chromaUrl = new URL(env.chromaUrl);
const client = new ChromaClient({
  host: chromaUrl.hostname,
  port: Number(chromaUrl.port || (chromaUrl.protocol === "https:" ? 443 : 80)),
  ssl: chromaUrl.protocol === "https:"
});

export async function storeSyllabusEmbeddings({ syllabusId, userId, chunks }) {
  try {
    const collection = await client.getOrCreateCollection({ name: "dan_syllabi", embeddingFunction: embedder });
    await collection.add({
      ids: chunks.map((_, index) => `${syllabusId}-${index}`),
      documents: chunks,
      metadatas: chunks.map(() => ({ syllabusId: String(syllabusId), userId: String(userId) }))
    });
  } catch (error) {
    console.warn("ChromaDB unavailable, continuing without vector storage:", error.message);
  }
}

export async function retrieveContext(query, userId) {
  try {
    const collection = await client.getOrCreateCollection({ name: "dan_syllabi", embeddingFunction: embedder });
    const result = await collection.query({
      queryTexts: [query],
      nResults: 4,
      where: { userId: String(userId) }
    });
    return result.documents?.[0]?.join("\n\n") || "";
  } catch {
    return "";
  }
}

export function chunkText(text, size = 1200) {
  const words = text.split(/\s+/);
  const chunks = [];
  for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(" "));
  return chunks.filter(Boolean);
}
