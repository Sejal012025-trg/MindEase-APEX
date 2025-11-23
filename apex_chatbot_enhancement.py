"""
APEX Chatbot Enhancement - Integration with Existing Backend
Adds emotion-sensitive, context-aware responses to the current MindEase backend
"""

import os
import json
import logging
import random
from datetime import datetime
from typing import Dict, Any, Optional, List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EnhancedAPEXChatbot:
    """Enhanced chatbot with emotion detection and context awareness"""
    
    def __init__(self):
        self.emotion_responses = self._setup_emotion_responses()
        self.intent_keywords = self._setup_intent_keywords()
        self.conversation_memory = {}  # Simple memory store
        logger.info("✅ Enhanced APEX Chatbot initialized")
    
    def _setup_emotion_responses(self) -> Dict[str, Dict]:
        """Setup emotion-specific response templates"""
        return {
            'joy': {
                'emoji': '😊',
                'templates': [
                    "That's wonderful! I'm so happy to hear you're feeling positive! {emoji}",
                    "Your joy is infectious! It's great to see you in such good spirits! {emoji}",
                    "I love your positive energy! Keep that beautiful smile going! {emoji}"
                ],
                'supportive_message': "Happiness is a wonderful emotion - embrace it!"
            },
            'sadness': {
                'emoji': '😔',
                'templates': [
                    "I hear you, and I want you to know that your feelings are completely valid. {emoji}",
                    "It's okay to feel sad sometimes. You're not alone in this. {emoji}",
                    "Thank you for sharing your feelings with me. Sadness is part of the human experience. {emoji}"
                ],
                'supportive_message': "Remember that difficult emotions are temporary. You have strength within you."
            },
            'anger': {
                'emoji': '😡',
                'templates': [
                    "I can sense your frustration. It's completely natural to feel angry sometimes. {emoji}",
                    "Your anger is valid. Let's work through these feelings together. {emoji}",
                    "I understand you're upset. Taking deep breaths can help when emotions feel overwhelming. {emoji}"
                ],
                'supportive_message': "Anger often masks other emotions. What's really bothering you?"
            },
            'fear': {
                'emoji': '😨',
                'templates': [
                    "I understand you're feeling anxious or scared. These feelings are valid. {emoji}",
                    "Fear can be overwhelming, but remember that you're stronger than you think. {emoji}",
                    "It's brave of you to share your fears with me. You don't have to face this alone. {emoji}"
                ],
                'supportive_message': "Courage isn't the absence of fear - it's acting despite it."
            },
            'surprise': {
                'emoji': '😲',
                'templates': [
                    "That sounds surprising! I'd love to hear more about what happened. {emoji}",
                    "Wow! Life certainly has its unexpected moments! {emoji}",
                    "That must have caught you off guard! How are you processing this? {emoji}"
                ],
                'supportive_message': "Unexpected events can be opportunities for growth."
            },
            'stress': {
                'emoji': '😰',
                'templates': [
                    "I can sense you're under a lot of stress. That's completely understandable. {emoji}",
                    "Stress can feel overwhelming, but we can work through this together. {emoji}",
                    "Your stress is valid, and I'm here to help you find some relief. {emoji}"
                ],
                'supportive_message': "One step at a time. You can manage this."
            }
        }
    
    def _setup_intent_keywords(self) -> Dict[str, List[str]]:
        """Setup keyword patterns for intent classification"""
        return {
            'emotional_support': [
                'feel', 'feeling', 'sad', 'happy', 'anxious', 'stressed', 'tired',
                'overwhelmed', 'depressed', 'lonely', 'worried', 'scared', 'angry',
                'frustrated', 'excited', 'nervous', 'upset', 'hurt', 'confused',
                'emotion', 'mood', 'mental health', 'emotion', 'struggling', 'difficult'
            ],
            'informational': [
                'what', 'how', 'why', 'when', 'where', 'explain', 'tell me',
                'define', 'meaning', 'learn', 'study', 'help me understand',
                'show me', 'teach', 'tutorial', 'example', 'difference',
                'academic', 'homework', 'assignment', 'project', 'information'
            ],
            'crisis': [
                'suicide', 'kill', 'die', 'hurt myself', 'end it all', 'cant go on',
                'no point', 'give up', 'hopeless', 'worthless', 'better off dead',
                'self harm', 'overdose', 'harm myself'
            ],
            'casual': [
                'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening',
                'how are you', 'whats up', 'greetings', 'nice to meet', 'howdy'
            ]
        }
    
    def detect_emotion_simple(self, text: str) -> Dict[str, Any]:
        """
        Simple emotion detection based on keywords
        (Fallback when advanced model is not available)
        """
        text_lower = text.lower()
        
        # Emotion keyword mapping
        emotion_keywords = {
            'joy': ['happy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'love', 'joy', 'thrilled', 'delighted'],
            'sadness': ['sad', 'depressed', 'down', 'low', 'blue', 'unhappy', 'miserable', 'crying', 'tears'],
            'anger': ['angry', 'mad', 'furious', 'frustrated', 'annoyed', 'irritated', 'rage', 'furious'],
            'fear': ['scared', 'afraid', 'anxious', 'worried', 'nervous', 'panic', 'terrified', 'fear', 'anxiety'],
            'stress': ['stress', 'overwhelmed', 'pressure', 'tense', 'tension', 'exhausted', 'burned out'],
            'surprise': ['surprised', 'shocked', 'amazed', 'stunned', 'unexpected', 'wow', 'astonished']
        }
        
        # Check for emotion keywords
        detected_emotions = []
        for emotion, keywords in emotion_keywords.items():
            matches = sum(1 for keyword in keywords if keyword in text_lower)
            if matches > 0:
                detected_emotions.append((emotion, matches))
        
        if detected_emotions:
            # Return emotion with highest matches
            emotion, matches = max(detected_emotions, key=lambda x: x[1])
            confidence = min(0.9, 0.5 + (matches * 0.1))
            return {
                'emotion': emotion,
                'confidence': confidence,
                'method': 'keyword_detection'
            }
        
        return {
            'emotion': 'neutral',
            'confidence': 0.5,
            'method': 'default'
        }
    
    def classify_intent_enhanced(self, text: str) -> str:
        """Enhanced intent classification"""
        text_lower = text.lower()
        
        # Check crisis first (highest priority)
        if any(keyword in text_lower for keyword in self.intent_keywords['crisis']):
            return 'crisis'
        
        # Check for emotional support needs
        if any(keyword in text_lower for keyword in self.intent_keywords['emotional_support']):
            return 'emotional_support'
        
        # Check for informational queries
        if any(keyword in text_lower for keyword in self.intent_keywords['informational']):
            return 'informational'
        
        # Check for casual conversation
        if any(keyword in text_lower for keyword in self.intent_keywords['casual']):
            return 'casual'
        
        return 'general'
    
    def generate_enhanced_response(self, message: str, user_id: str = "default") -> Dict[str, Any]:
        """Generate enhanced response with emotion sensitivity"""
        try:
            # Detect emotion
            emotion_data = self.detect_emotion_simple(message)
            
            # Classify intent
            intent = self.classify_intent_enhanced(message)
            
            # Generate response based on emotion and intent
            if intent == 'crisis':
                response_text = self._handle_crisis_response()
            elif intent == 'emotional_support':
                response_text = self._generate_emotional_response(message, emotion_data)
            elif intent == 'informational':
                response_text = self._generate_informational_response(message)
            elif intent == 'casual':
                response_text = self._generate_casual_response(message)
            else:
                response_text = self._generate_general_response(message, emotion_data)
            
            # Update conversation memory
            self._update_memory(user_id, message, response_text)
            
            return {
                'response': response_text,
                'emotion': emotion_data['emotion'],
                'emotion_confidence': emotion_data['confidence'],
                'intent': intent,
                'timestamp': datetime.now().isoformat(),
                'enhanced': True
            }
            
        except Exception as e:
            logger.error(f"Enhanced response generation error: {e}")
            return {
                'response': "I'm here to help! Could you tell me more about what's on your mind? 🤖",
                'emotion': 'neutral',
                'intent': 'fallback',
                'enhanced': False
            }
    
    def _generate_emotional_response(self, message: str, emotion_data: Dict) -> str:
        """Generate empathetic response for emotional support"""
        emotion = emotion_data.get('emotion', 'neutral')
        
        if emotion in self.emotion_responses:
            emotion_info = self.emotion_responses[emotion]
            template = random.choice(emotion_info['templates'])
            response = template.format(emoji=emotion_info['emoji'])
            
            # Add supportive message
            response += f"\n\n{emotion_info['supportive_message']}"
            
            # Add coping strategies for negative emotions
            if emotion in ['sadness', 'anger', 'fear', 'stress']:
                coping_tips = {
                    'sadness': "💡 Try: Deep breathing, talking to a friend, or engaging in a favorite activity.",
                    'anger': "💡 Try: Counting to 10, taking a walk, or expressing feelings through writing.",
                    'fear': "💡 Try: Grounding techniques (5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste).",
                    'stress': "💡 Try: Break tasks into smaller steps, take short breaks, practice mindfulness, or talk to someone you trust."
                }
                response += f"\n\n{coping_tips[emotion]}"
            
            return response
        
        return "I understand you're going through something challenging. I'm here to listen and support you. 💙"
    
    def _generate_informational_response(self, message: str) -> str:
        """Generate educational response"""
        responses = [
            "🧠 That's a great question! I'd love to help you learn about that topic.",
            "📚 Excellent question! Learning is one of the best investments you can make in yourself.",
            "🎯 I appreciate your curiosity! Let me help you understand that better.",
            "💡 That's an interesting topic! Knowledge is power, and you're asking the right questions."
        ]
        
        base_response = random.choice(responses)
        
        # Add encouragement for learning
        encouragement = "\n\nRemember: Every expert was once a beginner. Keep asking questions and stay curious! 🌟"
        
        return base_response + encouragement
    
    def _generate_casual_response(self, message: str) -> str:
        """Generate friendly casual response"""
        greetings = [
            "😊 Hello there! I'm APEX, your AI companion. How can I brighten your day?",
            "✨ Hey! I'm great to chat with you. What's on your mind today?",
            "🌟 Hi! I'm here to listen and help however I can. What would you like to talk about?",
            "💫 Hello! I'm excited to connect with you. How are you doing today?"
        ]
        
        return random.choice(greetings)
    
    def _generate_general_response(self, message: str, emotion_data: Dict) -> str:
        """Generate general supportive response"""
        emotion = emotion_data.get('emotion', 'neutral')
        emoji = self.emotion_responses.get(emotion, {}).get('emoji', '🤔')
        
        return f"{emoji} I hear you. Thank you for sharing that with me. I'm here to support you in whatever way I can. How are you feeling about everything right now?"
    
    def _handle_crisis_response(self) -> str:
        """Handle crisis situations with immediate support resources"""
        return """🆘 I'm really concerned about you right now. Your life has value and you matter.

**Immediate Help:**
• **National Suicide Prevention Lifeline**: 988 (US) - Available 24/7
• **Crisis Text Line**: Text HOME to 741741
• **International Association for Suicide Prevention**: https://www.iasp.info/resources/Crisis_Centres/

💙 Please reach out to a counselor, trusted friend, or family member right now. 

You don't have to face this alone. These feelings can change with proper support. Help is available, and people care about you."""
    
    def _update_memory(self, user_id: str, user_message: str, bot_response: str):
        """Update conversation memory"""
        if user_id not in self.conversation_memory:
            self.conversation_memory[user_id] = []
        
        # Keep last 10 exchanges
        self.conversation_memory[user_id].append({
            'user': user_message,
            'bot': bot_response,
            'timestamp': datetime.now().isoformat()
        })
        
        # Limit memory to last 10 exchanges
        if len(self.conversation_memory[user_id]) > 10:
            self.conversation_memory[user_id] = self.conversation_memory[user_id][-10:]
    
    def get_user_memory(self, user_id: str) -> List[Dict]:
        """Get conversation memory for a user"""
        return self.conversation_memory.get(user_id, [])

# Initialize the enhanced chatbot
enhanced_chatbot = EnhancedAPEXChatbot()

def get_enhanced_chat_response(message: str, user_id: str = "default") -> Dict[str, Any]:
    """
    Main function to integrate with your existing backend
    Call this from your chat endpoint
    """
    return enhanced_chatbot.generate_enhanced_response(message, user_id)

def test_enhanced_features():
    """Test the enhanced chatbot features"""
    print("\n🧪 Testing Enhanced APEX Chatbot Features")
    print("=" * 60)
    
    test_cases = [
        ("I feel really anxious about my exams coming up", "emotional"),
        ("What is machine learning and how does it work?", "informational"),
        ("Hello! How are you doing today?", "casual"),
        ("I'm feeling so overwhelmed and depressed", "emotional"),
        ("Can you explain photosynthesis to me?", "informational"),
        ("Good morning! 🌅", "casual"),
        ("I don't want to live anymore", "crisis")
    ]
    
    for message, expected_type in test_cases:
        print(f"\n📝 Input: '{message}'")
        response = get_enhanced_chat_response(message, "test_user")
        
        print(f"🎭 Emotion: {response['emotion']}")
        print(f"🎯 Intent: {response['intent']}")
        print(f"🤖 Response: {response['response'][:150]}...")
        print("-" * 60)
    
    print("\n✅ Enhanced features testing completed!")

if __name__ == "__main__":
    test_enhanced_features()
