"""
APEX AI Microservice - Enhanced with LangChain
Emotion Detection + Conversational AI with context and memory
Now with Real Mental Health Dataset Integration!
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import logging
from typing import List, Dict, Optional
from dotenv import load_dotenv
import os

# Load environment variables first
load_dotenv()

# Import mental health knowledge base
try:
    from app.services.mental_health_kb import mental_health_kb
    MENTAL_HEALTH_KB_AVAILABLE = True
    print("✅ Mental Health Knowledge Base loaded with OSMI dataset insights")
except ImportError as e:
    MENTAL_HEALTH_KB_AVAILABLE = False
    print(f"⚠️ Mental Health KB not available: {e}")

# Import MentalChat conversation service
try:
    from app.services.mental_chat_service import mental_chat_service
    MENTAL_CHAT_AVAILABLE = True
    stats = mental_chat_service.get_conversation_stats()
    print(f"✅ MentalChat16K Service loaded with {stats['total_conversations']} conversations")
except ImportError as e:
    MENTAL_CHAT_AVAILABLE = False
    print(f"⚠️ MentalChat service not available: {e}")

# Import enhanced AI service
LANGCHAIN_AVAILABLE = False
try:
    # Only import if not disabled
    if os.getenv("DISABLE_MODEL_DOWNLOAD", "false").lower() != "true":
        from app.services.langchain_service import enhanced_chat_service
        LANGCHAIN_AVAILABLE = True
    else:
        print("LangChain service disabled due to DISABLE_MODEL_DOWNLOAD setting")
        enhanced_chat_service = None
except ImportError as e:
    LANGCHAIN_AVAILABLE = False
    print(f"WARNING: LangChain service not available: {e}")
    enhanced_chat_service = None

# Global variables for lazy loading
emotion_classifier = None
TRANSFORMERS_AVAILABLE = False

# Import recommendation engine
try:
    from recommendation import get_recommendation_engine
    RECOMMENDATIONS_AVAILABLE = True
except ImportError:
    RECOMMENDATIONS_AVAILABLE = False
    print("WARNING: Recommendation engine not available. Install sentence-transformers")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="APEX AI Service - Enhanced",
    description="Emotion Detection + Conversational AI with LangChain",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variable to store the model
emotion_classifier = None

# Request and Response Models
class EmotionRequest(BaseModel):
    message: str

class EmotionResponse(BaseModel):
    emotion: str
    confidence: float
    all_emotions: List[Dict[str, float]]  # Changed to support both emotion name and confidence

class ChatRequest(BaseModel):
    message: str
    user_id: str
    emotion: Optional[str] = None
    context: Optional[Dict] = None

class ChatResponse(BaseModel):
    message: str  # Main response message
    emotion: Optional[str] = None  # Detected emotion
    emotion_confidence: Optional[float] = None  # Confidence score
    intent: Optional[str] = None  # Classified intent
    suggested_actions: List[str] = []  # Suggested actions/resources
    timestamp: Optional[str] = None  # Response timestamp
    
    # Legacy fields for backward compatibility
    response: Optional[str] = None
    emotion_detected: Optional[str] = None
    crisis_detected: bool = False
    suggested_resources: List[str] = []
    conversation_id: str = "default"

class ConversationHistoryResponse(BaseModel):
    user_id: str
    history: List[Dict]

class RecommendationRequest(BaseModel):
    user_chat_history: List[str]
    available_resources: List[Dict]
    top_k: int = 5

class EmotionResourceRequest(BaseModel):
    emotion: str
    available_resources: List[Dict]
    top_k: int = 3

# Load model on startup
@app.on_event("startup")
async def load_model():
    """Load the BERT GoEmotions model on application startup"""
    global emotion_classifier, TRANSFORMERS_AVAILABLE
    
    # Check if model download is disabled
    if os.getenv("DISABLE_MODEL_DOWNLOAD", "false").lower() == "true":
        logger.info("Model download disabled by environment variable")
        TRANSFORMERS_AVAILABLE = False
        return
    
    try:
        logger.info("Loading BERT GoEmotions model...")
        # Lazy import of transformers
        from transformers import pipeline
        emotion_classifier = pipeline(
            "text-classification",
            model="bhadresh-savani/bert-base-go-emotion",
            top_k=None  # Return all emotion scores
        )
        TRANSFORMERS_AVAILABLE = True
        logger.info("Model loaded successfully!")
    except Exception as e:
        logger.error(f"Failed to load model: {str(e)}")
        logger.warning("Emotion detection will be disabled")
        TRANSFORMERS_AVAILABLE = False

@app.get("/")
async def root():
    """Health check endpoint"""
    
    # Get conversation stats if available
    conversation_stats = {}
    if MENTAL_CHAT_AVAILABLE:
        conversation_stats = mental_chat_service.get_conversation_stats()
    
    return {
        "status": "online",
        "service": "APEX AI Service - Enhanced with Real Mental Health Data",
        "emotion_model": "bhadresh-savani/bert-base-go-emotion" if TRANSFORMERS_AVAILABLE else "disabled",
        "langchain_enabled": LANGCHAIN_AVAILABLE,
        "transformers_available": TRANSFORMERS_AVAILABLE,
        "mental_health_kb": MENTAL_HEALTH_KB_AVAILABLE,
        "mentalchat16k_service": MENTAL_CHAT_AVAILABLE,
        "conversation_data": conversation_stats,
        "features": [
            "emotion_detection", 
            "conversational_ai", 
            "crisis_detection", 
            "resource_retrieval",
            "natural_conversations",  # New!
            "dataset_insights"        # New!
        ]
    }

@app.post("/emotion/", response_model=EmotionResponse)
async def detect_emotion(request: EmotionRequest):
    """
    Detect emotion from user message
    
    Args:
        request: EmotionRequest containing the message text
        
    Returns:
        EmotionResponse with detected emotion, confidence, and all emotion scores
    """
    try:
        if not request.message or len(request.message.strip()) == 0:
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        # Check if emotion detection is available
        if not TRANSFORMERS_AVAILABLE or emotion_classifier is None:
            # Return a default response when transformers is not available
            return EmotionResponse(
                emotion="neutral",
                confidence=0.5,
                all_emotions=[{"neutral": 0.5}]  # Fixed: emotion name as key, confidence as value
            )
        
        # Run emotion classification
        logger.info(f"Processing message: {request.message[:50]}...")
        results = emotion_classifier(request.message)[0]
        
        # Sort by score and get top emotion
        sorted_emotions = sorted(results, key=lambda x: x['score'], reverse=True)
        top_emotion = sorted_emotions[0]
        
        # Format all emotions - use emotion name as key, confidence as value
        all_emotions = [
            {item['label']: round(item['score'], 4)}
            for item in sorted_emotions[:5]  # Return top 5 emotions
        ]
        
        logger.info(f"Detected emotion: {top_emotion['label']} ({top_emotion['score']:.2f})")
        
        return EmotionResponse(
            emotion=top_emotion['label'],
            confidence=round(top_emotion['score'], 4),
            all_emotions=all_emotions
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    model_status = "loaded" if emotion_classifier is not None else "not loaded"
    return {
        "status": "healthy",
        "emotion_model_status": model_status,
        "langchain_status": "available" if LANGCHAIN_AVAILABLE else "unavailable",
        "openai_configured": bool(os.getenv("OPENAI_API_KEY"))
    }

@app.post("/chat/", response_model=ChatResponse)
async def chat_with_ai(request: ChatRequest):
    """
    Advanced conversational AI endpoint with Transformer + LLM + LangChain pipeline
    Features emotion detection, intent classification, and dynamic response routing
    
    Args:
        request: ChatRequest containing message, user_id, and optional context
        
    Returns:
        ChatResponse with AI response, detected emotion, and suggested actions
    """
    try:
        if not request.message or len(request.message.strip()) == 0:
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        if not request.user_id:
            raise HTTPException(status_code=400, detail="User ID is required")
        
        logger.info(f"Processing advanced chat request from user {request.user_id}")
        
        # Try advanced LangChain service with Transformer pipeline
        if LANGCHAIN_AVAILABLE:
            try:
                logger.info("Using advanced Transformer + LLM + LangChain pipeline")
                response_data = enhanced_chat_service.generate_advanced_response(
                    user_input=request.message,
                    user_id=request.user_id
                )
                
                # Map to ChatResponse format
                return ChatResponse(
                    message=response_data["response"],
                    emotion=response_data["emotion_detected"],
                    emotion_confidence=response_data["emotion_confidence"],
                    intent=response_data["intent_classified"],
                    suggested_actions=[
                        f"Emotion detected: {response_data['emotion_indicator']} {response_data['emotion_detected']} (confidence: {response_data['emotion_confidence']})",
                        f"Response source: {response_data['response_source']}",
                        "Try CalmSpace for breathing exercises",
                        "Use Vault Mode for private journaling",
                        "Explore Focus on Interests for activities"
                    ],
                    timestamp=response_data["timestamp"]
                )
                
            except Exception as e:
                logger.warning(f"Advanced LangChain service failed: {str(e)}")
        
        # Fallback to emotion detection + basic responses
        emotion = request.emotion or "neutral"
        if not request.emotion and TRANSFORMERS_AVAILABLE and emotion_classifier:
            try:
                emotion_results = emotion_classifier(request.message)[0]
                sorted_emotions = sorted(emotion_results, key=lambda x: x['score'], reverse=True)
                emotion = sorted_emotions[0]['label']
                logger.info(f"Detected emotion (fallback): {emotion}")
            except Exception as e:
                logger.warning(f"Could not detect emotion: {str(e)}")
        
        # Use MentalChat16K for fallback conversation responses  
        if MENTAL_CHAT_AVAILABLE:
            logger.info("Using MentalChat16K natural conversation service (fallback)")
            
            # Get natural response from conversation dataset
            chat_response = mental_chat_service.generate_natural_response(request.message, emotion)
            base_response = chat_response["response"]
            
            # Enhance with OpenAI if API key available
            if os.getenv("OPENAI_API_KEY"):
                try:
                    import openai
                    openai.api_key = os.getenv("OPENAI_API_KEY")
                    
                    # Create enhanced prompt using the dataset response as context
                    prompt = f"""You are APEX, a compassionate mental health support AI. A user said: "{request.message}"

I have a base response from mental health conversation data: "{base_response}"

Please enhance this response to be:
- More personalized and empathetic
- Natural and conversational
- Supportive but not overly clinical
- Around 100-150 words

User's detected emotion: {emotion}

Provide a caring, human-like response:"""

                    response = openai.chat.completions.create(
                        model="gpt-3.5-turbo",
                        messages=[{"role": "user", "content": prompt}],
                        max_tokens=180,
                        temperature=0.7
                    )
                    enhanced_response = response.choices[0].message.content
                    logger.info("Enhanced response with OpenAI using MentalChat dataset context")
                    
                    # Get additional context from knowledge base
                    if MENTAL_HEALTH_KB_AVAILABLE:
                        kb_response = mental_health_kb.generate_contextual_response(emotion, request.message)
                        crisis_detected = kb_response["crisis_detected"]
                        resources = kb_response["resources"][:3]
                    else:
                        crisis_detected = False
                        resources = [
                            "National Suicide Prevention Lifeline: 988",
                            "Crisis Text Line: Text HOME to 741741"
                        ]
                    
                    return ChatResponse(
                        response=enhanced_response,
                        emotion_detected=emotion,
                        crisis_detected=crisis_detected,
                        suggested_resources=resources,
                        conversation_id=f"mental_chat_{request.user_id}"
                    )
                    
                except Exception as e:
                    logger.warning(f"OpenAI enhancement failed: {str(e)}")
            
            # Use dataset response as-is if OpenAI not available
            if MENTAL_HEALTH_KB_AVAILABLE:
                kb_response = mental_health_kb.generate_contextual_response(emotion, request.message)
                crisis_detected = kb_response["crisis_detected"]
                resources = kb_response["resources"][:3]
            else:
                crisis_detected = False
                resources = ["National Suicide Prevention Lifeline: 988"]
            
            return ChatResponse(
                response=base_response,
                emotion_detected=emotion,
                crisis_detected=crisis_detected,
                suggested_resources=resources,
                conversation_id=f"dataset_{request.user_id}"
            )
        
        # Fallback to Mental Health Knowledge Base with Dataset Insights
        if MENTAL_HEALTH_KB_AVAILABLE:
            logger.info("Using Mental Health Knowledge Base with OSMI dataset insights")
            kb_response = mental_health_kb.generate_contextual_response(emotion, request.message)
            
            # Create OpenAI enhanced response if API key available
            ai_response = kb_response["supportive_message"]
            if os.getenv("OPENAI_API_KEY"):
                try:
                    import openai
                    openai.api_key = os.getenv("OPENAI_API_KEY")
                    
                    prompt = f"""You are a compassionate mental health support AI named APEX. 
Based on mental health research data, provide a supportive response to someone expressing: "{request.message}"

Detected emotion: {emotion}
Current supportive message: {kb_response["supportive_message"]}

Enhance this with:
- Empathy and validation
- Evidence-based mental health insights
- Practical, actionable advice
- Professional but warm tone

Keep response under 150 words."""

                    response = openai.chat.completions.create(
                        model="gpt-3.5-turbo",
                        messages=[{"role": "user", "content": prompt}],
                        max_tokens=150,
                        temperature=0.7
                    )
                    ai_response = response.choices[0].message.content
                    logger.info("Enhanced response with OpenAI")
                except Exception as e:
                    logger.warning(f"OpenAI enhancement failed: {str(e)}")
            
            return ChatResponse(
                response=ai_response,
                emotion_detected=emotion,
                crisis_detected=kb_response["crisis_detected"],
                suggested_resources=kb_response["resources"][:3],
                conversation_id=f"kb_{request.user_id}"
            )
        
        # Basic fallback
        return ChatResponse(
            response="I'm here to support you. While my enhanced features aren't available right now, I want you to know that your mental health matters. Consider reaching out to a mental health professional if you're struggling.",
            emotion_detected=emotion,
            crisis_detected=False,
            suggested_resources=[
                "National Suicide Prevention Lifeline: 988",
                "Crisis Text Line: Text HOME to 741741",
                "Mental Health America: https://mhanational.org"
            ],
            conversation_id=f"basic_{request.user_id}"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")

@app.get("/chat/history/{user_id}", response_model=ConversationHistoryResponse)
async def get_conversation_history(user_id: str):
    """Get conversation history for a user"""
    if not LANGCHAIN_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="LangChain service is not available."
        )
    
    try:
        history = enhanced_chat_service.get_conversation_history(user_id)
        return ConversationHistoryResponse(
            user_id=user_id,
            history=history
        )
    except Exception as e:
        logger.error(f"Error retrieving history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/chat/history/{user_id}")
async def clear_conversation_history(user_id: str):
    """Clear conversation history for a user"""
    if not LANGCHAIN_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="LangChain service is not available."
        )
    
    try:
        success = enhanced_chat_service.clear_conversation(user_id)
        return {
            "success": success,
            "message": f"Conversation history cleared for user {user_id}" if success else "No history found"
        }
    except Exception as e:
        logger.error(f"Error clearing history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommend/")
async def recommend_resources(request: RecommendationRequest):
    """
    Get personalized resource recommendations based on chat history
    
    Args:
        request: RecommendationRequest with user chat history and available resources
        
    Returns:
        List of recommended resources with relevance scores
    """
    if not RECOMMENDATIONS_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="Recommendation engine not available. Install sentence-transformers."
        )
    
    try:
        engine = get_recommendation_engine()
        recommendations = engine.recommend_resources(
            user_chat_history=request.user_chat_history,
            available_resources=request.available_resources,
            top_k=request.top_k
        )
        
        return {
            "success": True,
            "count": len(recommendations),
            "recommendations": recommendations
        }
        
    except Exception as e:
        logger.error(f"Error generating recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommend/emotion")
async def recommend_by_emotion(request: EmotionResourceRequest):
    """
    Get resource recommendations for specific emotion
    
    Args:
        request: EmotionResourceRequest with emotion and available resources
        
    Returns:
        List of emotion-specific resources
    """
    if not RECOMMENDATIONS_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="Recommendation engine not available. Install sentence-transformers."
        )
    
    try:
        engine = get_recommendation_engine()
        recommendations = engine.get_emotional_resources(
            emotion=request.emotion,
            available_resources=request.available_resources,
            top_k=request.top_k
        )
        
        return {
            "success": True,
            "emotion": request.emotion,
            "count": len(recommendations),
            "recommendations": recommendations
        }
        
    except Exception as e:
        logger.error(f"Error generating emotion recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    # Run the server
    print("""
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🧠 APEX AI Service - Enhanced                      ║
║                                                       ║
║   Features:                                           ║
║   ✅ Emotion Detection (BERT GoEmotions)             ║
║   ✅ Conversational AI (LangChain + GPT-3.5)         ║
║   ✅ Crisis Detection                                ║
║   ✅ Resource Retrieval (RAG)                        ║
║   ✅ Conversation Memory                             ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    """)
    
    if not os.getenv("OPENAI_API_KEY"):
        print("⚠️  WARNING: OPENAI_API_KEY not set!")
        print("   Enhanced AI features will use fallback responses.")
        print("   Set OPENAI_API_KEY in .env file for full functionality.\n")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,  # Disable reload to prevent shutdown on file changes
        log_level="info"
    )
