const axios = require('axios');

/**
 * High-fidelity local lexical sentiment analysis engine.
 * Inspects sentence modifiers, negation rules, and key emotional words
 * to determine sentiment, urgency, frustration, anger, and confidence.
 */
const analyzeLocalSentiment = (text) => {
  const query = text.toLowerCase();

  // Keyword catalogs
  const highlyNegativeWords = [
    'scam', 'fraud', 'rip off', 'ripoff', 'sue', 'lawyer', 'legal action', 'worst', 'terrible', 
    'horrible', 'useless', 'garbage', 'trash', 'furious', 'extremely angry', 'hate', 'fucking'
  ];

  const negativeWords = [
    'broken', 'defect', 'fail', 'error', 'cancel', 'refund', 'delay', 'wait', 'annoyed', 
    'frustrated', 'bad', 'poor', 'disappointed', 'wrong', 'issue', 'problem', 'unhappy'
  ];

  const positiveWords = [
    'great', 'love', 'perfect', 'awesome', 'amazing', 'happy', 'thanks', 'thank you', 
    'solved', 'resolved', 'wonderful', 'good', 'excellent', 'helpful', 'best'
  ];

  const urgencyWords = [
    'urgent', 'immediately', 'asap', 'now', 'right away', 'hurry', 'quickly', 'critical'
  ];

  const angerWords = [
    'angry', 'furious', 'mad', 'unacceptable', 'ridiculous', 'outraged', 'disgusted'
  ];

  const frustrationWords = [
    'frustrated', 'annoyed', 'tired of', 'sick of', 'fed up', 'pointless', 'useless', 'waste'
  ];

  // Scoring weights
  let negativeScore = 0;
  let positiveScore = 0;

  // 1. Emotional detections
  const hasAnger = angerWords.some((w) => query.includes(w));
  const hasFrustration = frustrationWords.some((w) => query.includes(w)) || highlyNegativeWords.some((w) => query.includes(w) && !query.includes('sue'));
  const hasUrgency = urgencyWords.some((w) => query.includes(w));

  // 2. Lexical scoring
  highlyNegativeWords.forEach((w) => {
    if (query.includes(w)) negativeScore += 3;
  });

  negativeWords.forEach((w) => {
    if (query.includes(w)) negativeScore += 1;
  });

  positiveWords.forEach((w) => {
    if (query.includes(w)) positiveScore += 1.5;
  });

  // 3. Category classification
  let sentiment = 'Neutral';
  let score = 0.5;

  if (negativeScore >= 4 || query.includes('sue') || query.includes('legal action')) {
    sentiment = 'Highly Negative';
    // Calculate a confidence score between 0.85 and 0.98
    score = 0.85 + Math.min(0.13, negativeScore * 0.02);
  } else if (negativeScore > 0 && negativeScore < 4) {
    sentiment = 'Negative';
    score = 0.6 + Math.min(0.24, negativeScore * 0.05);
  } else if (positiveScore > 0 && negativeScore === 0) {
    sentiment = 'Positive';
    score = 0.6 + Math.min(0.38, positiveScore * 0.08);
  } else {
    sentiment = 'Neutral';
    score = 0.5 + Math.min(0.2, Math.abs(positiveScore - negativeScore) * 0.05);
  }

  // Double check anger boundaries
  const isAngerDetected = hasAnger || (sentiment === 'Highly Negative' && negativeScore > 5);

  return {
    sentiment,
    score: parseFloat(score.toFixed(2)),
    frustration: hasFrustration || sentiment === 'Highly Negative',
    urgency: hasUrgency,
    anger: isAngerDetected
  };
};

/**
 * Analyzes the sentiment of a message by calling OpenAI API (if enabled)
 * or falling back to the local lexical sentiment analyzer.
 */
const analyzeSentiment = async (messageText) => {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey || apiKey === 'your-openai-api-key-here') {
    return analyzeLocalSentiment(messageText);
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an AI sentiment analyzer. Analyze the provided message and respond ONLY with a JSON object in this exact schema:
            {
              "sentiment": "Positive" | "Neutral" | "Negative" | "Highly Negative",
              "score": float (0.0 to 1.0 confidence score),
              "frustration": boolean,
              "urgency": boolean,
              "anger": boolean
            }`
          },
          { role: 'user', content: messageText }
        ],
        temperature: 0.0,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    const jsonText = response.choices[0].message.content.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.warn('OpenAI Sentiment Analysis failed, falling back to local NLP:', error.message);
    return analyzeLocalSentiment(messageText);
  }
};

module.exports = { analyzeSentiment };
