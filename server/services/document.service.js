const axios = require('axios');
const KnowledgeDoc = require('../models/KnowledgeDoc');

/**
 * Standardized character-based chunking with sliding overlap offsets
 * to avoid dividing contextual elements at chunk edges.
 */
const chunkText = (text, chunkSize = 600, overlap = 120) => {
  if (!text || text.trim() === '') return [];
  
  const chunks = [];
  let index = 0;

  while (index < text.length) {
    const chunk = text.substring(index, index + chunkSize).trim();
    if (chunk.length > 10) { // Avoid trivial trailing snippets
      chunks.push(chunk);
    }
    index += chunkSize - overlap;
  }

  return chunks;
};

/**
 * Calls OpenAI Embeddings API to generate 1536-dimensional vectors
 */
const generateEmbedding = async (text) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your-openai-api-key-here') {
    return null; // Silent fallback to TF-IDF similarity offline
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/embeddings',
      {
        input: text,
        model: 'text-embedding-3-small', // 1536 dims
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    return response.data.data[0].embedding;
  } catch (error) {
    console.error('Failed to generate embedding from OpenAI:', error.response?.data || error.message);
    return null;
  }
};

/**
 * Standardized ingestion method taking raw text, chunking it, generating vectors, and writing chunks to MongoDB
 */
const ingestDocument = async (title, rawContent, sourceFile = 'Manual Upload') => {
  try {
    const chunks = chunkText(rawContent);
    const savedChunks = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunkTextContent = chunks[i];
      const chunkTitle = `${title} [Part ${i + 1}/${chunks.length}]`;
      
      // Calculate OpenAI vectors if enabled
      const embedding = await generateEmbedding(chunkTextContent);

      const doc = await KnowledgeDoc.create({
        title: chunkTitle,
        content: chunkTextContent,
        sourceFile,
        embedding: embedding || undefined,
      });

      savedChunks.push(doc);
    }

    return {
      success: true,
      chunkCount: chunks.length,
      chunks: savedChunks.map(c => ({ id: c._id, title: c.title }))
    };
  } catch (error) {
    console.error('Document ingestion failed:', error);
    throw error;
  }
};

module.exports = { chunkText, generateEmbedding, ingestDocument };
