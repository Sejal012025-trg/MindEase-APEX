"""
APEX Chatbot - Enhanced AI Backend with Emotion Detection & Context Awareness
Integrates: Transformers + LangChain + OpenAI LLM for mental health support
"""

import os
import json
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from dotenv import load_dotenv

# AI/ML Imports
import torch
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
from langchain.llms import OpenAI
from langchain.chains import LLMChain, ConversationChain
from langchain.memory import ConversationBufferMemory
from langchain.prompts import PromptTemplate
from langchain.schema import BaseOutputParser

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class APEXChatbot:
    """Enhanced APEX AI Chatbot with emotion detection and context awareness"""
    
    def __init__(self):
        self.app = Flask(__name__)
        CORS(self.app)
        
        # Initialize all components
        self._load_environment_keys()
        self._initialize_models()
        self._setup_prompt_templates()
        self._create_langchain_chains()
        self._setup_routes()
        
        logger.info("🧠 APEX Chatbot initialized successfully!")
    
    def _load_environment_keys(self):
        """Load and verify API keys from environment"""
        logger.info("🔑 Loading environment keys...")
        
        # Load API keys
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.huggingface_token = os.getenv('HUGGINGFACEHUB_API_TOKEN')
        
        # Verify keys
        if self.openai_api_key:
            logger.info("✅ OPENAI_API_KEY loaded successfully")
            os.environ["OPENAI_API_KEY"] = self.openai_api_key
        else:
            logger.warning("⚠️ OPENAI_API_KEY not found! Using fallback responses.")
            
        if self.huggingface_token:
            logger.info("✅ HUGGINGFACEHUB_API_TOKEN loaded successfully") 
            os.environ["HUGGINGFACEHUB_API_TOKEN"] = self.huggingface_token
        else:
            logger.warning("⚠️ HUGGINGFACEHUB_API_TOKEN not found! Using local models.")
    
    def _initialize_models(self):
        """Initialize emotion detection and LLM models"""
        logger.info("🤖 Initializing AI models...")
        
        try:
            # Initialize emotion detection model
            self.emotion_classifier = pipeline(
                "text-classification",
                model="bhadresh-savani/distilbert-base-uncased-emotion",
                return_all_scores=True,
                device=0 if torch.cuda.is_available() else -1
            )
            logger.info("✅ Emotion detection model loaded (DistilBERT)")
            
            # Initialize OpenAI LLM
            if self.openai_api_key:
                self.llm = OpenAI(
                    temperature=0.7,
                    model_name="gpt-3.5-turbo-instruct",
                    max_tokens=150
                )
                logger.info("✅ OpenAI GPT-3.5 model connected")
            else:
                self.llm = None
                logger.warning("⚠️ OpenAI unavailable - using fallback responses")
            
            # Initialize conversation memory
            self.memory = ConversationBufferMemory(
                memory_key="chat_history",
                return_messages=True,
                input_key="input"
            )
            logger.info("✅ Conversation memory initialized")
            
        except Exception as e:
            logger.error(f"❌ Model initialization error: {e}")
            raise
    
    def _setup_prompt_templates(self):
        """Define prompt templates for different response types"""
        logger.info("📝 Setting up prompt templates...")
        
        # Empathetic prompt for emotional support
        self.empathetic_prompt = PromptTemplate(
            input_variables=["input", "emotion", "chat_history"],
            template="""
You are APEX, a compassionate AI mental health assistant for students. 
The user is feeling {emotion} and needs emotional support.

Previous conversation:
{chat_history}

User: {input}

Provide a supportive, empathetic response (under 150 words):
- Acknowledge their feelings
- Offer comfort and understanding  
- Suggest gentle coping strategies
- Be warm and encouraging
- Use appropriate emoji for {emotion}

Response:"""
        )
        
        # Informational prompt for educational queries
        self.info_prompt = PromptTemplate(
            input_variables=["input", "chat_history"],
            template="""
You are APEX, an educational AI assistant for students.
The user is asking for information or explanation.

Previous conversation:
{chat_history}

User: {input}

Provide a clear, educational response (under 150 words):
- Give accurate, helpful information
- Break down complex topics simply
- Include practical examples
- Be encouraging about learning
- Use 🧠📚 emojis for knowledge

Response:"""
        )
        
        # Casual prompt for general conversation
        self.casual_prompt = PromptTemplate(
            input_variables=["input", "chat_history"],
            template="""
You are APEX, a friendly AI companion for students.
The user wants casual conversation.

Previous conversation:
{chat_history}

User: {input}

Provide a friendly, engaging response (under 150 words):
- Be conversational and warm
- Show interest in the user
- Keep it light and positive
- Use friendly emojis 😊✨
- Maintain helpful, supportive tone

Response:"""
        )
        
        logger.info("✅ Prompt templates configured")
    
    def _create_langchain_chains(self):
        """Create LangChain chains for different response types"""
        logger.info("⛓️ Creating LangChain chains...")
        
        if self.llm:
            # Empathy chain for emotional support
            self.empathy_chain = LLMChain(
                llm=self.llm,
                prompt=self.empathetic_prompt,
                memory=self.memory,
                verbose=True
            )
            
            # Information chain for educational queries
            self.info_chain = LLMChain(
                llm=self.llm,
                prompt=self.info_prompt,
                memory=self.memory,
                verbose=True
            )
            
            # Casual conversation chain
            self.casual_chain = LLMChain(
                llm=self.llm,
                prompt=self.casual_prompt,
                memory=self.memory,
                verbose=True
            )
            
            logger.info("✅ LangChain chains created successfully")
        else:
            logger.warning("⚠️ LangChain chains unavailable without OpenAI API")
    
    def detect_emotion(self, text: str) -> Dict[str, Any]:
        """Detect emotion in user input using DistilBERT"""
        try:
            emotions = self.emotion_classifier(text)[0]  # Get all emotion scores
            
            # Get the top emotion
            top_emotion = max(emotions, key=lambda x: x['score'])
            
            # Map to emotion categories
            emotion_mapping = {
                'joy': {'emoji': '😊', 'category': 'positive'},
                'sadness': {'emoji': '😔', 'category': 'negative'}, 
                'anger': {'emoji': '😡', 'category': 'negative'},
                'fear': {'emoji': '😨', 'category': 'negative'},
                'surprise': {'emoji': '😲', 'category': 'neutral'},
                'disgust': {'emoji': '😤', 'category': 'negative'},
                'love': {'emoji': '💖', 'category': 'positive'}
            }
            
            emotion_label = top_emotion['label'].lower()
            emotion_info = emotion_mapping.get(emotion_label, {'emoji': '🤔', 'category': 'neutral'})
            
            return {
                'emotion': emotion_label,
                'confidence': round(top_emotion['score'], 3),
                'emoji': emotion_info['emoji'],
                'category': emotion_info['category'],
                'all_emotions': emotions
            }
            
        except Exception as e:
            logger.error(f"Emotion detection error: {e}")
            return {
                'emotion': 'neutral',
                'confidence': 0.5,
                'emoji': '🤔',
                'category': 'neutral'
            }
    
    def classify_intent(self, text: str, emotion_data: Dict) -> str:
        """Classify user intent based on text and emotion"""
        text_lower = text.lower()
        
        # Keywords for different intents
        emotional_keywords = [
            'feel', 'feeling', 'sad', 'happy', 'anxious', 'stressed', 'tired', 
            'overwhelmed', 'depressed', 'lonely', 'worried', 'scared', 'angry',
            'frustrated', 'excited', 'nervous', 'upset', 'hurt', 'confused'
        ]
        
        informational_keywords = [
            'what', 'how', 'why', 'when', 'where', 'explain', 'tell me', 
            'define', 'meaning', 'learn', 'study', 'help me understand',
            'show me', 'teach', 'tutorial', 'example', 'difference'
        ]
        
        crisis_keywords = [
            'kill', 'die', 'suicide', 'hurt myself', 'end it all', 'can\'t go on',
            'no point', 'give up', 'hopeless', 'worthless'
        ]
        
        # Check for crisis first
        if any(keyword in text_lower for keyword in crisis_keywords):
            return 'crisis'
        
        # Check for emotional needs
        if (emotion_data['category'] == 'negative' or 
            any(keyword in text_lower for keyword in emotional_keywords)):
            return 'emotional'
        
        # Check for informational queries
        if any(keyword in text_lower for keyword in informational_keywords):
            return 'informational'
        
        # Default to casual
        return 'casual'
    
    def generate_response(self, user_input: str, user_id: str = "default") -> Dict[str, Any]:
        """Generate context-aware, emotion-sensitive response"""
        try:
            # Detect emotion
            emotion_data = self.detect_emotion(user_input)
            logger.info(f"🎭 Detected emotion: {emotion_data['emotion']} ({emotion_data['confidence']})")
            
            # Classify intent
            intent = self.classify_intent(user_input, emotion_data)
            logger.info(f"🎯 Classified intent: {intent}")
            
            # Generate response based on intent
            if intent == 'crisis':
                response_text = self._handle_crisis_response(emotion_data['emoji'])
            elif intent == 'emotional' and self.llm:
                response_text = self._generate_empathetic_response(user_input, emotion_data)
            elif intent == 'informational' and self.llm:
                response_text = self._generate_informational_response(user_input)
            elif intent == 'casual' and self.llm:
                response_text = self._generate_casual_response(user_input)
            else:
                response_text = self._generate_fallback_response(user_input, emotion_data, intent)
            
            # Build response
            response = {
                'response': response_text,
                'emotion': emotion_data['emotion'],
                'emotion_confidence': emotion_data['confidence'],
                'emotion_emoji': emotion_data['emoji'],
                'intent': intent,
                'timestamp': datetime.now().isoformat(),
                'user_id': user_id
            }
            
            logger.info(f"✅ Response generated for intent: {intent}")
            return response
            
        except Exception as e:
            logger.error(f"❌ Response generation error: {e}")
            return {
                'response': "I'm experiencing some technical difficulties. Please try again in a moment. 🤖",
                'emotion': 'neutral',
                'intent': 'error',
                'timestamp': datetime.now().isoformat()
            }
    
    def _generate_empathetic_response(self, user_input: str, emotion_data: Dict) -> str:
        """Generate empathetic response for emotional support"""
        try:
            chat_history = self.memory.chat_memory.messages[-4:] if self.memory.chat_memory.messages else []
            history_text = "\n".join([f"{msg.type}: {msg.content}" for msg in chat_history])
            
            response = self.empathy_chain.run(
                input=user_input,
                emotion=emotion_data['emotion'],
                chat_history=history_text
            )
            return response.strip()
        except Exception as e:
            logger.error(f"Empathy chain error: {e}")
            return self._generate_fallback_response(user_input, emotion_data, 'emotional')
    
    def _generate_informational_response(self, user_input: str) -> str:
        """Generate informational response for educational queries"""
        try:
            chat_history = self.memory.chat_memory.messages[-4:] if self.memory.chat_memory.messages else []
            history_text = "\n".join([f"{msg.type}: {msg.content}" for msg in chat_history])
            
            response = self.info_chain.run(
                input=user_input,
                chat_history=history_text
            )
            return response.strip()
        except Exception as e:
            logger.error(f"Info chain error: {e}")
            return self._generate_fallback_response(user_input, {}, 'informational')
    
    def _generate_casual_response(self, user_input: str) -> str:
        """Generate casual response for general conversation"""
        try:
            chat_history = self.memory.chat_memory.messages[-4:] if self.memory.chat_memory.messages else []
            history_text = "\n".join([f"{msg.type}: {msg.content}" for msg in chat_history])
            
            response = self.casual_chain.run(
                input=user_input,
                chat_history=history_text
            )
            return response.strip()
        except Exception as e:
            logger.error(f"Casual chain error: {e}")
            return self._generate_fallback_response(user_input, {}, 'casual')
    
    def _handle_crisis_response(self, emoji: str) -> str:
        """Handle crisis situations with immediate support"""
        return f"""{emoji} I'm really concerned about you right now. Your life has value and you matter.

🆘 **Immediate Help:**
• **Crisis Hotline**: 988 (US) - Available 24/7
• **Crisis Text Line**: Text HOME to 741741
• **International**: befrienders.org

💙 You don't have to face this alone. Please reach out to a counselor, trusted friend, or family member right now. These feelings can change with proper support."""
    
    def _generate_fallback_response(self, user_input: str, emotion_data: Dict, intent: str) -> str:
        """Generate fallback responses when LLM is unavailable"""
        emoji = emotion_data.get('emoji', '🤔')
        
        fallback_responses = {
            'emotional': [
                f"{emoji} I hear you, and your feelings are completely valid. It's brave of you to share what you're going through.",
                f"{emoji} Thank you for opening up to me. Remember that difficult emotions are temporary and you have strength within you.",
                f"{emoji} I understand this is challenging for you. Taking things one step at a time can help when everything feels overwhelming."
            ],
            'informational': [
                "🧠 That's a great question! I'd be happy to help you learn about that topic.",
                "📚 I can help explain that concept. Learning new things is one of the best investments in yourself!",
                "🎯 Excellent question! Knowledge is power, and you're taking the right steps by asking."
            ],
            'casual': [
                "😊 Hello there! I'm APEX, your AI companion. How can I brighten your day?",
                "✨ Hey! It's great to chat with you. What's on your mind today?",
                "🌟 Hi! I'm here to listen and help however I can. What would you like to talk about?"
            ]
        }
        
        import random
        responses = fallback_responses.get(intent, fallback_responses['casual'])
        return random.choice(responses)
    
    def _setup_routes(self):
        """Setup Flask routes for the API"""
        
        @self.app.route('/', methods=['GET'])
        def home():
            return jsonify({
                'message': 'APEX AI Chatbot API',
                'status': 'running',
                'endpoints': ['/chat', '/health', '/test'],
                'version': '2.0.0'
            })
        
        @self.app.route('/health', methods=['GET'])
        def health():
            return jsonify({
                'status': 'healthy',
                'emotion_model': 'loaded' if hasattr(self, 'emotion_classifier') else 'error',
                'llm_model': 'connected' if self.llm else 'fallback_mode',
                'memory': 'active' if self.memory else 'error'
            })
        
        @self.app.route('/chat', methods=['POST'])
        def chat():
            try:
                # Get request data
                data = request.get_json()
                
                if not data or 'message' not in data:
                    return jsonify({
                        'error': 'Missing message in request body',
                        'format': '{"message": "your text here"}'
                    }), 400
                
                user_message = data['message'].strip()
                user_id = data.get('user_id', 'anonymous')
                
                if not user_message:
                    return jsonify({'error': 'Empty message'}), 400
                
                # Generate response
                response = self.generate_response(user_message, user_id)
                
                # Log the interaction
                logger.info(f"User ({user_id}): {user_message}")
                logger.info(f"APEX: {response['response'][:100]}...")
                
                return jsonify(response)
                
            except Exception as e:
                logger.error(f"Chat endpoint error: {e}")
                return jsonify({
                    'error': 'Internal server error',
                    'message': 'Please try again later'
                }), 500
        
        @self.app.route('/test', methods=['GET'])
        def test_chatbot():
            """Test endpoint with sample conversations"""
            test_cases = [
                "I feel anxious about my upcoming exams.",
                "What is transformer architecture in machine learning?", 
                "Hello! How are you doing today?",
                "I am stressed and can't sleep well."
            ]
            
            results = []
            for test_msg in test_cases:
                response = self.generate_response(test_msg, "test_user")
                results.append({
                    'input': test_msg,
                    'output': response['response'],
                    'emotion': response['emotion'],
                    'intent': response['intent']
                })
            
            return jsonify({
                'test_results': results,
                'status': 'completed'
            })

def run_tests():
    """Run comprehensive tests for the chatbot"""
    print("\n🧪 APEX Chatbot Testing Suite")
    print("=" * 50)
    
    # Initialize chatbot
    chatbot = APEXChatbot()
    
    # Test cases
    test_cases = [
        ("I feel so anxious about my finals 😰", "emotional"),
        ("What is the difference between supervised and unsupervised learning?", "informational"), 
        ("Hey there! What's your name?", "casual"),
        ("I'm feeling overwhelmed with everything", "emotional"),
        ("How does photosynthesis work?", "informational"),
        ("Good morning! 🌅", "casual")
    ]
    
    print("\n🎭 Testing Emotion Detection & Intent Classification:")
    for message, expected_intent in test_cases:
        emotion_data = chatbot.detect_emotion(message)
        intent = chatbot.classify_intent(message, emotion_data)
        
        print(f"\n📝 Input: '{message}'")
        print(f"🎯 Emotion: {emotion_data['emotion']} {emotion_data['emoji']} ({emotion_data['confidence']})")
        print(f"🧠 Intent: {intent} (expected: {expected_intent})")
        
        # Generate full response
        response = chatbot.generate_response(message)
        print(f"🤖 Response: {response['response'][:100]}...")
        print("-" * 40)
    
    print("\n✅ Testing completed successfully!")

if __name__ == "__main__":
    # Create .env template if it doesn't exist
    if not os.path.exists('.env'):
        with open('.env', 'w') as f:
            f.write("""# APEX Chatbot Environment Configuration
OPENAI_API_KEY=your_openai_api_key_here
HUGGINGFACEHUB_API_TOKEN=your_huggingface_token_here

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
""")
        print("📁 Created .env template file. Please add your API keys.")
    
    # Run tests first
    run_tests()
    
    # Initialize and run the Flask app
    print("\n🚀 Starting APEX Chatbot Server...")
    chatbot = APEXChatbot()
    
    print(f"""
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🧠 APEX AI Chatbot - Enhanced Edition              ║
║                                                       ║
║   🎭 Emotion Detection: DistilBERT                   ║
║   ⛓️ Context Awareness: LangChain                    ║
║   🤖 LLM Integration: OpenAI GPT-3.5                 ║
║   💾 Memory: Conversation Buffer                     ║
║                                                       ║
║   🌐 API: http://localhost:5001                      ║
║   📡 Endpoints: /chat, /health, /test               ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    """)
    
    # Run Flask app
    chatbot.app.run(
        host='0.0.0.0',
        port=5001,
        debug=True
    )