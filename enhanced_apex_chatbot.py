#!/usr/bin/env python3
"""
Integrated APEX Mental Health Chatbot
Combines multiple approaches: Rule-based + Retrieval-based + Emotion Detection + Stress Assessment
Using models from the external GitHub repository with enhanced features
"""

import re
import json
import random
import numpy as np
import pandas as pd
import logging
from datetime import datetime
from typing import Dict, List, Tuple, Optional
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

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
        self.load_excel_data()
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
        """Load chatbot configuration"""
        self.config = {
            'emotion_keywords': {
                'joy': ['happy', 'joyful', 'excited', 'elated', 'cheerful', 'optimistic', 'pleased', 'delighted'],
                'sadness': ['sad', 'depressed', 'lonely', 'hopeless', 'dejected', 'miserable', 'sorrowful', 'down'],
                'anger': ['angry', 'furious', 'irritated', 'frustrated', 'annoyed', 'rage', 'mad', 'livid'],
                'fear': ['afraid', 'scared', 'anxious', 'worried', 'nervous', 'terrified', 'panic', 'frightened'],
                'surprise': ['surprised', 'shocked', 'amazed', 'astonished', 'stunned', 'startled'],
                'disgust': ['disgusted', 'revolted', 'sick', 'nauseated', 'repulsed']
            },
            'stress_indicators': {
                'high': ['overwhelmed', 'burnout', 'exhausted', 'breaking down', 'can\'t cope', 'too much'],
                'medium': ['stressed', 'pressure', 'tension', 'worried', 'anxious', 'concerned'],
                'low': ['calm', 'relaxed', 'peaceful', 'content', 'at ease']
            },
            'crisis_keywords': ['suicide', 'kill myself', 'end it all', 'don\'t want to live', 'hurt myself'],
            'positive_affirmations': [
                "You're not alone in this journey.",
                "Every step forward, no matter how small, is progress.",
                "Your feelings are valid and it's okay to seek help.",
                "You have the strength to overcome this challenge.",
                "Taking care of your mental health is a sign of strength."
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

    def load_excel_data(self):
        """Load additional data from Excel file"""
        try:
            excel_csv_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\excel_mental_health_data.csv"
            excel_json_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\excel_mental_health_data.json"
            
            # Load Excel CSV data
            if excel_csv_path and os.path.exists(excel_csv_path):
                excel_df = pd.read_csv(excel_csv_path)
                # Append to existing mental health data
                self.mental_health_df = pd.concat([self.mental_health_df, excel_df], ignore_index=True)
                logging.info(f"Loaded {len(excel_df)} additional entries from Excel CSV")
            
            # Load Excel JSON data  
            if excel_json_path and os.path.exists(excel_json_path):
                with open(excel_json_path, 'r', encoding='utf-8') as f:
                    excel_intents = json.load(f)
                # Append to existing intents
                self.intents_data['intents'].extend(excel_intents.get('intents', []))
                logging.info(f"Loaded {len(excel_intents.get('intents', []))} additional intents from Excel JSON")
                
        except Exception as e:
            logging.error(f"Error loading Excel data: {e}")
    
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
        """Generate appropriate crisis response"""
        return """I'm very concerned about you. Please reach out for immediate help:
        
🆘 National Suicide Prevention Lifeline: 988
🆘 Crisis Text Line: Text HOME to 741741
🆘 Emergency: Call 911
        
You are not alone, and there are people who want to help you. Please contact one of these resources right away."""
    
    def generate_personalized_response(self, base_response: str, emotion_scores: Dict[str, float], stress_level: str) -> str:
        """Generate personalized response based on emotional state and stress level"""
        
        # Add emotional acknowledgment
        dominant_emotion = max(emotion_scores.keys(), key=emotion_scores.get) if emotion_scores else 'neutral'
        
        if emotion_scores.get(dominant_emotion, 0) > 0.3:
            if dominant_emotion == 'sadness':
                emotional_prefix = "I can sense you're going through a difficult time. "
            elif dominant_emotion == 'anger':
                emotional_prefix = "I understand you're feeling frustrated. "
            elif dominant_emotion == 'fear':
                emotional_prefix = "I can see you're feeling anxious or worried. "
            elif dominant_emotion == 'joy':
                emotional_prefix = "I'm glad to hear you're in good spirits. "
            else:
                emotional_prefix = ""
        else:
            emotional_prefix = ""
        
        # Add stress-level appropriate advice
        if stress_level == 'high':
            stress_advice = "\n\nGiven your current stress level, I recommend taking some time for self-care and considering speaking with a mental health professional."
        elif stress_level == 'medium':
            stress_advice = "\n\nIt might help to practice some relaxation techniques or talk to someone you trust."
        else:
            stress_advice = ""
        
        # Add positive affirmation
        affirmation = f"\n\n💙 {random.choice(self.config['positive_affirmations'])}"
        
        return f"{emotional_prefix}{base_response}{stress_advice}{affirmation}"
    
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
        Main response generation method combining all approaches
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
        
        # Try different response approaches in order of preference
        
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
            # Fallback response
            base_response = "I understand you're reaching out for support. While I may not have a specific answer to your question, I want you to know that your mental health matters. Consider speaking with a mental health professional who can provide personalized guidance."
            response_type = 'fallback'
            confidence = 0.3
        
        # Personalize the response
        final_response = self.generate_personalized_response(base_response, emotion_scores, stress_level)
        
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
        
        return {
            'response': final_response,
            'emotion_scores': emotion_scores,
            'stress_level': stress_level,
            'response_type': response_type,
            'confidence': confidence,
            'user_profile': self.user_profile.copy()
        }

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