#!/usr/bin/env python3
"""
Test the updated Indian personality chatbot
"""

import requests
import json

def test_indian_personality():
    """Test the Indian personality chatbot responses"""
    
    print("🇮🇳 Testing APEX Chatbot with Indian Personality")
    print("=" * 60)
    
    test_messages = [
        "I am feeling very sad today",
        "I'm so stressed about my exams",
        "I feel very anxious",
        "I'm happy about my results!",
        "I feel lonely and depressed"
    ]
    
    chatbot_url = "http://localhost:8002/chat"
    
    for i, message in enumerate(test_messages, 1):
        print(f"\n{i}. User: {message}")
        print("-" * 50)
        
        try:
            response = requests.post(
                chatbot_url,
                json={'message': message},
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                bot_response = data.get('response', 'No response')
                emotion = data.get('detected_emotion', 'Unknown')
                response_type = data.get('response_type', 'Unknown')
                
                print(f"🤖 APEX: {bot_response}")
                print(f"📊 Detected Emotion: {emotion}")
                print(f"🎯 Response Type: {response_type}")
                
                # Check for Indian personality markers
                indian_markers = ['yaar', 're', 'dear', 'beta', 'okay?', '😊', '🤗', '🙏']
                found_markers = [marker for marker in indian_markers if marker.lower() in bot_response.lower()]
                
                if found_markers:
                    print(f"✅ Indian personality detected: {found_markers}")
                else:
                    print("❌ Indian personality not clearly visible")
                    
            else:
                print(f"❌ Error: {response.status_code} - {response.text}")
                
        except Exception as e:
            print(f"❌ Connection Error: {e}")
    
    print("\n" + "=" * 60)
    print("✅ Testing complete! Check responses for Indian personality")

if __name__ == "__main__":
    test_indian_personality()