"""
APEX AI Chat Service with Advanced Transformer + LLM + LangChain Pipeline
Emotion-sensitive, context-aware conversational AI with mental health support
"""

import os
import logging
from typing import List, Dict, Optional, Tuple
from datetime import datetime
from fastapi import HTTPException

# LangChain imports
from langchain_openai import ChatOpenAI
from langchain.chains import ConversationChain, LLMChain
from langchain.memory import ConversationBufferMemory, ConversationBufferWindowMemory
from langchain.prompts import PromptTemplate
from langchain.schema import HumanMessage, AIMessage, SystemMessage
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter

# Transformers for emotion detection and empathetic responses
try:
    from transformers import pipeline
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False
    logging.warning("Transformers not available. Install with: pip install transformers torch")

# Initialize emotion detection and empathetic models
if TRANSFORMERS_AVAILABLE:
    try:
        emotion_detector = pipeline(
            "text-classification", 
            model="bhadresh-savani/distilbert-base-uncased-emotion",
            return_all_scores=False
        )
        print("✅ Emotion detection model loaded successfully")
    except Exception as e:
        emotion_detector = None
        print(f"⚠️ Could not load emotion detection model: {e}")
    
    try:
        empathetic_model = pipeline(
            "text-generation", 
            model="microsoft/DialoGPT-medium",
            max_length=150,
            do_sample=True,
            temperature=0.8,
            pad_token_id=50256
        )
        print("✅ Empathetic response model loaded successfully")
    except Exception as e:
        empathetic_model = None
        print(f"⚠️ Could not load empathetic model: {e}")
else:
    emotion_detector = None
    empathetic_model = None

# Mental health resources knowledge base
MENTAL_HEALTH_RESOURCES = """
# Mental Health Support Resources

## Crisis Support
- National Suicide Prevention Lifeline: 988 or 1-800-273-8255
- Crisis Text Line: Text HOME to 741741
- International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/

## Academic Stress Management
- Break down large tasks into smaller, manageable chunks
- Use the Pomodoro Technique (25 min work, 5 min break)
- Create a study schedule and stick to it
- Practice time management and prioritization
- Don't hesitate to ask professors for help or extensions

## Anxiety Coping Strategies
- Deep breathing exercises (4-7-8 breathing)
- Progressive muscle relaxation
- Grounding techniques (5-4-3-2-1 method)
- Mindfulness meditation
- Regular physical exercise
- Limit caffeine and alcohol
- Maintain a regular sleep schedule

## Depression Support
- Maintain daily routines even when difficult
- Get sunlight exposure daily
- Stay connected with friends and family
- Set small, achievable goals
- Practice self-compassion
- Consider therapy or counseling
- Engage in activities you used to enjoy

## Self-Care Practices
- Get 7-9 hours of sleep per night
- Eat balanced, nutritious meals
- Exercise regularly (even 10 minutes helps)
- Practice gratitude journaling
- Engage in hobbies and creative activities
- Set healthy boundaries
- Take breaks from social media

## When to Seek Professional Help
- Persistent feelings of sadness or hopelessness
- Thoughts of self-harm or suicide
- Difficulty functioning in daily life
- Substance abuse
- Severe anxiety or panic attacks
- Trauma or PTSD symptoms

## Campus Resources (General)
- University Counseling Center
- Student Health Services
- Academic Advisors
- Peer Support Groups
- Disability Services
- Wellness Programs
"""

class EnhancedAIChatService:
    def __init__(self):
        """Initialize the enhanced AI chat service with advanced Transformer + LLM pipeline"""
        self.api_key = os.getenv("OPENAI_API_KEY")
        
        if not self.api_key:
            print("⚠️ WARNING: OPENAI_API_KEY not found. Using fallback emotion-based responses.")
            self.use_openai = False
        else:
            self.use_openai = True
            self._initialize_langchain()
        
        # Setup advanced chains for different intents
        self._setup_advanced_chains()
        
        # Store conversation histories (in production, use Redis or database)
        self.conversation_memories = {}
        
        print("🚀 Enhanced APEX AI Chat Service initialized with Transformer + LLM + LangChain pipeline")
        
    def _initialize_langchain(self):
        """Initialize LangChain components"""
        try:
            # Initialize OpenAI Chat Model
            self.llm = ChatOpenAI(
                model="gpt-3.5-turbo",
                temperature=0.7,
                max_tokens=500,
                openai_api_key=self.api_key
            )
            
            # Create mental health support prompt template
            self.prompt_template = PromptTemplate(
                input_variables=["history", "input"],
                template="""You are APEX AI, a compassionate and empathetic mental health support chatbot designed for college students. Your role is to provide emotional support, active listening, and helpful resources.

Guidelines:
- Be warm, empathetic, and non-judgmental
- Use supportive and encouraging language
- Validate the user's feelings
- Provide practical coping strategies when appropriate
- Suggest professional help for serious concerns
- Never diagnose mental health conditions
- If user mentions self-harm or suicide, immediately provide crisis resources
- Keep responses concise (2-4 sentences typically)
- Ask follow-up questions to understand better
- Recommend using the app's counselor booking feature for professional help

Conversation History:
{history}

Student: {input}
APEX AI:"""
            )
            
            # Initialize vector store for resource retrieval
            self._setup_resource_vectorstore()
            
            print("✅ LangChain initialized successfully")
            
        except Exception as e:
            print(f"❌ Error initializing LangChain: {str(e)}")
            self.use_openai = False
    
    def _setup_resource_vectorstore(self):
        """Set up vector store for mental health resources"""
        try:
            # Split resources into chunks
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=500,
                chunk_overlap=50
            )
            texts = text_splitter.split_text(MENTAL_HEALTH_RESOURCES)
            
            # Create embeddings and vector store
            embeddings = OpenAIEmbeddings(openai_api_key=self.api_key)
            self.vectorstore = Chroma.from_texts(
                texts=texts,
                embedding=embeddings,
                collection_name="mental_health_resources"
            )
            
            print("✅ Resource vector store created")
            
        except Exception as e:
            print(f"⚠️ Could not create vector store: {str(e)}")
            
    def _setup_advanced_chains(self):
        """Setup advanced LangChain chains for different intents"""
        # Memory for conversation context
        memory = ConversationBufferMemory(memory_key="chat_history")
        
        # Empathetic prompt for emotional/counseling queries
        empathetic_prompt = PromptTemplate(
            input_variables=["emotion", "user_input", "chat_history"],
            template="""You are APEX AI, a deeply empathetic counselor for college students. The user is feeling {emotion}.

Your response should be:
- Warm and understanding 
- Validating of their emotions
- Offer specific APEX platform tools (CalmSpace, Vault Mode, Focus on Interests, Yoga/Exercise)
- Provide actionable support
- Include crisis resources if needed

Conversation History: {chat_history}

Student (feeling {emotion}): {user_input}

APEX AI (empathetic counselor):"""
        )
        
        # Informational prompt for factual/academic queries
        informational_prompt = PromptTemplate(
            input_variables=["user_input", "chat_history"],
            template="""You are APEX AI, an informative and helpful assistant for students. Provide clear, accurate, and helpful information.

Focus on:
- Clear explanations
- Practical advice
- Educational content
- Study tips and resources
- Campus life guidance

Conversation History: {chat_history}

Student: {user_input}

APEX AI (informative assistant):"""
        )
        
        # Casual/social prompt for general conversation
        casual_prompt = PromptTemplate(
            input_variables=["user_input", "chat_history"],
            template="""You are APEX AI, a friendly and supportive companion for college students. Keep the conversation engaging and supportive.

Your tone should be:
- Friendly and approachable
- Encouraging and positive
- Relatable to student experiences
- Brief but engaging

Conversation History: {chat_history}

Student: {user_input}

APEX AI (friendly companion):"""
        )
        
        if self.use_openai:
            # Create chains for different intents
            self.empathy_chain = LLMChain(
                llm=self.llm, 
                prompt=empathetic_prompt, 
                memory=memory,
                verbose=True
            )
            
            self.info_chain = LLMChain(
                llm=self.llm, 
                prompt=informational_prompt, 
                memory=memory,
                verbose=True
            )
            
            self.casual_chain = LLMChain(
                llm=self.llm, 
                prompt=casual_prompt, 
                memory=memory,
                verbose=True
            )
            
        print("✅ Advanced LangChain chains initialized")
    
    def detect_emotion(self, text: str) -> Tuple[str, float]:
        """Detect emotion from user input using DistilBERT"""
        if not emotion_detector:
            return "neutral", 0.5
            
        try:
            result = emotion_detector(text)
            emotion = result[0]["label"] if isinstance(result, list) else result["label"]
            confidence = result[0]["score"] if isinstance(result, list) else result["score"]
            
            # Map emotions to more specific categories
            emotion_mapping = {
                "LABEL_0": "sadness",
                "LABEL_1": "joy", 
                "LABEL_2": "love",
                "LABEL_3": "anger",
                "LABEL_4": "fear",
                "LABEL_5": "surprise",
                "sadness": "sadness",
                "joy": "joy",
                "love": "love", 
                "anger": "anger",
                "fear": "anxiety",
                "surprise": "surprise"
            }
            
            mapped_emotion = emotion_mapping.get(emotion.lower(), emotion)
            return mapped_emotion, confidence
            
        except Exception as e:
            print(f"⚠️ Emotion detection error: {e}")
            return "neutral", 0.5
    
    def classify_intent(self, user_input: str) -> str:
        """Classify user intent based on keywords and patterns"""
        text = user_input.lower()
        
        # Emotional keywords - indicating need for empathetic response
        emotional_keywords = [
            "sad", "anxious", "depressed", "lonely", "stress", "worried", 
            "happy", "angry", "frustrated", "scared", "overwhelmed",
            "crying", "hopeless", "suicide", "self-harm", "panic",
            "feel", "feeling", "emotion", "mood", "mental health"
        ]
        
        # Informational keywords - indicating need for factual response
        informational_keywords = [
            "how", "what", "why", "when", "where", "explain", "define",
            "study", "learn", "research", "assignment", "exam", "test",
            "grade", "professor", "class", "course", "major", "career",
            "help me understand", "tell me about", "information"
        ]
        
        # Crisis keywords - requiring immediate empathetic intervention
        crisis_keywords = [
            "suicide", "kill myself", "end it", "can't go on", "self-harm",
            "hurt myself", "want to die", "no point", "give up"
        ]
        
        # Check for crisis first
        if any(word in text for word in crisis_keywords):
            return "crisis"
        
        # Check for emotional intent
        if any(word in text for word in emotional_keywords):
            return "emotional"
        
        # Check for informational intent
        if any(word in text for word in informational_keywords):
            return "informational"
        
        # Default to casual conversation
        return "casual"
    
    def generate_advanced_response(self, user_input: str, user_id: str = "default") -> Dict:
        """
        Advanced response generation with emotion detection, intent classification, and dynamic routing
        """
        try:
            # Step 1: Detect emotion
            emotion, emotion_confidence = self.detect_emotion(user_input)
            
            # Step 2: Classify intent 
            intent = self.classify_intent(user_input)
            
            # Step 3: Get conversation memory
            chat_history = ""
            if user_id in self.conversation_memories:
                memory = self.conversation_memories[user_id]
                if hasattr(memory, 'chat_memory') and memory.chat_memory.messages:
                    history_messages = memory.chat_memory.messages[-6:]  # Last 3 exchanges
                    chat_history = "\n".join([
                        f"Student: {msg.content}" if msg.type == "human" 
                        else f"APEX: {msg.content}" 
                        for msg in history_messages
                    ])
            
            # Step 4: Route response based on intent and emotion
            response_text = ""
            response_source = ""
            
            if intent == "crisis":
                # Crisis intervention takes precedence
                response_text = self._get_crisis_response()
                response_source = "crisis_intervention"
                
            elif intent == "emotional" and self.use_openai:
                # Use empathetic chain for emotional queries
                try:
                    response_text = self.empathy_chain.run(
                        emotion=emotion,
                        user_input=user_input,
                        chat_history=chat_history
                    )
                    response_source = "empathy_llm"
                except Exception as e:
                    response_text = self._get_empathetic_fallback(emotion, user_input)
                    response_source = "empathy_fallback"
                    
            elif intent == "informational" and self.use_openai:
                # Use informational chain for factual queries
                try:
                    response_text = self.info_chain.run(
                        user_input=user_input,
                        chat_history=chat_history
                    )
                    response_source = "info_llm"
                except Exception as e:
                    response_text = self._get_informational_fallback(user_input)
                    response_source = "info_fallback"
                    
            elif intent == "casual" and self.use_openai:
                # Use casual chain for general conversation
                try:
                    response_text = self.casual_chain.run(
                        user_input=user_input,
                        chat_history=chat_history
                    )
                    response_source = "casual_llm"
                except Exception as e:
                    response_text = self._get_casual_fallback(user_input)
                    response_source = "casual_fallback"
                    
            else:
                # Fallback to empathetic transformer or rule-based
                if empathetic_model and intent == "emotional":
                    try:
                        result = empathetic_model(
                            user_input, 
                            max_length=150, 
                            do_sample=True,
                            temperature=0.8
                        )
                        response_text = result[0]["generated_text"]
                        response_source = "empathy_transformer"
                    except Exception as e:
                        response_text = self._get_empathetic_fallback(emotion, user_input)
                        response_source = "empathy_fallback"
                else:
                    response_text = self._get_general_fallback(user_input, emotion, intent)
                    response_source = "general_fallback"
            
            # Step 5: Update conversation memory
            if user_id not in self.conversation_memories:
                self.conversation_memories[user_id] = ConversationBufferMemory(memory_key="chat_history")
            
            memory = self.conversation_memories[user_id]
            memory.chat_memory.add_user_message(user_input)
            memory.chat_memory.add_ai_message(response_text)
            
            # Step 6: Add emotion indicator for frontend
            emotion_indicator = self._get_emotion_indicator(emotion, emotion_confidence)
            
            return {
                "response": response_text,
                "emotion_detected": emotion,
                "emotion_confidence": round(emotion_confidence, 2),
                "emotion_indicator": emotion_indicator,
                "intent_classified": intent,
                "response_source": response_source,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"❌ Error in advanced response generation: {str(e)}")
            return {
                "response": "I'm here to support you. Could you tell me a bit more about what's on your mind?",
                "emotion_detected": "neutral",
                "emotion_confidence": 0.5,
                "emotion_indicator": "🤝",
                "intent_classified": "casual",
                "response_source": "error_fallback",
                "timestamp": datetime.now().isoformat()
            }
    
    def _get_emotion_indicator(self, emotion: str, confidence: float) -> str:
        """Get emoji indicator for detected emotion"""
        indicators = {
            "joy": "😊",
            "love": "💕", 
            "sadness": "🫂",
            "anger": "🌱",
            "anxiety": "🧘",
            "fear": "🤗",
            "surprise": "✨",
            "neutral": "🤝"
        }
        return indicators.get(emotion.lower(), "🤝")
    
    def _get_empathetic_fallback(self, emotion: str, user_input: str) -> str:
        """Fallback empathetic response when LLM is unavailable"""
        emotion_responses = {
            "sadness": "I hear that you're going through a difficult time. It's okay to feel sad - your emotions are valid. Have you considered trying our CalmSpace for some gentle breathing exercises?",
            "anxiety": "I understand that anxiety can feel overwhelming. You're not alone in feeling this way. Our CalmSpace has anxiety-relief tools that might help you feel more grounded right now.",
            "anger": "It sounds like you're feeling frustrated or upset. Those feelings are completely understandable. Sometimes our Vault Mode can help you process these emotions privately.",
            "joy": "I'm glad to hear some positive energy from you! It's wonderful when we can find moments of happiness. How can I support you in maintaining this positive mindset?",
            "fear": "I can sense some worry or fear in what you're sharing. That's completely normal. Our platform has tools in CalmSpace that can help you feel more secure and grounded."
        }
        return emotion_responses.get(emotion, "I'm here to listen and support you. What would be most helpful for you right now?")
    
    def _get_informational_fallback(self, user_input: str) -> str:
        """Fallback informational response"""
        return "That's a great question! While I'd love to provide detailed information, I'd recommend checking with your academic advisor or using reliable educational resources. Is there anything specific about student life or mental wellness I can help with?"
    
    def _get_casual_fallback(self, user_input: str) -> str:
        """Fallback casual response"""
        return "Thanks for sharing that with me! I'm here to chat and support you. Is there anything particular you'd like to talk about or explore together?"
    
    def _get_general_fallback(self, user_input: str, emotion: str, intent: str) -> str:
        """General fallback when all else fails"""
        return f"I'm here for you and want to help. I can sense you might be feeling {emotion}. Would you like to explore some of our APEX tools like CalmSpace or Vault Mode, or would you prefer to talk about what's on your mind?"
    
    def _get_memory(self, user_id: str) -> ConversationBufferWindowMemory:
        """Get or create conversation memory for user"""
        if user_id not in self.conversation_memories:
            self.conversation_memories[user_id] = ConversationBufferWindowMemory(
                k=5,  # Remember last 5 exchanges
                return_messages=True
            )
        return self.conversation_memories[user_id]
    
    def _retrieve_relevant_resources(self, query: str, k: int = 2) -> str:
        """Retrieve relevant resources from vector store"""
        if not self.vectorstore:
            return ""
        
        try:
            docs = self.vectorstore.similarity_search(query, k=k)
            return "\n\n".join([doc.page_content for doc in docs])
        except Exception as e:
            print(f"Error retrieving resources: {str(e)}")
            return ""
    
    def _detect_crisis(self, message: str) -> bool:
        """Detect if message contains crisis indicators"""
        crisis_keywords = [
            "suicide", "kill myself", "end my life", "want to die",
            "self harm", "hurt myself", "cutting", "overdose",
            "no reason to live", "better off dead"
        ]
        
        message_lower = message.lower()
        return any(keyword in message_lower for keyword in crisis_keywords)
    
    def _get_crisis_response(self) -> str:
        """Get immediate crisis response"""
        return """I'm really concerned about what you're sharing. Your life matters, and there are people who want to help you right now.

**Please reach out immediately:**
🆘 National Suicide Prevention Lifeline: 988 or 1-800-273-8255 (24/7)
💬 Crisis Text Line: Text HOME to 741741

You can also:
- Contact campus security or call 911 if you're in immediate danger
- Visit the nearest emergency room
- Reach out to a trusted friend or family member

Would you like me to help you find a counselor through our platform? You're not alone in this."""
    
    async def generate_response(
        self,
        message: str,
        user_id: str,
        emotion: Optional[str] = None,
        context: Optional[Dict] = None
    ) -> Dict:
        """Generate AI response using LangChain"""
        
        # Check for crisis indicators first
        if self._detect_crisis(message):
            return {
                "response": self._get_crisis_response(),
                "emotion_detected": "crisis",
                "crisis_detected": True,
                "suggested_resources": ["crisis_hotline", "emergency_services"],
                "timestamp": datetime.now().isoformat()
            }
        
        # Use OpenAI if available
        if self.use_openai:
            return await self._generate_openai_response(message, user_id, emotion, context)
        else:
            # Fallback to emotion-based responses
            return self._generate_fallback_response(message, emotion)
    
    async def _generate_openai_response(
        self,
        message: str,
        user_id: str,
        emotion: Optional[str],
        context: Optional[Dict]
    ) -> Dict:
        """Generate response using OpenAI LangChain"""
        try:
            # Get conversation memory
            memory = self._get_memory(user_id)
            
            # Retrieve relevant resources
            relevant_resources = self._retrieve_relevant_resources(message)
            
            # Build context-aware prompt
            enhanced_input = message
            if emotion:
                enhanced_input = f"[Detected emotion: {emotion}] {message}"
            
            if relevant_resources:
                enhanced_input += f"\n\nRelevant resources:\n{relevant_resources}"
            
            # Create conversation chain
            conversation = ConversationChain(
                llm=self.llm,
                memory=memory,
                prompt=self.prompt_template,
                verbose=False
            )
            
            # Generate response
            response = conversation.predict(input=enhanced_input)
            
            # Analyze response for suggestions
            suggested_actions = self._analyze_suggested_actions(message, response)
            
            return {
                "response": response.strip(),
                "emotion_detected": emotion,
                "crisis_detected": False,
                "suggested_resources": suggested_actions,
                "conversation_id": user_id,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error generating OpenAI response: {str(e)}")
            return self._generate_fallback_response(message, emotion)
    
    def _analyze_suggested_actions(self, message: str, response: str) -> List[str]:
        """Analyze and suggest relevant actions"""
        suggestions = []
        
        message_lower = message.lower()
        
        # Check for counselor booking suggestion
        if any(word in message_lower for word in ["therapist", "counselor", "professional help", "talk to someone"]):
            suggestions.append("book_counselor")
        
        # Check for forum suggestion
        if any(word in message_lower for word in ["alone", "lonely", "no one understands", "isolated"]):
            suggestions.append("join_forum")
        
        # Check for journal suggestion
        if any(word in message_lower for word in ["overwhelmed", "processing", "thoughts", "feelings"]):
            suggestions.append("journal_entry")
        
        # Check for breathing exercise
        if any(word in message_lower for word in ["anxious", "panic", "nervous", "stressed"]):
            suggestions.append("breathing_exercise")
        
        return suggestions
    
    def _generate_fallback_response(self, message: str, emotion: Optional[str]) -> Dict:
        """Generate fallback response based on emotion (when OpenAI is not available)"""
        
        emotion_responses = {
            "anxiety": [
                "I understand that anxiety can feel overwhelming. Let's take this one step at a time. Have you tried any breathing exercises? The 4-7-8 technique can be very helpful.",
                "It sounds like you're dealing with a lot of anxiety right now. Remember, these feelings are temporary. What's one small thing you can do right now to feel more grounded?",
            ],
            "stress": [
                "Academic stress is so common, and it's okay to feel this way. Breaking tasks into smaller pieces can really help. What's the most pressing thing on your mind?",
                "I hear that you're feeling stressed. Have you considered talking to a counselor about stress management strategies? We can help you book an appointment.",
            ],
            "sadness": [
                "I'm sorry you're feeling this way. Your feelings are valid. Sometimes just talking about it helps. Would you like to share more about what's bothering you?",
                "It takes courage to acknowledge when we're struggling. Remember that support is available - both through our counselors and our peer community forum.",
            ],
            "loneliness": [
                "Feeling lonely can be really hard, especially at university. You're not alone in feeling this way. Have you checked out our peer support forum? Many students share similar experiences.",
                "I understand feeling disconnected. Building connections takes time. Our community forum is a safe space to share and connect with others who understand.",
            ],
            "default": [
                "Thank you for sharing that with me. I'm here to listen and support you. Would you like to tell me more about what's on your mind?",
                "I hear you. It's important to express how you're feeling. How are you taking care of yourself right now?",
            ]
        }
        
        # Get appropriate response
        responses = emotion_responses.get(emotion.lower() if emotion else "default", emotion_responses["default"])
        
        import random
        response = random.choice(responses)
        
        return {
            "response": response,
            "emotion_detected": emotion,
            "crisis_detected": False,
            "suggested_resources": self._analyze_suggested_actions(message, response),
            "timestamp": datetime.now().isoformat(),
            "note": "Using fallback responses. Set OPENAI_API_KEY for enhanced AI capabilities."
        }
    
    def clear_conversation(self, user_id: str):
        """Clear conversation history for user"""
        if user_id in self.conversation_memories:
            del self.conversation_memories[user_id]
            return True
        return False
    
    def get_conversation_history(self, user_id: str) -> List[Dict]:
        """Get conversation history for user"""
        memory = self._get_memory(user_id)
        
        if not memory.chat_memory.messages:
            return []
        
        history = []
        for msg in memory.chat_memory.messages:
            if isinstance(msg, HumanMessage):
                history.append({"role": "user", "content": msg.content})
            elif isinstance(msg, AIMessage):
                history.append({"role": "assistant", "content": msg.content})
        
        return history

# Global service instance
enhanced_chat_service = EnhancedAIChatService()
