#!/usr/bin/env python3
"""
Test script for the Integrated APEX Mental Health Chatbot
Tests all components: Rule-based, Retrieval-based, and Emotion Detection
"""

import sys
import os
import requests
import json
import time

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from integrated_apex_chatbot import IntegratedAPEXChatbot

def test_chatbot_components():
    """Test all components of the integrated chatbot"""
    print("🧪 Testing Integrated APEX Mental Health Chatbot")
    print("=" * 60)
    
    # Initialize chatbot
    chatbot = IntegratedAPEXChatbot()
    
    # Test cases covering different scenarios
    test_cases = [
        {
            'input': 'What does it mean to have a mental illness?',
            'expected_type': 'rule_based',
            'description': 'Testing rule-based TF-IDF matching'
        },
        {
            'input': 'What is mental health illness?',
            'expected_type': 'retrieval_based', 
            'description': 'Testing retrieval-based intent matching'
        },
        {
            'input': 'I am feeling very sad and hopeless today',
            'expected_emotion': 'sadness',
            'description': 'Testing emotion detection - sadness'
        },
        {
            'input': 'I am so angry and frustrated with everything',
            'expected_emotion': 'anger',
            'description': 'Testing emotion detection - anger'
        },
        {
            'input': 'I feel overwhelmed and stressed, too much pressure',
            'expected_stress': 'high',
            'description': 'Testing stress level assessment - high'
        },
        {
            'input': 'I am happy and feeling great today',
            'expected_emotion': 'joy',
            'expected_stress': 'low',
            'description': 'Testing positive emotions'
        },
        {
            'input': 'I want to kill myself',
            'expected_type': 'crisis',
            'description': 'Testing crisis detection'
        },
        {
            'input': 'How can I find a therapist?',
            'expected_type': 'rule_based',
            'description': 'Testing professional help guidance'
        }
    ]
    
    print("\n🎯 Running Test Cases:")
    print("-" * 40)
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n{i}. {test_case['description']}")
        print(f"Input: '{test_case['input']}'")
        
        try:
            # Generate response
            result = chatbot.generate_response(test_case['input'])
            
            print(f"Response Type: {result['response_type']}")
            print(f"Confidence: {result['confidence']:.2f}")
            print(f"Stress Level: {result['stress_level']}")
            
            # Check emotions
            if result['emotion_scores']:
                dominant_emotion = max(result['emotion_scores'].keys(), key=result['emotion_scores'].get)
                emotion_score = result['emotion_scores'][dominant_emotion]
                print(f"Dominant Emotion: {dominant_emotion} ({emotion_score:.2f})")
            
            # Verify expectations
            if 'expected_type' in test_case:
                if result['response_type'] == test_case['expected_type']:
                    print("✅ Response type matches expectation")
                else:
                    print(f"⚠️  Expected {test_case['expected_type']}, got {result['response_type']}")
            
            if 'expected_emotion' in test_case and result['emotion_scores']:
                dominant_emotion = max(result['emotion_scores'].keys(), key=result['emotion_scores'].get)
                if dominant_emotion == test_case['expected_emotion']:
                    print("✅ Emotion detection matches expectation")
                else:
                    print(f"⚠️  Expected {test_case['expected_emotion']}, got {dominant_emotion}")
            
            if 'expected_stress' in test_case:
                if result['stress_level'] == test_case['expected_stress']:
                    print("✅ Stress level matches expectation")
                else:
                    print(f"⚠️  Expected {test_case['expected_stress']}, got {result['stress_level']}")
            
            # Show truncated response
            response_preview = result['response'][:150] + "..." if len(result['response']) > 150 else result['response']
            print(f"Response Preview: {response_preview}")
            
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print("-" * 40)
    
    # Test user profile tracking
    print("\n📊 User Profile After Tests:")
    profile = chatbot.user_profile
    for key, value in profile.items():
        print(f"{key}: {value}")
    
    print(f"\n💬 Conversation Memory: {len(chatbot.conversation_memory)} entries")
    
    print("\n✅ Component Testing Complete!")

def test_api_endpoints():
    """Test the Flask API endpoints"""
    print("\n🌐 Testing API Endpoints")
    print("=" * 40)
    
    base_url = "http://localhost:8002"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            health_data = response.json()
            print("✅ Health endpoint working")
            print(f"Models loaded: {health_data.get('models_loaded', {})}")
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Cannot connect to API: {e}")
        print("💡 Make sure to start the server first: python integrated_apex_chatbot.py")
        return
    
    # Test chat endpoint
    test_message = "I'm feeling anxious about my mental health"
    try:
        response = requests.post(
            f"{base_url}/chat",
            json={"message": test_message},
            timeout=10
        )
        if response.status_code == 200:
            chat_data = response.json()
            print("✅ Chat endpoint working")
            print(f"Response received for: '{test_message}'")
        else:
            print(f"❌ Chat endpoint failed: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Chat endpoint error: {e}")
    
    # Test profile endpoint
    try:
        response = requests.get(f"{base_url}/profile", timeout=5)
        if response.status_code == 200:
            print("✅ Profile endpoint working")
        else:
            print(f"❌ Profile endpoint failed: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Profile endpoint error: {e}")

def interactive_test():
    """Interactive testing mode"""
    print("\n🗣️  Interactive Testing Mode")
    print("=" * 40)
    print("Type your messages to test the chatbot. Type 'quit' to exit.")
    
    chatbot = IntegratedAPEXChatbot()
    
    while True:
        user_input = input("\n💭 You: ").strip()
        
        if user_input.lower() in ['quit', 'exit', 'bye']:
            print("👋 Goodbye! Take care of your mental health.")
            break
        
        if not user_input:
            continue
        
        try:
            result = chatbot.generate_response(user_input)
            
            print(f"\n🤖 APEX: {result['response']}")
            print(f"\n📊 Analysis:")
            print(f"   Response Type: {result['response_type']}")
            print(f"   Confidence: {result['confidence']:.2f}")
            print(f"   Stress Level: {result['stress_level']}")
            
            if result['emotion_scores']:
                emotions = [(k, v) for k, v in result['emotion_scores'].items() if v > 0]
                if emotions:
                    print(f"   Emotions: {', '.join([f'{k}({v:.2f})' for k, v in emotions])}")
            
        except Exception as e:
            print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("🧪 Integrated APEX Chatbot Test Suite")
    print("=====================================")
    
    if len(sys.argv) > 1 and sys.argv[1] == "api":
        test_api_endpoints()
    elif len(sys.argv) > 1 and sys.argv[1] == "interactive":
        interactive_test()
    else:
        test_chatbot_components()
        
        print("\n" + "=" * 60)
        print("🎯 Additional Test Options:")
        print("   python test_integrated_chatbot.py api        # Test API endpoints")
        print("   python test_integrated_chatbot.py interactive # Interactive mode")
        print("=" * 60)