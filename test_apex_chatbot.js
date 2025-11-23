/**
 * APEX Chatbot Testing Script
 * Test the enhanced chatbot responses with platform-specific solutions
 */

import axios from 'axios';

// Test scenarios
const testMessages = [
  // Emotion detection tests
  { message: "I feel so anxious about my upcoming presentation", expected_emotion: "anxiety" },
  { message: "I'm really sad and don't know what to do", expected_emotion: "sadness" },
  { message: "I'm so angry and frustrated with everything", expected_emotion: "anger" },
  
  // Intent detection tests  
  { message: "Can you suggest some relaxation steps?", intent: "suggest_relaxation" },
  { message: "I need help, what should I do?", intent: "get_help" },
  { message: "How can I relax right now?", intent: "suggest_relaxation" },
  
  // Specific mental health concerns
  { message: "I can't sleep and I'm exhausted", concern: "sleep" },
  { message: "I feel overwhelmed with everything", concern: "overwhelmed" },
  { message: "I feel so lonely and isolated", concern: "loneliness" },
];

const BACKEND_URL = 'http://localhost:5000';

async function testChatbot() {
  console.log('🤖 Testing APEX Chatbot Enhanced Responses\n');
  console.log('=' * 60);
  
  for (let i = 0; i < testMessages.length; i++) {
    const test = testMessages[i];
    
    console.log(`\n📝 Test ${i + 1}: ${test.message}`);
    console.log('-'.repeat(50));
    
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/chat`,
        { message: test.message },
        { 
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000 
        }
      );
      
      const { userMessage, botResponse } = response.data;
      
      console.log(`🧠 Detected Emotion: ${userMessage.emotion} (${Math.round(userMessage.confidence * 100)}% confidence)`);
      console.log(`\n🤖 Bot Response:`);
      console.log(botResponse.text);
      
      // Check if response includes platform features
      const platformFeatures = ['CalmSpace', 'Vault Mode', 'Yoga/Exercise', 'Focus on Interests'];
      const mentionedFeatures = platformFeatures.filter(feature => 
        botResponse.text.includes(feature)
      );
      
      if (mentionedFeatures.length > 0) {
        console.log(`\n✅ Platform Features Mentioned: ${mentionedFeatures.join(', ')}`);
      } else {
        console.log(`\n❌ No platform features mentioned`);
      }
      
      // Check for actionable solutions (numbered options)
      const hasNumberedOptions = /\(\d\)/.test(botResponse.text);
      console.log(`🎯 Actionable Options: ${hasNumberedOptions ? '✅ Yes' : '❌ No'}`);
      
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '='.repeat(60));
  }
  
  console.log('\n🎉 Testing Complete!');
  console.log('\nKey Features to Verify:');
  console.log('✅ Brief emotional validation');
  console.log('✅ Specific platform feature recommendations');
  console.log('✅ Numbered actionable options (1), (2), (3)');
  console.log('✅ Intent detection for help/relaxation requests');
  console.log('✅ Crisis detection and appropriate responses');
}

// Run the test
testChatbot().catch(console.error);