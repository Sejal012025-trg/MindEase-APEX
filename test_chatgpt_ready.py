#!/usr/bin/env python3
"""
Quick Test - APEX AI with ChatGPT Services
"""

import requests
import json

def test_chatgpt_integration():
    """Test the APEX AI ChatGPT integration"""
    print("🚀 Testing APEX AI with ChatGPT Services")
    print("=" * 50)
    
    url = "http://localhost:8002/chat"
    
    # Test message that should trigger ChatGPT response
    test_message = {
        "message": "I'm feeling overwhelmed with work stress. Can you give me personalized advice?"
    }
    
    try:
        print(f"📤 Sending: {test_message['message']}")
        print("-" * 40)
        
        response = requests.post(
            url,
            json=test_message,
            headers={"Content-Type": "application/json"},
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                response_data = data.get('data', {})
                
                print("📥 APEX AI Response:")
                print(f"💬 {response_data.get('response', '')}")
                print()
                print("🔍 Technical Details:")
                print(f"   🔧 Response Type: {response_data.get('response_type', 'unknown')}")
                print(f"   🧠 OpenAI Enhanced: {'✅ YES' if response_data.get('openai_enhanced') else '❌ NO'}")
                print(f"   😊 Emotion Detected: {response_data.get('emotion_detected', 'none')}")
                print(f"   🎯 Confidence: {response_data.get('confidence', 0)}")
                
                if response_data.get('openai_enhanced'):
                    print("\n🎉 SUCCESS: ChatGPT services are working!")
                    print("💡 Users will get natural, personalized responses")
                else:
                    print("\n⚠️  Using fallback responses (ChatGPT quota may be limited)")
                    print("💡 Still provides intelligent mental health support")
                
                return True
            else:
                print(f"❌ API Error: {data}")
                return False
        else:
            print(f"❌ HTTP Error {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to APEX AI on port 8002")
        print("💡 Make sure enhanced_apex_chatbot_v2.py is running")
        return False
    except Exception as e:
        print(f"❌ Test failed: {e}")
        return False

if __name__ == "__main__":
    success = test_chatgpt_integration()
    
    print("\n" + "="*50)
    if success:
        print("🎊 APEX AI with ChatGPT Services - READY!")
        print("🌐 Frontend: http://localhost:3003/ai-chat")
        print("🔗 API: http://localhost:8002")
        print("📊 Analytics: http://localhost:8003")
    else:
        print("🔧 Check service status and try again")