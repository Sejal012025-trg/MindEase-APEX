/**
 * Enhanced Chatbot Training Service
 * Trains the APEX chatbot with student mental health conversations
 * WITHOUT affecting authentication or login systems
 */

import { studentMentalHealthDataset, trainingConfig } from '../data/student_mental_health_dataset.js';

class ApexChatbotTrainer {
  constructor() {
    this.dataset = studentMentalHealthDataset;
    this.intentPatterns = this.buildIntentPatterns();
    this.responseTemplates = this.buildResponseTemplates();
  }

  /**
   * Build intent recognition patterns from training data
   */
  buildIntentPatterns() {
    const patterns = {};
    
    this.dataset.forEach(item => {
      if (!patterns[item.intent]) {
        patterns[item.intent] = {
          keywords: [],
          responses: [],
          emotion: item.emotion
        };
      }
      
      patterns[item.intent].keywords.push(...item.keywords);
      patterns[item.intent].responses.push(item.response);
    });

    return patterns;
  }

  /**
   * Build response templates organized by intent
   */
  buildResponseTemplates() {
    const templates = {};
    
    this.dataset.forEach(item => {
      if (!templates[item.intent]) {
        templates[item.intent] = [];
      }
      templates[item.intent].push(item.response);
    });

    return templates;
  }

  /**
   * Detect intent from user message using trained patterns
   */
  detectIntent(message) {
    const lowerMessage = message.toLowerCase();
    let bestMatch = { intent: null, confidence: 0 };

    for (const [intent, data] of Object.entries(this.intentPatterns)) {
      let matchCount = 0;
      let totalKeywords = data.keywords.length;

      data.keywords.forEach(keyword => {
        if (lowerMessage.includes(keyword.toLowerCase())) {
          matchCount++;
        }
      });

      const confidence = matchCount / totalKeywords;
      if (confidence > bestMatch.confidence && confidence > 0.1) {
        bestMatch = { intent, confidence, emotion: data.emotion };
      }
    }

    return bestMatch;
  }

  /**
   * Get enhanced response based on detected intent, emotion, and BERT emotion detection
   */
  getEnhancedResponse(message, detectedEmotion = null, bertEmotions = null) {
    // First try intent detection with keyword matching
    const intentMatch = this.detectIntent(message);
    
    // If we have a strong intent match, use it
    if (intentMatch.intent && intentMatch.confidence > 0.3) {
      const responses = this.responseTemplates[intentMatch.intent];
      return {
        response: responses[Math.floor(Math.random() * responses.length)],
        intent: intentMatch.intent,
        confidence: intentMatch.confidence,
        emotion: intentMatch.emotion,
        source: 'trained_dataset'
      };
    }

    // Try emotion-based matching if BERT emotions are available
    if (bertEmotions && Array.isArray(bertEmotions)) {
      const emotionBasedResponse = this.getEmotionBasedResponse(message, bertEmotions);
      if (emotionBasedResponse) {
        return emotionBasedResponse;
      }
    }

    // Fallback to keyword-based matching
    return this.getKeywordBasedResponse(message, detectedEmotion);
  }

  /**
   * Get response based on BERT emotion detection results
   */
  getEmotionBasedResponse(message, bertEmotions) {
    const lowerMessage = message.toLowerCase();
    
    // Map BERT emotions to our training emotions
    const emotionMappings = {
      'sadness': 'sadness',
      'anxiety': 'anxiety', 
      'fear': 'anxiety',
      'nervousness': 'nervousness',
      'anger': 'anger',
      'annoyance': 'frustration',
      'disappointment': 'sadness',
      'confusion': 'confusion',
      'curiosity': 'curiosity',
      'excitement': 'motivated',
      'joy': 'motivated',
      'optimism': 'motivated'
    };

    // Find the strongest emotion that we can handle
    for (const bertEmotion of bertEmotions) {
      const mappedEmotion = emotionMappings[bertEmotion.emotion];
      if (mappedEmotion && bertEmotion.confidence > 0.5) {
        
        // Find training data that matches this emotion
        const emotionMatches = this.dataset.filter(item => 
          item.emotion === mappedEmotion || 
          item.keywords.some(keyword => lowerMessage.includes(keyword))
        );

        if (emotionMatches.length > 0) {
          const match = emotionMatches[0];
          return {
            response: match.response,
            intent: match.intent,
            confidence: bertEmotion.confidence,
            emotion: mappedEmotion,
            source: 'emotion_mapping'
          };
        }
      }
    }

    return null;
  }

  /**
   * Keyword-based response matching for cases where intent detection fails
   */
  getKeywordBasedResponse(message, detectedEmotion) {
    const lowerMessage = message.toLowerCase();
    
    // Exam/Academic stress patterns
    if (this.matchesKeywords(lowerMessage, ['exam', 'test', 'study', 'grade', 'academic'])) {
      return {
        response: "I understand academic pressure can be overwhelming. Here are some APEX tools that can help:\n\n🧘 **(1) CalmSpace study breaks** - Try focused breathing between study sessions\n\n📝 **(2) Vault Mode study planning** - Organize your thoughts and create a manageable schedule\n\n🧘‍♀️ **(3) Gentle yoga** - Release physical tension from long study sessions\n\nYou've got this! What would be most helpful right now?",
        intent: 'academic_support',
        emotion: 'stress',
        source: 'keyword_match'
      };
    }

    // Sleep/Tired patterns
    if (this.matchesKeywords(lowerMessage, ['sleep', 'tired', 'exhausted', 'insomnia', 'can\'t sleep'])) {
      return {
        response: "Sleep troubles can affect everything else. Let me offer some APEX tools for better rest:\n\n🌙 **(1) CalmSpace sleep meditation** - Guided relaxation to help you drift off peacefully\n\n📝 **(2) Vault Mode sleep journal** - Track sleep patterns and racing thoughts\n\n🧘‍♀️ **(3) Gentle stretches** - Light yoga to prepare your body for sleep\n\nGood sleep is essential for mental health. Which approach sounds most helpful?",
        intent: 'sleep_support',
        emotion: 'exhaustion',
        source: 'keyword_match'
      };
    }

    // Social/Relationship patterns
    if (this.matchesKeywords(lowerMessage, ['friend', 'lonely', 'social', 'roommate', 'relationship'])) {
      return {
        response: "Social concerns can really impact our wellbeing. Here's how APEX can support you:\n\n📝 **(1) Vault Mode reflection** - Process your feelings about relationships in a safe space\n\n🧘 **(2) CalmSpace confidence meditation** - Build self-assurance for social situations\n\n🎨 **(3) Focus on Interests** - Explore activities that might help you connect with like-minded people\n\nHealthy relationships start with a healthy relationship with yourself. What feels right to try first?",
        intent: 'social_support',
        emotion: 'loneliness',
        source: 'keyword_match'
      };
    }

    // Default enhanced response
    return null;
  }

  /**
   * Helper function to check if message matches any keywords
   */
  matchesKeywords(message, keywords) {
    return keywords.some(keyword => message.includes(keyword));
  }

  /**
   * Get training statistics
   */
  getTrainingStats() {
    return {
      total_conversations: this.dataset.length,
      unique_intents: Object.keys(this.intentPatterns).length,
      unique_emotions: [...new Set(this.dataset.map(item => item.emotion))],
      categories: trainingConfig.categories,
      last_updated: new Date().toISOString()
    };
  }

  /**
   * Test the trained model with sample inputs
   */
  runTrainingTest() {
    const testCases = [
      "I'm stressed about my finals",
      "Can't sleep because of anxiety", 
      "My friend seems depressed",
      "How do I focus better?",
      "Feeling overwhelmed with everything"
    ];

    console.log("🧪 Testing Trained APEX Chatbot:");
    console.log("=" * 50);

    testCases.forEach((testCase, index) => {
      console.log(`\nTest ${index + 1}: "${testCase}"`);
      const result = this.getEnhancedResponse(testCase);
      if (result) {
        console.log(`Intent: ${result.intent}`);
        console.log(`Emotion: ${result.emotion}`);
        console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
        console.log(`Response Preview: ${result.response.substring(0, 100)}...`);
      } else {
        console.log("No enhanced response found - would use fallback");
      }
    });

    console.log("\n✅ Training test complete!");
  }
}

// Export the trainer instance
export default new ApexChatbotTrainer();