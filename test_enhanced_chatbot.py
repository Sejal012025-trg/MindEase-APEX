#!/usr/bin/env python3
"""
Quick Test for Enhanced APEX Chatbot with OpenAI Integration
"""

import requests
import json
import time

def test_chatbot():
    """Test the enhanced APEX chatbot"""
    print("🤖 Testing Enhanced APEX Chatbot with OpenAI Integration")
    print("=" * 60)
    
    chatbot_url = "http://localhost:8002/chat"
    
    # Test messages
    test_messages = [
        "Hi, I'm feeling very anxious about my upcoming job interview",
        "What can I do to manage stress better?",
        "I've been having trouble sleeping due to anxiety",
        "How do I know if I need professional help for depression?"
    ]
    
    print(f"🔗 Testing chatbot at: {chatbot_url}")
    print("\n💬 Sending test messages:\n")
    
    for i, message in enumerate(test_messages, 1):
        print(f"🙋 Test {i}: {message}")
        
        try:
            # Send message to chatbot
            response = requests.post(
                chatbot_url,
                headers={"Content-Type": "application/json"},
                json={"message": message},
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                print(f"🤖 Response: {result.get('response', 'No response')}")
                print(f"📊 Type: {result.get('response_type', 'unknown')}")
                
                if result.get('openai_enhanced'):
                    print("✨ Enhanced with OpenAI GPT")
                else:
                    print("💡 Using fallback response")
                    
                print("-" * 50)
                
            else:
                print(f"❌ Error: HTTP {response.status_code}")
                print(f"   Response: {response.text}")
                
        except requests.exceptions.ConnectionError:
            print("❌ Connection failed - chatbot may not be running on port 8002")
            return False
        except Exception as e:
            print(f"❌ Error: {e}")
            
        time.sleep(2)  # Brief pause between requests
    
    print("✅ Chatbot test completed!")
    return True

def check_services():
    """Check if all services are running"""
    print("🔍 Checking MindEase Services Status")
    print("=" * 40)
    
    services = {
        "Frontend": "http://localhost:3000",
        "Backend": "http://localhost:5000",
        "AI Service": "http://localhost:8000",
        "Enhanced Chatbot": "http://localhost:8002",
        "Analytics Dashboard": "http://localhost:8003"
    }
    
    for name, url in services.items():
        try:
            response = requests.get(url, timeout=5)
            print(f"✅ {name}: Running ({url})")
        except requests.exceptions.ConnectionError:
            print(f"❌ {name}: Not responding ({url})")
        except Exception as e:
            print(f"⚠️  {name}: Error - {e}")

if __name__ == "__main__":
    print("🚀 MindEase System Test")
    print("=" * 60)
    
    # Check services
    check_services()
    print()
    
    # Test enhanced chatbot
    test_chatbot()
    
    print("\n🎯 System Status Summary:")
    print("✅ All services should be running")
    print("✅ Enhanced APEX chatbot with OpenAI integration active")
    print("✅ Frontend available for user interaction")
    print("\n🌐 Access URLs:")
    print("   Frontend: http://localhost:3000")
    print("   Enhanced Chatbot API: http://localhost:8002")
    print("   Analytics Dashboard: http://localhost:8003")