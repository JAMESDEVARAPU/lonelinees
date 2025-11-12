import { pipeline } from '@huggingface/transformers';

// Cache for loaded models
let sentimentAnalyzer: any = null;
let emotionClassifier: any = null;
let zeroShotClassifier: any = null;

// Initialize sentiment analysis model
async function getSentimentAnalyzer() {
  if (!sentimentAnalyzer) {
    console.log('Loading sentiment analysis model...');
    try {
      sentimentAnalyzer = await pipeline(
        'sentiment-analysis',
        'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
      );
      console.log('Sentiment model loaded successfully');
    } catch (error) {
      console.error('Failed to load sentiment model:', error);
      throw new Error('Failed to load sentiment analysis model');
    }
  }
  return sentimentAnalyzer;
}

// Initialize emotion classification model - using reliable multilingual sentiment
async function getEmotionClassifier() {
  if (!emotionClassifier) {
    console.log('Loading emotion classification model...');
    try {
      // Using multilingual sentiment model - more reliable than go-emotions
      emotionClassifier = await pipeline(
        'text-classification',
        'Xenova/bert-base-multilingual-uncased-sentiment'
      );
      console.log('Emotion model loaded successfully');
    } catch (error) {
      console.warn('Emotion classifier failed to load, using keyword fallback:', error);
      return null;
    }
  }
  return emotionClassifier;
}

// Initialize zero-shot classification for crisis detection
async function getZeroShotClassifier() {
  if (!zeroShotClassifier) {
    console.log('Loading zero-shot classification model...');
    try {
      zeroShotClassifier = await pipeline(
        'zero-shot-classification',
        'Xenova/mobilebert-uncased-mnli'
      );
      console.log('Zero-shot model loaded successfully');
    } catch (error) {
      console.error('Failed to load zero-shot model:', error);
      throw new Error('Failed to load crisis detection model');
    }
  }
  return zeroShotClassifier;
}

export interface SentimentResult {
  label: string;
  score: number;
  normalizedScore: number; // -1 to 1
}

export interface EmotionResult {
  label: string;
  score: number;
}

export interface CrisisAssessment {
  isCrisis: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  score: number;
  indicators: string[];
}

export interface MLAnalysisResult {
  sentiment: SentimentResult;
  emotions: EmotionResult[];
  crisis: CrisisAssessment;
  suggestedMoodScore: number;
  confidence: number;
}

// Analyze sentiment from text
export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  if (!text || text.trim().length === 0) {
    return {
      label: 'NEUTRAL',
      score: 0.5,
      normalizedScore: 0,
    };
  }

  const analyzer = await getSentimentAnalyzer();
  const result = await analyzer(text);
  
  const sentiment = result[0];
  // Convert to -1 to 1 scale (NEGATIVE = -1, POSITIVE = 1)
  const normalizedScore = sentiment.label === 'POSITIVE' 
    ? sentiment.score 
    : -sentiment.score;

  return {
    label: sentiment.label,
    score: sentiment.score,
    normalizedScore,
  };
}

// Map go-emotions labels to our simplified emotion set
function mapGoEmotionToSimpleEmotion(goEmotion: string): string {
  const emotionMap: Record<string, string> = {
    'joy': 'joy', 'amusement': 'joy', 'gratitude': 'joy', 'love': 'joy', 'excitement': 'joy',
    'sadness': 'sadness', 'grief': 'sadness', 'disappointment': 'sadness', 'remorse': 'sadness',
    'anger': 'anger', 'annoyance': 'anger', 'disapproval': 'anger',
    'fear': 'fear', 'nervousness': 'fear',
    'surprise': 'surprise', 'realization': 'surprise', 'confusion': 'surprise',
    'disgust': 'anger', 'embarrassment': 'fear', 'pride': 'joy', 
    'relief': 'joy', 'optimism': 'joy', 'desire': 'neutral', 'caring': 'joy',
    'admiration': 'joy', 'approval': 'joy', 'curiosity': 'neutral', 'neutral': 'neutral'
  };
  
  return emotionMap[goEmotion.toLowerCase()] || 'neutral';
}

// Fallback keyword-based emotion detection
function detectEmotionsFromKeywords(text: string): EmotionResult[] {
  const lowerText = text.toLowerCase();
  const emotions: EmotionResult[] = [];
  
  const emotionKeywords = {
    joy: ['happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'love', 'excellent', 'cheerful'],
    sadness: ['sad', 'unhappy', 'depressed', 'down', 'miserable', 'crying', 'tears', 'lonely'],
    anger: ['angry', 'mad', 'furious', 'annoyed', 'frustrated', 'hate', 'irritated'],
    fear: ['scared', 'afraid', 'anxious', 'worried', 'nervous', 'panic', 'terrified'],
    surprise: ['surprised', 'shocked', 'amazed', 'astonished', 'unexpected']
  };
  
  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
    if (matches > 0) {
      emotions.push({
        label: emotion,
        score: Math.min(matches * 0.3, 0.9),
      });
    }
  }
  
  if (emotions.length === 0) {
    emotions.push({ label: 'neutral', score: 0.5 });
  }
  
  return emotions.sort((a, b) => b.score - a.score).slice(0, 3);
}

// Detect emotions from text
export async function detectEmotions(text: string): Promise<EmotionResult[]> {
  if (!text || text.trim().length === 0) {
    return [];
  }

  try {
    const classifier = await getEmotionClassifier();
    
    if (!classifier) {
      console.log('Using keyword-based emotion detection fallback');
      return detectEmotionsFromKeywords(text);
    }
    
    const results = await classifier(text);
    
    // Map sentiment stars to emotions (1-5 star rating)
    const sentimentToEmotion: Record<string, string> = {
      '1 star': 'sadness',
      '2 stars': 'anger',
      '3 stars': 'neutral',
      '4 stars': 'joy',
      '5 stars': 'joy'
    };
    
    return results
      .map((r: any) => ({
        label: sentimentToEmotion[r.label] || 'neutral',
        score: r.score,
      }))
      .filter((r: EmotionResult) => r.score > 0.2)
      .sort((a: EmotionResult, b: EmotionResult) => b.score - a.score)
      .slice(0, 3);
  } catch (error) {
    console.error('Emotion detection failed, using keyword fallback:', error);
    return detectEmotionsFromKeywords(text);
  }
}

// Assess crisis level based on text and emotion tags
export async function assessCrisisLevel(
  text: string,
  emotionTags: string[]
): Promise<CrisisAssessment> {
  const crisisKeywords = [
    'suicide',
    'self-harm',
    'hopeless',
    'worthless',
    'end it all',
    'give up',
    'no point',
    'cant go on',
  ];

  const crisisEmotions = ['hopeless', 'desperate', 'overwhelmed', 'anxious'];
  
  let indicators: string[] = [];
  let riskScore = 0;

  // Check for crisis keywords in text
  const lowerText = text.toLowerCase();
  crisisKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      indicators.push(`Crisis keyword detected: "${keyword}"`);
      riskScore += 0.3;
    }
  });

  // Check emotion tags for crisis indicators
  emotionTags.forEach(tag => {
    if (crisisEmotions.includes(tag.toLowerCase())) {
      indicators.push(`High-risk emotion: ${tag}`);
      riskScore += 0.2;
    }
  });

  // Use zero-shot classification if there's text
  if (text && text.trim().length > 10) {
    try {
      const classifier = await getZeroShotClassifier();
      const result = await classifier(text, [
        'mental health crisis',
        'suicidal thoughts',
        'self-harm ideation',
        'severe depression',
        'normal emotional expression',
      ]);

      const crisisScores = result.scores.slice(0, 4); // First 4 are crisis-related
      const maxCrisisScore = Math.max(...crisisScores);
      
      if (maxCrisisScore > 0.5) {
        indicators.push('ML model detected crisis indicators');
        riskScore += maxCrisisScore * 0.5;
      }
    } catch (error) {
      console.error('Zero-shot classification failed:', error);
    }
  }

  // Normalize risk score
  riskScore = Math.min(riskScore, 1);

  let riskLevel: 'low' | 'medium' | 'high';
  if (riskScore > 0.7) {
    riskLevel = 'high';
  } else if (riskScore > 0.4) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }

  return {
    isCrisis: riskScore > 0.4,
    riskLevel,
    score: riskScore,
    indicators,
  };
}

// Calculate text quality for confidence scoring
function calculateTextQuality(text: string): number {
  if (!text || text.trim().length === 0) return 0;
  
  const wordCount = text.trim().split(/\s+/).length;
  const sentenceCount = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  
  // Quality increases with more words and proper sentence structure
  const lengthScore = Math.min(wordCount / 50, 1); // Cap at 50 words
  const structureScore = sentenceCount >= 2 ? 1 : 0.5; // Bonus for multiple sentences
  
  return (lengthScore * 0.7 + structureScore * 0.3);
}

// Calculate consistency between user emotions and ML-detected emotions
function calculateConsistency(
  userEmotions: string[],
  mlEmotions: EmotionResult[]
): number {
  if (userEmotions.length === 0 || mlEmotions.length === 0) return 0.5;
  
  const mlLabels = mlEmotions.map(e => e.label.toLowerCase());
  const userLabelsLower = userEmotions.map(e => e.toLowerCase());
  
  // Check for matches or semantic similarity
  let matches = 0;
  userLabelsLower.forEach(userEmotion => {
    if (mlLabels.some(mlLabel => 
      mlLabel.includes(userEmotion) || userEmotion.includes(mlLabel)
    )) {
      matches++;
    }
  });
  
  return matches / Math.max(userEmotions.length, 1);
}

// Calculate mood score from ML analysis with improved blending
export function calculateMoodScore(
  sentiment: SentimentResult,
  emotions: EmotionResult[],
  userScore: number,
  confidence: number
): number {
  // Base score from sentiment (-1 to 1 → 1 to 10)
  let mlScore = ((sentiment.normalizedScore + 1) / 2) * 9 + 1;

  // Adjust based on top emotions with proper emotion mapping
  const topEmotion = emotions[0];
  if (topEmotion) {
    const emotionAdjustments: Record<string, number> = {
      'joy': 2,
      'happiness': 2,
      'sadness': -2,
      'anger': -1.5,
      'fear': -1.5,
      'anxiety': -1,
      'surprise': 0.5,
      'neutral': 0,
      'disgust': -1,
    };

    const label = topEmotion.label.toLowerCase();
    const adjustment = emotionAdjustments[label] || 0;
    mlScore += adjustment * topEmotion.score; // Weight by confidence
  }

  // Clamp to 1-10 range
  mlScore = Math.max(1, Math.min(10, mlScore));

  // Smart blending based on confidence
  const blendRatio = confidence > 0.7 ? 0.7 : 0.4;
  let suggestedScore = mlScore * blendRatio + userScore * (1 - blendRatio);

  // Prevent wild swings - clamp difference to ±3 points
  const maxDiff = 3;
  if (Math.abs(suggestedScore - userScore) > maxDiff) {
    suggestedScore = userScore + (Math.sign(suggestedScore - userScore) * maxDiff);
  }

  return Math.round(suggestedScore);
}

// Main ML analysis function
export async function performMLAnalysis(
  text: string,
  emotionTags: string[],
  currentMoodScore: number
): Promise<MLAnalysisResult> {
  // Run analyses in parallel with error handling
  const [sentiment, emotions, crisis] = await Promise.all([
    analyzeSentiment(text).catch(err => {
      console.error('Sentiment analysis failed:', err);
      return { label: 'NEUTRAL', score: 0.5, normalizedScore: 0 };
    }),
    detectEmotions(text).catch(err => {
      console.error('Emotion detection failed:', err);
      return detectEmotionsFromKeywords(text);
    }),
    assessCrisisLevel(text, emotionTags).catch(err => {
      console.error('Crisis assessment failed:', err);
      return { isCrisis: false, riskLevel: 'low' as const, score: 0, indicators: [] };
    })
  ]);

  // Calculate multi-factor confidence
  const textQuality = calculateTextQuality(text);
  const modelCertainty = sentiment.score;
  const consistency = calculateConsistency(emotionTags, emotions);
  
  // Context score based on presence of meaningful keywords
  const hasKeywords = text.split(/\s+/).length >= 5;
  const contextScore = hasKeywords ? 0.8 : 0.4;
  
  // Weighted confidence calculation
  const confidence = (
    textQuality * 0.3 +
    modelCertainty * 0.35 +
    consistency * 0.2 +
    contextScore * 0.15
  );

  const suggestedMoodScore = calculateMoodScore(sentiment, emotions, currentMoodScore, confidence);

  return {
    sentiment,
    emotions,
    crisis,
    suggestedMoodScore,
    confidence: Math.min(confidence, 1), // Ensure 0-1 range
  };
}
