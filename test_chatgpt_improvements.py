#!/usr/bin/env python3
"""
Test script to verify improved ChatGPT integration
"""

import requests
import json

def test_chatbot_responses():
    """Test the improved chatbot with various questions"""
    
    chatbot_url = "http://localhost:8002/chat"
    
    test_questions = [
        "I'm feeling very anxious about work",
        "How can I manage stress better?", 
        "I feel lonely and isolated",
        "What are some good coping strategies?",
        "I'm having trouble sleeping because of worry"
    ]
    
    print("🤖 Testing Enhanced APEX Chatbot with ChatGPT Integration")
    print("=" * 60)
    
    for i, question in enumerate(test_questions, 1):
        print(f"\n{i}. Question: {question}")
        print("-" * 50)
        
        try:
            response = requests.post(chatbot_url, json={'message': question})
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Response: {data.get('response', 'No response')}")
                print(f"📊 Emotion: {data.get('detected_emotion', 'Unknown')}")
                print(f"🎯 Type: {data.get('response_type', 'Unknown')}")
                print(f"💯 Confidence: {data.get('confidence', 0) * 100:.1f}%")
            else:
                print(f"❌ Error: {response.status_code} - {response.text}")
                
        except Exception as e:
            print(f"❌ Connection Error: {e}")
    
    print("\n" + "=" * 60)
    print("✅ Testing complete! Check for diverse, contextual responses.")

if __name__ == "__main__":
    test_chatbot_responses()