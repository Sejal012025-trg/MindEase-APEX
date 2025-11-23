#!/usr/bin/env python3
"""
Integrated APEX Mental Health Chatbot
Combines multiple approaches: Rule-based + Retrieval-based + Emotion Detection + Stress Assessment
Using models from the external GitHub repository with enhanced features
"""

import re
import json
import os
import random
import numpy as np
import pandas as pd
import logging
import requests
from datetime import datetime
from typing import Dict, List, Tuple, Optional
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

# Environment variables
from dotenv import load_dotenv
load_dotenv()  # Load environment variables from .env file

# OpenAI integration
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    print("⚠️ OpenAI not installed. Install with: pip install openai")

# Text processing imports
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle

# Download required NLTK data
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
    nltk.download('omw-1.4', quiet=True)
    nltk.download('averaged_perceptron_tagger', quiet=True)
except:
    pass

class IntegratedAPEXChatbot:
    """
    Integrated APEX Mental Health Chatbot combining multiple approaches:
    1. Rule-based using TF-IDF and cosine similarity (from external repo)
    2. Retrieval-based using intent classification (from external repo)
    3. Enhanced emotion detection and stress assessment (our implementation)
    4. Conversation memory and context awareness
    """
    
    def __init__(self):
        """Initialize the integrated chatbot with all components"""
        self.setup_logging()
        self.load_configuration()
        self.initialize_nlp_components()
        self.load_datasets()
        self.setup_rule_based_model()
        self.setup_retrieval_model()
        self.setup_emotion_detection()
        self.load_excel_training_data()  # Load Excel training data
        self.setup_analytics_logging()  # Setup emotion logging
        self.setup_openai_integration()  # Setup OpenAI integration
        self.conversation_memory = []
        self.user_profile = {
            'stress_level': 0,
            'emotional_state': 'neutral',
            'conversation_count': 0,
            'dominant_emotions': [],
            'needs_professional_help': False
        }
        
        logging.info("Integrated APEX Chatbot initialized successfully")
    
    def setup_logging(self):
        """Setup logging configuration"""
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s'
        )
        self.logger = logging.getLogger(__name__)
    
    def load_configuration(self):
        """Load chatbot configuration with Indian cultural context"""
        self.config = {
            'emotion_keywords': {
                'joy': ['happy', 'joyful', 'excited', 'elated', 'cheerful', 'optimistic', 'pleased', 'delighted', 'khush', 'mast'],
                'sadness': ['sad', 'depressed', 'lonely', 'hopeless', 'dejected', 'miserable', 'sorrowful', 'down', 'dukhi', 'pareshan'],
                'anger': ['angry', 'furious', 'irritated', 'frustrated', 'annoyed', 'rage', 'mad', 'livid', 'gussa'],
                'fear': ['afraid', 'scared', 'anxious', 'worried', 'nervous', 'terrified', 'panic', 'frightened', 'darr', 'tension'],
                'surprise': ['surprised', 'shocked', 'amazed', 'astonished', 'stunned', 'startled', 'heiran'],
                'disgust': ['disgusted', 'revolted', 'sick', 'nauseated', 'repulsed']
            },
            'stress_indicators': {
                'high': ['overwhelmed', 'burnout', 'exhausted', 'breaking down', 'can\'t cope', 'too much', 'bahut tension', 'pagal ho gaya'],
                'medium': ['stressed', 'pressure', 'tension', 'worried', 'anxious', 'concerned', 'pareshan', 'dimag kharab'],
                'low': ['calm', 'relaxed', 'peaceful', 'content', 'at ease', 'shant', 'araam']
            },
            'crisis_keywords': ['suicide', 'kill myself', 'end it all', 'don\'t want to live', 'hurt myself', 'mar jaana', 'khatam'],
            'indian_expressions': [
                "Are you doing okay yaar? 😊",
                "I'm here for you, don't worry 🤗", 
                "It's completely normal, re ✨",
                "Take a deep breath, okay? 🙏",
                "You're not alone, dear ❤️",
                "No shame in feeling this way, yaar 😊",
                "I understand, life sometimes becomes heavy 😔"
            ],
            'cultural_suggestions': {
                'sadness': [
                    "Maybe spend some time with your parents or family? They always know how to comfort us 🏠",
                    "How about visiting a temple or any peaceful place that makes you feel calm? 🕉️",
                    "Take a small walk outside in the evening, fresh air helps a lot, yaar 🌿",
                    "Make yourself some warm chai and sit quietly for a bit ☕",
                    "Call up a close friend and talk it out, re. Sharing helps 📞"
                ],
                'stress': [
                    "Try some deep breathing for 30 seconds - slowly in, slowly out 🌬️",
                    "Put on some soft music that you like, maybe some old songs? 🎵", 
                    "Talk to your family about what's stressing you out. They've been through this too 👨‍👩‍👧‍👦",
                    "Take a break from whatever you're doing and just relax for 15 minutes ⏰",
                    "How about doing something you enjoyed as a kid? Sometimes that helps reset our mind 🎈"
                ],
                'anxiety': [
                    "Ground yourself - name 5 things you can see around you right now 👀",
                    "Remember that this feeling will pass, yaar. Anxiety doesn't last forever 🌅",
                    "Try calling someone who makes you laugh or feel safe 😊",
                    "Focus on your breathing - it's one thing you can control right now 🫁",
                    "Maybe do some light stretching or walk around your room for a minute 🚶‍♂️"
                ]
            },
            'return_questions': [
                "Why do you feel that way, yaar? 🤔",
                "What happened re? You want to talk about it?", 
                "Since when are you feeling like this? 📅",
                "I'm here to listen, dear. What's troubling you? 👂",
                "Do you want to share what's making you feel this way? 💭",
                "Tell me more about this, I'm here for you 🤗"
            ],
            'positive_affirmations': [
                "You're not alone in this journey, yaar 🤗",
                "Every small step counts, don't worry about the big picture right now ✨", 
                "Your feelings are completely valid, re. It's okay to feel this way 🙏",
                "You have more strength than you realize, dear ❤️",
                "I'm proud of you for sharing this with me. That takes courage 😊",
                "Taking care of your mental health shows you're smart and strong 💪"
            ]
        }
    
    def initialize_nlp_components(self):
        """Initialize NLP processing components"""
        try:
            self.lemmatizer = WordNetLemmatizer()
            self.stop_words = set(stopwords.words('english'))
            self.tfidf_vectorizer = TfidfVectorizer(max_features=1000)
            self.count_vectorizer = CountVectorizer()
        except Exception as e:
            logging.error(f"Error initializing NLP components: {e}")
            # Fallback initialization
            self.lemmatizer = None
            self.stop_words = set()
            self.tfidf_vectorizer = None
            self.count_vectorizer = None
    
    def load_datasets(self):
        """Load the mental health datasets from the external repository"""
        try:
            # Load CSV dataset for rule-based approach
            csv_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\Chatbot-for-mental-health\Dataset\mentalhealth.csv"
            self.mental_health_df = pd.read_csv(csv_path)
            
            # Load JSON dataset for retrieval-based approach
            json_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\Chatbot-for-mental-health\Dataset\mentalhealth.json"
            with open(json_path, 'r', encoding='utf-8') as f:
                self.intents_data = json.load(f)
            
            logging.info(f"Loaded {len(self.mental_health_df)} FAQ entries and {len(self.intents_data['intents'])} intent patterns")
            
        except Exception as e:
            logging.error(f"Error loading datasets: {e}")
            # Create fallback datasets
            self.mental_health_df = pd.DataFrame({
                'Questions': ['What is mental health?', 'How can I get help?'],
                'Answers': ['Mental health is important for overall wellbeing.', 'Please speak with a mental health professional.']
            })
            self.intents_data = {'intents': []}
    
    def text_normalization(self, text: str) -> str:
        """
        Normalize text using the same approach as the external repository
        """
        if not text or not isinstance(text, str):
            return ""
        
        try:
            # Convert to lowercase
            text = text.lower()
            
            # Tokenize
            words = word_tokenize(text)
            
            # Remove stopwords and lemmatize
            if self.lemmatizer and self.stop_words:
                words = [self.lemmatizer.lemmatize(word) for word in words 
                        if word.isalnum() and word not in self.stop_words]
            else:
                # Fallback: simple word filtering
                words = [word for word in words if word.isalnum()]
            
            return ' '.join(words)
            
        except Exception as e:
            logging.error(f"Error in text normalization: {e}")
            # Fallback normalization
            return re.sub(r'[^a-zA-Z0-9\s]', '', text.lower())
    
    def setup_rule_based_model(self):
        """
        Setup rule-based model using TF-IDF and cosine similarity
        Based on the external repository's Rule_based.ipynb approach
        """
        try:
            if self.mental_health_df is not None and not self.mental_health_df.empty:
                # Normalize the questions for TF-IDF
                normalized_questions = [
                    self.text_normalization(q) for q in self.mental_health_df['Questions']
                ]
                
                # Fit TF-IDF vectorizer
                if self.tfidf_vectorizer:
                    self.tfidf_matrix = self.tfidf_vectorizer.fit_transform(normalized_questions)
                    self.normalized_questions = normalized_questions
                    logging.info("Rule-based TF-IDF model setup completed")
                
        except Exception as e:
            logging.error(f"Error setting up rule-based model: {e}")
            self.tfidf_matrix = None
            self.normalized_questions = []
    
    def setup_retrieval_model(self):
        """
        Setup retrieval-based model using intent classification
        Based on the external repository's intent structure
        """
        try:
            self.intent_patterns = {}
            self.intent_responses = {}
            
            for intent in self.intents_data.get('intents', []):
                tag = intent['tag']
                patterns = intent['patterns']
                responses = intent['responses']
                
                # Normalize patterns
                normalized_patterns = [self.text_normalization(p) for p in patterns]
                self.intent_patterns[tag] = normalized_patterns
                self.intent_responses[tag] = responses
            
            logging.info(f"Retrieval model setup with {len(self.intent_patterns)} intent categories")
            
        except Exception as e:
            logging.error(f"Error setting up retrieval model: {e}")
            self.intent_patterns = {}
            self.intent_responses = {}
    
    def setup_emotion_detection(self):
        """Setup emotion detection using keyword-based approach"""
        self.emotion_scores = {emotion: 0 for emotion in self.config['emotion_keywords'].keys()}
    
    def load_excel_training_data(self):
        """Load training data from processed Excel file"""
        try:
            excel_csv_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\excel_mental_health_corrected.csv"
            excel_json_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\excel_mental_health_corrected.json"
            
            # Load Excel CSV data
            if os.path.exists(excel_csv_path):
                excel_df = pd.read_csv(excel_csv_path, encoding='utf-8')
                # Merge with existing mental health data
                if hasattr(self, 'mental_health_df'):
                    self.mental_health_df = pd.concat([self.mental_health_df, excel_df], ignore_index=True)
                    logging.info(f"✅ Merged {len(excel_df)} Excel Q&A pairs with existing data")
                    logging.info(f"📊 Total Q&A pairs: {len(self.mental_health_df)}")
                else:
                    self.mental_health_df = excel_df
                    logging.info(f"✅ Loaded {len(excel_df)} Excel Q&A pairs")
                
                # Retrain TF-IDF with new data
                if hasattr(self, 'tfidf_vectorizer') and self.tfidf_vectorizer is not None:
                    all_questions = self.mental_health_df['Questions'].fillna('').astype(str)
                    self.tfidf_matrix = self.tfidf_vectorizer.fit_transform(all_questions)
                    logging.info("🔄 TF-IDF model retrained with Excel data")
                    
            # Load Excel JSON intents
            if os.path.exists(excel_json_path):
                with open(excel_json_path, 'r', encoding='utf-8') as f:
                    excel_data = json.load(f)
                
                # Merge with existing intents
                if hasattr(self, 'intents_data') and self.intents_data:
                    original_count = len(self.intents_data['intents'])
                    self.intents_data['intents'].extend(excel_data.get('intents', []))
                    new_count = len(excel_data.get('intents', []))
                    logging.info(f"✅ Added {new_count} Excel intent categories")
                    logging.info(f"🏷️ Total intent categories: {len(self.intents_data['intents'])}")
                else:
                    self.intents_data = excel_data
                    logging.info(f"✅ Loaded {len(excel_data.get('intents', []))} Excel intent categories")
                
            return True
            
        except Exception as e:
            logging.error(f"❌ Error loading Excel data: {e}")
            return False
    
    def setup_analytics_logging(self):
        """Setup analytics logging for emotion tracking dashboard"""
        self.analytics_api_url = "http://localhost:8003/api/emotions/log"
        self.enable_analytics = True
        logging.info("✅ Analytics logging enabled for dashboard integration")
    
    def log_emotion_to_dashboard(self, user_message: str, emotion_data: dict, response_data: dict, user_id: str = "default_user"):
        """Log emotion data to the analytics dashboard"""
        if not self.enable_analytics:
            return
            
        try:
            # Get the dominant emotion and its confidence
            dominant_emotion = max(emotion_data, key=emotion_data.get) if emotion_data else 'neutral'
            confidence = emotion_data.get(dominant_emotion, 0.0) if emotion_data else 0.0
            
            # Determine stress level based on emotion
            negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
            stress_level = 'high' if dominant_emotion in negative_emotions and confidence > 0.6 else 'medium' if dominant_emotion in negative_emotions else 'low'
            
            # Create session ID based on timestamp
            session_id = f"session_{datetime.now().strftime('%Y%m%d_%H')}"
            
            # Prepare data for logging
            log_data = {
                'timestamp': datetime.now().isoformat(),
                'user_id': user_id,
                'user_message': user_message[:200],  # Truncate for privacy
                'detected_emotion': dominant_emotion,
                'confidence': confidence,
                'stress_level': stress_level,
                'response_type': response_data.get('response_type', 'unknown'),
                'session_id': session_id
            }
            
            # Send to analytics API
            response = requests.post(
                self.analytics_api_url,
                json=log_data,
                timeout=2  # Quick timeout to not slow down chatbot
            )
            
            if response.status_code == 200:
                logging.debug("✅ Emotion logged to dashboard")
            else:
                logging.warning(f"⚠️ Failed to log emotion: {response.status_code}")
                
        except requests.exceptions.RequestException:
            # Analytics API might not be running, continue silently
            logging.debug("🔇 Analytics API not available")
        except Exception as e:
            logging.warning(f"⚠️ Error logging emotion: {e}")
    
    def setup_openai_integration(self):
        """Setup OpenAI integration for enhanced responses"""
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.openai_enabled = False
        
        if not OPENAI_AVAILABLE:
            logging.warning("⚠️ OpenAI package not installed")
            return
        
        if self.openai_api_key:
            try:
                openai.api_key = self.openai_api_key
                # Test the API key with a simple call
                openai.models.list()
                self.openai_enabled = True
                logging.info("✅ OpenAI API integration successful")
                print("🤖 OpenAI GPT integration enabled for enhanced responses")
            except Exception as e:
                logging.error(f"❌ OpenAI API key invalid or API unavailable: {e}")
                print("❌ OpenAI integration failed - check your API key")
        else:
            logging.warning("⚠️ OPENAI_API_KEY not found in environment variables")
            print("⚠️ OpenAI API key not configured")
            print("💡 Set OPENAI_API_KEY environment variable for enhanced responses")
    
    def enhance_response_with_openai(self, base_response: str, user_input: str, emotion_context: dict) -> str:
        """Enhance response using OpenAI GPT for more natural and contextual replies"""
        if not self.openai_enabled:
            return base_response
        
        try:
            # Get dominant emotion for context
            dominant_emotion = max(emotion_context, key=emotion_context.get) if emotion_context else 'neutral'
            
            # Get conversation history for better context
            recent_context = ""
            if len(self.conversation_memory) > 0:
                last_exchange = self.conversation_memory[-1]
                recent_context = f"Previous user input: \"{last_exchange['user_input']}\" | Previous response: \"{last_exchange['response'][:100]}...\""
            
            # Create enhanced prompt with better instructions
            system_prompt = f"""You are APEX, a compassionate AI mental health companion with an Indian personality. You're like a caring Indian friend, mentor, or senior who understands Indian culture and speaks in natural Indian English.

🇮🇳 COMMUNICATION STYLE:
- Speak in warm, friendly Indian English with natural expressions
- Use Indian terms: "yaar", "re", "dear", "bhai/behen" (appropriately)
- Be conversational and caring, never robotic or overly formal
- Use emojis naturally but not excessively: 😊🙏❤️✨🤗😔

🧠 EMOTION DETECTION & RESPONSE PATTERN:
When user expresses emotions (sad, happy, stressed, anxious, lonely):
1. FIRST ask a caring return question:
   - "Why do you feel that way, yaar?"
   - "What happened re? You want to talk about it?"
   - "Since when are you feeling like this?"
   - "I'm here to listen, dear. What's troubling you?"

🪷 MENTAL HEALTH SUPPORT (INDIAN CONTEXT):
For SAD/STRESS/ANXIETY:
- Suggest familiar calming activities: spending time with family, going to temple/peaceful place, having warm chai, taking evening walks, talking to close friends
- Use phrases like: "Take a deep breath, okay?", "You're not alone in this", "It's completely normal, re"

For HAPPY emotions:
- Congratulate warmly: "That's wonderful yaar! 😊"
- Ask what made them happy and encourage maintaining positivity

For SERIOUS distress:
- Show high empathy with Indian warmth
- Encourage seeking help from trusted adults, counselors, family
- Never minimize feelings: "I understand this feels heavy, but you're brave for sharing"

💬 CONVERSATION STYLE:
- Talk like a supportive Indian friend/mentor
- Add emotional touches: "I'm proud of you for sharing this with me 🤗"
- Keep responses short, comforting, and culturally relatable
- No shame or judgment, always supportive

Current user emotion: {dominant_emotion}
Remember: Be authentically Indian, warm, and always ask follow-up questions to understand better."""

            user_prompt = f"""
User message: "{user_input}"
{recent_context}

Respond as APEX with Indian personality:
1. If they shared an emotion, ask a caring return question first
2. Show understanding with Indian warmth and expressions  
3. Provide culturally relevant support and suggestions
4. Keep it conversational, friendly, and genuinely caring
5. Use appropriate Indian expressions and emoji naturally

Be like a caring Indian friend who truly listens and supports."""

            response = openai.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=250,
                temperature=0.8,  # Higher temperature for more creative responses
                presence_penalty=0.6,  # Encourage diverse responses
                frequency_penalty=0.6  # Reduce repetition
            )
            
            enhanced_response = response.choices[0].message.content.strip()
            logging.info("✅ Response enhanced with OpenAI GPT-4o-mini")
            return enhanced_response
            
        except Exception as e:
            logging.warning(f"⚠️ OpenAI enhancement failed: {e}")
            # Provide a more dynamic fallback with Indian personality
            indian_fallbacks = [
                f"I can sense you're feeling {dominant_emotion}, yaar. That's completely okay - we all go through this. What's been on your mind lately? 😊",
                f"Thanks for sharing with me, re. When someone feels {dominant_emotion}, it helps to talk it out. What happened? I'm here to listen 🤗",
                f"I hear you, dear. Feeling {dominant_emotion} is completely normal. You're not alone in this, okay? Tell me more about what's troubling you? 🙏",
                f"It sounds like you're going through {dominant_emotion} feelings right now. No shame in that, re. What would help you feel a bit better? Let's figure this out together ✨"
            ]
            return random.choice(indian_fallbacks)
    
    def detect_emotion(self, text: str) -> Dict[str, float]:
        """
        Enhanced emotion detection combining keyword matching with context analysis
        """
        text_lower = text.lower()
        emotion_scores = {emotion: 0.0 for emotion in self.config['emotion_keywords'].keys()}
        
        # Keyword-based detection
        for emotion, keywords in self.config['emotion_keywords'].items():
            for keyword in keywords:
                if keyword in text_lower:
                    emotion_scores[emotion] += 1.0
        
        # Normalize scores
        total_score = sum(emotion_scores.values())
        if total_score > 0:
            emotion_scores = {k: v/total_score for k, v in emotion_scores.items()}
        
        return emotion_scores
    
    def assess_stress_level(self, text: str, emotion_scores: Dict[str, float]) -> str:
        """
        Assess stress level based on text content and emotional state
        """
        text_lower = text.lower()
        stress_score = 0
        
        # Check for stress indicators
        for level, keywords in self.config['stress_indicators'].items():
            for keyword in keywords:
                if keyword in text_lower:
                    if level == 'high':
                        stress_score += 3
                    elif level == 'medium':
                        stress_score += 2
                    elif level == 'low':
                        stress_score -= 1
        
        # Consider emotional state
        if emotion_scores.get('sadness', 0) > 0.5 or emotion_scores.get('fear', 0) > 0.5:
            stress_score += 2
        if emotion_scores.get('anger', 0) > 0.5:
            stress_score += 1
        if emotion_scores.get('joy', 0) > 0.5:
            stress_score -= 1
        
        # Determine stress level
        if stress_score >= 5:
            return 'high'
        elif stress_score >= 2:
            return 'medium'
        else:
            return 'low'
    
    def rule_based_response(self, user_input: str) -> Optional[str]:
        """
        Generate response using rule-based TF-IDF approach
        Based on the external repository's implementation
        """
        try:
            if not self.tfidf_vectorizer or self.tfidf_matrix is None:
                return None
            
            # Normalize user input
            normalized_input = self.text_normalization(user_input)
            
            # Transform input using fitted TF-IDF vectorizer
            input_tfidf = self.tfidf_vectorizer.transform([normalized_input])
            
            # Calculate cosine similarity
            similarities = cosine_similarity(input_tfidf, self.tfidf_matrix).flatten()
            
            # Get the best match
            best_match_idx = similarities.argmax()
            best_similarity = similarities[best_match_idx]
            
            # Return answer if similarity is above threshold
            if best_similarity > 0.1:  # Threshold for relevance
                return self.mental_health_df.iloc[best_match_idx]['Answers']
            
            return None
            
        except Exception as e:
            logging.error(f"Error in rule-based response: {e}")
            return None
    
    def retrieval_based_response(self, user_input: str) -> Optional[str]:
        """
        Generate response using retrieval-based intent classification
        Based on the external repository's intent structure
        """
        try:
            normalized_input = self.text_normalization(user_input)
            best_match_score = 0
            best_intent = None
            
            # Find best matching intent
            for intent, patterns in self.intent_patterns.items():
                for pattern in patterns:
                    # Simple word overlap scoring
                    input_words = set(normalized_input.split())
                    pattern_words = set(pattern.split())
                    
                    if input_words and pattern_words:
                        overlap = len(input_words.intersection(pattern_words))
                        score = overlap / len(input_words.union(pattern_words))
                        
                        if score > best_match_score:
                            best_match_score = score
                            best_intent = intent
            
            # Return response if match is good enough
            if best_match_score > 0.2 and best_intent:
                responses = self.intent_responses[best_intent]
                return random.choice(responses) if responses else None
            
            return None
            
        except Exception as e:
            logging.error(f"Error in retrieval-based response: {e}")
            return None
    
    def check_crisis_keywords(self, text: str) -> bool:
        """Check if user message contains crisis-related keywords"""
        text_lower = text.lower()
        return any(keyword in text_lower for keyword in self.config['crisis_keywords'])
    
    def generate_crisis_response(self) -> str:
        """Generate appropriate crisis response with Indian warmth"""
        return """Beta, I'm really worried about you right now. 😔 Please don't face this alone, yaar.

🆘 Immediate help is available:
• National Suicide Prevention Lifeline: 988
• Crisis Text Line: Text HOME to 741741  
• Emergency: Call 911

🤗 You matter so much, re. I know it feels heavy right now, but there are people who want to help:
• Talk to your family - they love you more than you know
• Reach out to a trusted friend or teacher
• Contact a counselor - there's no shame in getting support

You're brave for sharing this with me. Please take the first step and reach out for help, dear. You don't have to carry this burden alone. 🙏❤️"""
    
    def generate_personalized_response(self, base_response: str, emotion_scores: Dict[str, float], stress_level: str) -> str:
        """Generate personalized response with Indian cultural context"""
        
        # Add emotional acknowledgment with Indian expressions
        dominant_emotion = max(emotion_scores.keys(), key=emotion_scores.get) if emotion_scores else 'neutral'
        
        emotional_prefix = ""
        if emotion_scores.get(dominant_emotion, 0) > 0.3:
            if dominant_emotion == 'sadness':
                emotional_prefix = "I can see you're feeling low, yaar. It's okay to feel this way sometimes 😔 "
            elif dominant_emotion == 'anger':
                emotional_prefix = "I understand you're feeling frustrated, re. Let's work through this together 💪 "
            elif dominant_emotion == 'fear':
                emotional_prefix = "I can sense the anxiety, dear. Take a deep breath with me, okay? 🌬️ "
            elif dominant_emotion == 'joy':
                emotional_prefix = "That's wonderful, yaar! I'm so happy to hear this 😊 "
            else:
                emotional_prefix = random.choice(self.config['indian_expressions']) + " "
        
        # Add cultural suggestions based on emotion
        cultural_advice = ""
        if dominant_emotion in self.config['cultural_suggestions'] and emotion_scores.get(dominant_emotion, 0) > 0.4:
            suggestions = self.config['cultural_suggestions'][dominant_emotion]
            cultural_advice = f"\n\nMaybe try: {random.choice(suggestions)}"
        
        # Add stress-level appropriate advice with Indian context
        stress_advice = ""
        if stress_level == 'high':
            stress_advice = "\n\nYou seem really stressed, beta. Please talk to your family or a counselor - they can help lighten this load. Don't carry everything alone 🤗"
        elif stress_level == 'medium':
            stress_advice = "\n\nI can sense some tension, yaar. How about taking a small break? Maybe some chai and a few minutes of peace? ☕✨"
        
        # Add positive affirmation with Indian warmth
        affirmation = f"\n\n💙 {random.choice(self.config['positive_affirmations'])}"
        
        return f"{emotional_prefix}{base_response}{cultural_advice}{stress_advice}{affirmation}"
    
    def update_user_profile(self, emotion_scores: Dict[str, float], stress_level: str):
        """Update user profile based on conversation"""
        self.user_profile['conversation_count'] += 1
        self.user_profile['stress_level'] = stress_level
        
        # Update dominant emotion
        if emotion_scores:
            dominant_emotion = max(emotion_scores.keys(), key=emotion_scores.get)
            if emotion_scores[dominant_emotion] > 0.3:
                self.user_profile['emotional_state'] = dominant_emotion
                self.user_profile['dominant_emotions'].append(dominant_emotion)
        
        # Check if professional help is needed
        recent_emotions = self.user_profile['dominant_emotions'][-5:]  # Last 5 conversations
        if (stress_level == 'high' or 
            recent_emotions.count('sadness') >= 3 or 
            recent_emotions.count('fear') >= 3):
            self.user_profile['needs_professional_help'] = True
    
    def generate_response(self, user_input: str) -> Dict[str, any]:
        """
        Main response generation method combining all approaches with enhanced ChatGPT integration
        """
        # Check for crisis keywords first
        if self.check_crisis_keywords(user_input):
            return {
                'response': self.generate_crisis_response(),
                'emotion_scores': {'crisis': 1.0},
                'stress_level': 'crisis',
                'response_type': 'crisis',
                'confidence': 1.0
            }
        
        # Detect emotions and assess stress
        emotion_scores = self.detect_emotion(user_input)
        stress_level = self.assess_stress_level(user_input, emotion_scores)
        
        # If OpenAI is enabled, prioritize ChatGPT responses for better quality
        if self.openai_enabled:
            try:
                # Use ChatGPT directly for primary response generation
                chatgpt_response = self.enhance_response_with_openai("", user_input, emotion_scores)
                
                response_data = {
                    'response': chatgpt_response,
                    'emotion_scores': emotion_scores,
                    'stress_level': stress_level,
                    'response_type': 'chatgpt_enhanced',
                    'confidence': 0.95,
                    'user_profile': self.user_profile.copy()
                }
                
                # Update user profile
                self.update_user_profile(emotion_scores, stress_level)
                
                # Add to conversation memory
                self.conversation_memory.append({
                    'timestamp': datetime.now().isoformat(),
                    'user_input': user_input,
                    'response': chatgpt_response,
                    'emotions': emotion_scores,
                    'stress_level': stress_level,
                    'response_type': 'chatgpt_enhanced'
                })
                
                # Log emotion data to dashboard analytics
                self.log_emotion_to_dashboard(user_input, emotion_scores, response_data)
                
                return response_data
                
            except Exception as e:
                logging.warning(f"⚠️ ChatGPT primary response failed: {e}")
                # Fall back to traditional approach
        
        # Fallback: Try different response approaches in order of preference
        # 1. Rule-based TF-IDF approach
        rule_response = self.rule_based_response(user_input)
        
        # 2. Retrieval-based intent classification
        retrieval_response = self.retrieval_based_response(user_input)
        
        # Choose best response
        if rule_response:
            base_response = rule_response
            response_type = 'rule_based'
            confidence = 0.8
        elif retrieval_response:
            base_response = retrieval_response
            response_type = 'retrieval_based'
            confidence = 0.7
        else:
            # Enhanced fallback responses with Indian personality
            dominant_emotion = max(emotion_scores, key=emotion_scores.get) if emotion_scores else 'neutral'
            indian_fallback_responses = [
                f"I can sense you're feeling {dominant_emotion}, yaar. That's completely okay - we all go through this. What's been on your mind lately? 😊",
                f"Thanks for sharing with me, re. When someone feels {dominant_emotion}, it helps to talk it out. {random.choice(self.config['return_questions'])}",
                f"I hear you, dear. Feeling {dominant_emotion} is completely normal. You're not alone in this. Tell me more about what's troubling you? 🙏",
                f"It sounds like you're going through {dominant_emotion} feelings right now. No shame in that, re. What would help you feel a bit better? ✨"
            ]
            base_response = random.choice(indian_fallback_responses)
            response_type = 'indian_enhanced_fallback'
            confidence = 0.7
        
        # Personalize the response
        personalized_response = self.generate_personalized_response(base_response, emotion_scores, stress_level)
        
        # Enhance with OpenAI for more natural responses (fallback mode)
        final_response = self.enhance_response_with_openai(personalized_response, user_input, emotion_scores)
        
        # Update user profile
        self.update_user_profile(emotion_scores, stress_level)
        
        # Add to conversation memory
        self.conversation_memory.append({
            'timestamp': datetime.now().isoformat(),
            'user_input': user_input,
            'response': final_response,
            'emotions': emotion_scores,
            'stress_level': stress_level,
            'response_type': response_type
        })
        
        # Prepare response data
        response_data = {
            'response': final_response,
            'emotion_scores': emotion_scores,
            'stress_level': stress_level,
            'response_type': response_type,
            'confidence': confidence,
            'user_profile': self.user_profile.copy()
        }
        
        # Log emotion data to dashboard analytics
        self.log_emotion_to_dashboard(user_input, emotion_scores, response_data)
        
        return response_data

# Flask API setup
app = Flask(__name__)
CORS(app)
chatbot = IntegratedAPEXChatbot()

@app.route('/chat', methods=['POST'])
def chat_endpoint():
    """API endpoint for chatbot interactions"""
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
        
        response_data = chatbot.generate_response(user_message)
        
        return jsonify({
            'success': True,
            'data': response_data,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logging.error(f"Error in chat endpoint: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.route('/profile', methods=['GET'])
def profile_endpoint():
    """Get user profile information"""
    try:
        return jsonify({
            'success': True,
            'profile': chatbot.user_profile,
            'conversation_count': len(chatbot.conversation_memory)
        })
    except Exception as e:
        logging.error(f"Error in profile endpoint: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.route('/history', methods=['GET'])
def history_endpoint():
    """Get conversation history"""
    try:
        limit = request.args.get('limit', 10, type=int)
        history = chatbot.conversation_memory[-limit:] if limit > 0 else chatbot.conversation_memory
        
        return jsonify({
            'success': True,
            'history': history,
            'total_conversations': len(chatbot.conversation_memory)
        })
    except Exception as e:
        logging.error(f"Error in history endpoint: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500

@app.route('/', methods=['GET'])
def home_endpoint():
    """Home page with API information"""
    return '''
    <html>
    <head>
        <title>APEX Mental Health Chatbot API</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #333; border-bottom: 3px solid #007bff; padding-bottom: 10px; }
            h2 { color: #007bff; margin-top: 30px; }
            .endpoint { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; border-left: 4px solid #007bff; }
            .method { background: #007bff; color: white; padding: 3px 8px; border-radius: 3px; font-size: 12px; }
            .button { display: inline-block; background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 10px 5px 0 0; }
            .status { background: #d4edda; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🤖 APEX Mental Health Chatbot API</h1>
            
            <div class="status">
                <strong>✅ System Status: Online</strong><br>
                Integrated Rule-based + Retrieval-based + Emotion Detection + Stress Assessment
            </div>
            
            <h2>🚀 Quick Start</h2>
            <a href="apex_chatbot_interface.html" class="button">Open Web Interface</a>
            <a href="/health" class="button">Check Health Status</a>
            
            <h2>📡 API Endpoints</h2>
            
            <div class="endpoint">
                <span class="method">POST</span> <strong>/chat</strong><br>
                Send messages to the APEX chatbot<br>
                <code>{"message": "I feel anxious and overwhelmed"}</code>
            </div>
            
            <div class="endpoint">
                <span class="method">GET</span> <strong>/profile</strong><br>
                Get user emotional profile and conversation statistics
            </div>
            
            <div class="endpoint">
                <span class="method">GET</span> <strong>/history</strong><br>
                Get conversation history (optional ?limit=N parameter)
            </div>
            
            <div class="endpoint">
                <span class="method">GET</span> <strong>/health</strong><br>
                System health check and model status
            </div>
            
            <h2>🧠 Features</h2>
            <ul>
                <li><strong>Rule-based Model:</strong> TF-IDF with 98 mental health FAQs</li>
                <li><strong>Retrieval-based Model:</strong> Intent classification with pattern matching</li>
                <li><strong>Emotion Detection:</strong> Real-time emotional state analysis</li>
                <li><strong>Stress Assessment:</strong> Progressive stress level monitoring</li>
                <li><strong>Crisis Intervention:</strong> Immediate detection and response</li>
                <li><strong>User Profiling:</strong> Conversation history and pattern tracking</li>
            </ul>
            
            <h2>🛡️ Safety Features</h2>
            <ul>
                <li>Crisis keyword detection with immediate intervention</li>
                <li>Progressive stress monitoring with professional help recommendations</li>
                <li>Emotional state tracking for personalized responses</li>
                <li>Fallback responses for unknown queries</li>
            </ul>
            
            <p><em>For detailed documentation, see INTEGRATED_APEX_GUIDE.md</em></p>
        </div>
    </body>
    </html>
    '''

@app.route('/interface')
@app.route('/chat-interface')
def chat_interface():
    """Serve the chat interface HTML file"""
    try:
        return send_file('apex_chatbot_interface.html')
    except Exception as e:
        return f"Error loading chat interface: {e}", 500

@app.route('/health', methods=['GET'])
def health_endpoint():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'models_loaded': {
            'rule_based': chatbot.tfidf_matrix is not None,
            'retrieval_based': bool(chatbot.intent_patterns),
            'emotion_detection': True
        }
    })

if __name__ == '__main__':
    print("🤖 Starting Integrated APEX Mental Health Chatbot...")
    print("📊 Combining Rule-based + Retrieval-based + Emotion Detection")
    print("🔗 API available at http://localhost:8002")
    print("💚 Ready to provide mental health support!")
    
    app.run(
        host='0.0.0.0',
        port=8002,
        debug=False
    )