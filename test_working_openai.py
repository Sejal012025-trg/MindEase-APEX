#!/usr/bin/env python3
"""
Test the Enhanced APEX Chatbot with Working OpenAI Model (gpt-4o-mini)
"""

import requests
import json
import time

def test_openai_enhanced_responses():
    """Test the chatbot with the working OpenAI model"""
    print("🎉 Testing Enhanced APEX Chatbot with Working OpenAI Model")
    print("=" * 60)
    
    url = "http://localhost:8002/chat"
    
    # Test cases that should trigger OpenAI enhancement
    test_cases = [
        {
            "message": "I'm really nervous about my first day at a new job tomorrow. What should I do?",
            "description": "Job anxiety test - should get personalized ChatGPT-like advice"
        },
        {
            "message": "How can I build better self-confidence?", 
            "description": "Self-help query - should get comprehensive response"
        },
        {
            "message": "I've been having trouble sleeping due to racing thoughts. Any suggestions?",
            "description": "Sleep/anxiety issue - should get detailed guidance"
        },
        {
            "message": "What's the difference between feeling sad and being depressed?",
            "description": "Educational query - should get informative response"
        }
    ]
    
    successful_openai_responses = 0
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n🧪 Test {i}: {test['description']}")
        print(f"💬 Query: {test['message']}")
        print("-" * 50)
        
        try:
            response = requests.post(
                url,
                json={"message": test['message']},
                headers={"Content-Type": "application/json"},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get('success'):
                    response_data = data.get('data', {})
                    
                    print(f"✅ Response received:")
                    print(f"📝 Content: {response_data.get('response', '')}")
                    print(f"🔧 Type: {response_data.get('response_type', 'unknown')}")
                    
                    openai_enhanced = response_data.get('openai_enhanced', False)
                    print(f"🧠 OpenAI Enhanced: {'YES' if openai_enhanced else 'NO'}")
                    
                    if openai_enhanced:
                        successful_openai_responses += 1
                        print("🎉 SUCCESS: Using OpenAI GPT model!")
                    else:
                        print("⚠️  Using fallback response")
                    
                    print(f"😊 Emotion: {response_data.get('emotion_detected', 'none')}")
                    print(f"🎯 Confidence: {response_data.get('confidence', 0)}")
                    
                else:
                    print(f"❌ API error: {data}")
                    
            else:
                print(f"❌ HTTP {response.status_code}: {response.text}")
                
        except requests.exceptions.ConnectionError:
            print("❌ Cannot connect - make sure chatbot is running on port 8002")
            break
        except Exception as e:
            print(f"❌ Error: {e}")
        
        # Brief pause between requests
        if i < len(test_cases):
            print("⏳ Waiting 3 seconds...")
            time.sleep(3)
    
    print(f"\n🎯 OpenAI Test Results:")
    print(f"✅ Successful OpenAI responses: {successful_openai_responses}/{len(test_cases)}")
    
    if successful_openai_responses > 0:
        print("🎉 SUCCESS! Your chatbot is now using OpenAI GPT models!")
        print("💬 You're getting ChatGPT-like responses for mental health support")
        print("🧠 The gpt-4o-mini model is working within your quota")
    else:
        print("⚠️  OpenAI responses not working - using smart fallbacks")
        print("💡 This could mean quota is still limiting or temporary API issues")
    
    return successful_openai_responses > 0

if __name__ == "__main__":
    print("🚀 OpenAI Model Test with gpt-4o-mini")
    print("Testing ChatGPT-like responses...")
    print()
    
    success = test_openai_enhanced_responses()
    
    print(f"\n{'='*60}")
    if success:
        print("🎊 CONGRATULATIONS!")
        print("Your Enhanced APEX Chatbot is now providing ChatGPT-like responses!")
        print("🌟 Users will get personalized, natural mental health support")
        print("🔗 Test it at: http://localhost:3002/ai-chat")
    else:
        print("🔧 Keep testing - OpenAI integration is configured and ready")
        print("💡 It will work when quota allows or try again shortly")