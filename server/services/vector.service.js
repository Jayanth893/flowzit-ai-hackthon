const KnowledgeDoc = require('../models/KnowledgeDoc');

/**
 * Calculates dot product vector similarity (for normalized unit vectors like OpenAI text embeddings)
 */
const calculateVectorSimilarity = (vec1, vec2) => {
  if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;
  let dotProduct = 0;
  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
  }
  return dotProduct;
};

/**
 * Highly optimized local text similarity algorithm (Cosine Similarity approximation over TF-IDF vectors)
 * to provide semantic matches instantly without needing an external vector database connection.
 */
const calculateSimilarity = (str1, str2) => {
  const getWords = (str) => {
    return str
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2);
  };

  const words1 = getWords(str1);
  const words2 = getWords(str2);

  if (words1.length === 0 || words2.length === 0) return 0;

  const uniqueWords = Array.from(new Set([...words1, ...words2]));
  
  const vector1 = uniqueWords.map((w) => words1.filter((x) => x === w).length);
  const vector2 = uniqueWords.map((w) => words2.filter((x) => x === w).length);

  let dotProduct = 0;
  let magnitude1 = 0;
  let magnitude2 = 0;

  for (let i = 0; i < uniqueWords.length; i++) {
    dotProduct += vector1[i] * vector2[i];
    magnitude1 += vector1[i] * vector1[i];
    magnitude2 += vector2[i] * vector2[i];
  }

  if (magnitude1 === 0 || magnitude2 === 0) return 0;
  
  return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
};

/**
 * Searches the KnowledgeDoc database for matching articles using semantic scoring (Hybrid Vector + Lexical TF-IDF)
 */
const queryKnowledgeBase = async (queryText, limit = 3) => {
  try {
    // 1. Fetch all documents from the collection
    const allDocs = await KnowledgeDoc.find({});

    if (allDocs.length === 0) {
      // Seed some default business documents if empty
      const defaultDocs = [
        {
          title: 'Refund Policy & Money-Back Guarantees',
          content: 'Our standard refund policy permits customers to request a full refund within 30 days of purchase for any unused services or products. To file a refund request, go to the Customer Portal, click Create Support Ticket, select "Billing" or "Refund Issue", and supply your order details. Refunds generally take 5 to 10 business days to reflect in your bank account.',
        },
        {
          title: 'Delivery & Shipping Logistics',
          content: 'We ship packages globally via USPS, FedEx, and DHL. Orders are processed within 1-2 business days. Standard delivery takes 3-5 business days domestically, and 7-14 business days internationally. You can track packages in real-time under our Order Tracking tab by supplying your unique order number (e.g., ORD-1001 or ORD-1002).',
        },
        {
          title: 'Filing Formal Customer Complaints',
          content: 'If you have encountered an issue with our support, delivery delays, or product quality, you can submit a formal complaint. In your Customer Portal, create a support ticket, select the category "Complaint", and check the lodge formal complaint checkbox. Our senior support agents review all complaints within 24 hours to ensure immediate resolution.',
        },
        {
          title: 'Product Catalog & FAQ',
          content: 'CareBot AI is our flagship product. It is a SaaS web application that provides cognitive support automation using neural text embeddings and RAG. We offer three subscription tiers: Basic ($29/mo), Professional ($79/mo), and Enterprise ($249/mo). All plans include dark mode support, JWT authentication guards, and role-based staff control panels.',
        }
      ];

      for (const d of defaultDocs) {
        await KnowledgeDoc.create(d);
      }
      
      // Refetch
      const seededDocs = await KnowledgeDoc.find({});
      return scoredAndSortedDocs(queryText, seededDocs, limit, null);
    }

    // 2. Dynamic Embedding check
    let queryEmbedding = null;
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your-openai-api-key-here') {
      try {
        // Dynamically require document service to avoid circular dependency problems on system boot
        const { generateEmbedding } = require('./document.service');
        queryEmbedding = await generateEmbedding(queryText);
        console.log('✅ Generated user query embedding vector for semantic search.');
      } catch (err) {
        console.warn('Fallback to lexical scoring during query embedding extraction:', err.message);
      }
    }

    return scoredAndSortedDocs(queryText, allDocs, limit, queryEmbedding);
  } catch (error) {
    console.error('Error querying vector knowledge base:', error);
    return [];
  }
};

const scoredAndSortedDocs = (queryText, docs, limit, queryEmbedding) => {
  const scored = docs.map((doc) => {
    // 1. Lexical Scoring (TF-IDF Cosine Similarity)
    const titleScore = calculateSimilarity(queryText, doc.title) * 1.5;
    const contentScore = calculateSimilarity(queryText, doc.content);
    const lexicalScore = titleScore + contentScore;

    // 2. Vector Semantic Scoring
    let vectorScore = 0;
    if (queryEmbedding && doc.embedding && doc.embedding.length > 0) {
      vectorScore = calculateVectorSimilarity(queryEmbedding, doc.embedding) * 2.0; // scale vector weights
    }

    // 3. Hybrid Combined Scoring
    const score = queryEmbedding && doc.embedding 
      ? (vectorScore * 0.75 + lexicalScore * 0.25)
      : lexicalScore;

    return {
      doc,
      score,
    };
  });

  // Filter out weak matches and sort descending
  return scored
    .filter((s) => s.score > 0.05)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.doc);
};

module.exports = { queryKnowledgeBase };
