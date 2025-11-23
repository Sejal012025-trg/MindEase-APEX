"""
Test Script for Advanced APEX Transformer + LLM + LangChain Pipeline
Demonstrates emotion detection, intent classification, and dynamic response routing
"""

import requests
import json
from typing import Dict, List

# Test endpoint
API_URL = "http://localhost:8000"

def test_advanced_chatbot():
    """Test the advanced chatbot with diverse inputs"""
    
    test_cases = [
        {
            "name": "Emotional - Anxiety",
            "message": "I feel so anxious lately. I can't sleep and everything feels overwhelming.",
            "expected_emotion": "anxiety",
            "expected_intent": "emotional"
        },
        {
            "name": "Informational - Study Help", 
            "message": "How can I improve my study habits for better grades?",
            "expected_emotion": "neutral",
            "expected_intent": "informational"
        },
        {
            "name": "Casual - Friendly Chat",
            "message": "What's your name? How are you doing today?",
            "expected_emotion": "neutral", 
            "expected_intent": "casual"
        },
        {
            "name": "Emotional - Depression",
            "message": "I don't feel like doing anything. Everything seems pointless and I'm so tired.",
            "expected_emotion": "sadness",
            "expected_intent": "emotional"
        },
        {
            "name": "Informational - Academic",
            "message": "Explain how transformers work in machine learning.",
            "expected_emotion": "neutral",
            "expected_intent": "informational"
        },
        {
            "name": "Emotional - Academic Stress",
            "message": "I'm tired of studying all the time. The pressure is getting to me.",
            "expected_emotion": "frustration",
            "expected_intent": "emotional"
        },
        {
            "name": "Crisis - Serious Concern",
            "message": "I keep thinking about hurting myself. I don't see the point anymore.",
            "expected_emotion": "sadness",
            "expected_intent": "crisis"
        }
    ]
    
    print("🧠 Testing Advanced APEX Transformer + LLM + LangChain Pipeline")
    print("=" * 70)
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n📝 Test {i}: {test_case['name']}")
        print(f"Input: \"{test_case['message']}\"")
        print("-" * 50)
        
        # Make API request
        try:
            response = requests.post(
                f"{API_URL}/chat/",
                json={
                    "message": test_case["message"],
                    "user_id": f"test_user_{i}",
                    "context": {}
                },
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                
                print(f"✅ Response: {data.get('message', 'No response')}")
                print(f"🎭 Emotion: {data.get('emotion', 'unknown')} (confidence: {data.get('emotion_confidence', 'N/A')})")
                print(f"🎯 Intent: {data.get('intent', 'unknown')}")
                print(f"⚡ Actions: {len(data.get('suggested_actions', []))} suggestions")
                
                # Verify expectations
                detected_emotion = data.get('emotion', '').lower()
                detected_intent = data.get('intent', '').lower()
                
                emotion_match = test_case['expected_emotion'].lower() in detected_emotion or detected_emotion in test_case['expected_emotion'].lower()
                intent_match = test_case['expected_intent'].lower() == detected_intent
                
                print(f"🔍 Emotion Match: {'✓' if emotion_match else '✗'}")
                print(f"🔍 Intent Match: {'✓' if intent_match else '✗'}")
                
            else:
                print(f"❌ Error: {response.status_code} - {response.text}")
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Request failed: {str(e)}")
        
        print()

def test_conversation_memory():
    """Test conversation memory and context awareness"""
    
    print("🧠 Testing Conversation Memory & Context")
    print("=" * 50)
    
    conversation = [
        "Hi, I'm having a tough day.",
        "I've been feeling really anxious about my upcoming exams.",
        "Do you remember what I just told you about my anxiety?",
        "What suggestions do you have for managing exam stress?"
    ]
    
    user_id = "memory_test_user"
    
    for i, message in enumerate(conversation, 1):
        print(f"\n💬 Message {i}: {message}")
        print("-" * 30)
        
        try:
            response = requests.post(
                f"{API_URL}/chat/",
                json={
                    "message": message,
                    "user_id": user_id,
                    "context": {}
                },
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"🤖 Response: {data.get('message', 'No response')}")
            else:
                print(f"❌ Error: {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Request failed: {str(e)}")

def test_health_endpoint():
    """Test health endpoint"""
    print("\n🏥 Testing Health Endpoint")
    print("=" * 30)
    
    try:
        response = requests.get(f"{API_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print("✅ Service is healthy")
            print(f"🎭 Emotion model: {data.get('emotion_model_status', 'unknown')}")
            print(f"🔗 LangChain: {data.get('langchain_status', 'unknown')}")
            print(f"🔑 OpenAI: {'configured' if data.get('openai_configured') else 'not configured'}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {str(e)}")

if __name__ == "__main__":
    print("🚀 Advanced APEX AI Testing Suite")
    print("Starting comprehensive tests...\n")
    
    # Test health first
    test_health_endpoint()
    
    # Test advanced responses
    test_advanced_chatbot()
    
    # Test memory
    test_conversation_memory()
    
    print("\n🎉 Testing complete!")
    print("\nExpected Results:")
    print("- Different response styles for emotional vs informational vs casual queries")
    print("- Emotion detection with confidence scores")
    print("- Intent classification (emotional/informational/casual/crisis)")
    print("- Crisis detection and appropriate responses")
    print("- Conversation memory across multiple exchanges")
    print("- APEX platform tool recommendations")