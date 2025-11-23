import requests
import json

def test_enhanced_chatbot():
    """Quick test of the enhanced APEX chatbot"""
    url = "http://localhost:8002/chat"
    
    test_message = {
        "message": "I am feeling very anxious about my upcoming job interview. Can you help me with some advice?"
    }
    
    try:
        print("🤖 Testing Enhanced APEX Chatbot with OpenAI...")
        print(f"📤 Sending: {test_message['message']}")
        print("-" * 60)
        
        response = requests.post(
            url, 
            headers={"Content-Type": "application/json"},
            json=test_message,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            print("📥 Response received:")
            print(f"✨ Response: {result.get('response', 'No response')[:200]}...")
            print(f"🔧 Type: {result.get('response_type', 'unknown')}")
            print(f"🧠 OpenAI Enhanced: {result.get('openai_enhanced', False)}")
            print(f"😊 Emotion Detected: {result.get('emotion_detected', 'none')}")
            print(f"🎯 Confidence: {result.get('confidence', 0)}")
            
            # Show full response for debugging
            print("\n📋 Full API Response:")
            print(json.dumps(result, indent=2))
            
            if result.get('crisis_detected'):
                print("🚨 Crisis detected: Support resources recommended")
                
            return True
        else:
            print(f"❌ Error: HTTP {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - Enhanced chatbot not running on port 8002")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    test_enhanced_chatbot()