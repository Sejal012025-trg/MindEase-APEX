#!/usr/bin/env python3
"""
OpenAI Model Test for Enhanced APEX Chatbot
Tests OpenAI API integration, model availability, and quota status
"""

import os
import sys
from dotenv import load_dotenv
import openai
from datetime import datetime

# Load environment variables
load_dotenv()

def test_openai_api():
    """Test OpenAI API connection and model availability"""
    print("🚀 OpenAI Model Test")
    print("=" * 60)
    
    # Check if API key is configured
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("❌ OPENAI_API_KEY not found in environment variables")
        return False
    
    print(f"✅ API Key found: {api_key[:20]}...{api_key[-10:]}")
    
    try:
        # Initialize OpenAI client
        client = openai.OpenAI(api_key=api_key)
        
        print("\n🔍 Testing API Connection...")
        
        # Test 1: List available models
        try:
            models = client.models.list()
            print(f"✅ API Connection successful")
            print(f"📊 Available models: {len(models.data)}")
            
            # Find GPT models
            gpt_models = [model.id for model in models.data if 'gpt' in model.id.lower()]
            print(f"🧠 GPT models available: {len(gpt_models)}")
            
            for model in gpt_models[:5]:  # Show first 5 GPT models
                print(f"   - {model}")
                
        except Exception as e:
            print(f"❌ Model list failed: {e}")
            return False
        
        # Test 2: Simple chat completion
        print("\n💬 Testing Chat Completion...")
        
        test_messages = [
            {
                "role": "system", 
                "content": "You are a compassionate mental health support AI. Respond with empathy and helpful guidance."
            },
            {
                "role": "user", 
                "content": "I'm feeling anxious about an important presentation tomorrow. Can you help?"
            }
        ]
        
        try:
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=test_messages,
                max_tokens=150,
                temperature=0.7
            )
            
            print("✅ Chat completion successful")
            print(f"📝 Response: {response.choices[0].message.content}")
            print(f"🏷️  Model used: {response.model}")
            print(f"⚡ Tokens used: {response.usage.total_tokens}")
            
            return True
            
        except openai.RateLimitError as e:
            print("⚠️  Rate limit exceeded (Error 429)")
            print("💡 This means your OpenAI quota is exhausted")
            print(f"   Error details: {e}")
            return "quota_exceeded"
            
        except openai.AuthenticationError as e:
            print(f"❌ Authentication failed: {e}")
            print("💡 Check your API key at https://platform.openai.com/api-keys")
            return False
            
        except Exception as e:
            print(f"❌ Chat completion failed: {e}")
            return False
            
    except Exception as e:
        print(f"❌ OpenAI client initialization failed: {e}")
        return False

def test_enhanced_chatbot_with_openai():
    """Test the enhanced chatbot's OpenAI integration"""
    print("\n🤖 Testing Enhanced APEX Chatbot OpenAI Integration")
    print("=" * 60)
    
    import requests
    
    chatbot_url = "http://localhost:8002/chat"
    
    test_cases = [
        {
            "message": "Hello, I'm testing the OpenAI integration. How are you?",
            "description": "Basic greeting test"
        },
        {
            "message": "I'm feeling overwhelmed with work stress. Can you provide personalized advice?",
            "description": "Mental health support test"
        },
        {
            "message": "What are some effective coping strategies for anxiety?",
            "description": "Knowledge-based query"
        }
    ]
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n📋 Test {i}: {test['description']}")
        print(f"💬 Message: {test['message']}")
        
        try:
            response = requests.post(
                chatbot_url,
                json={"message": test['message']},
                headers={"Content-Type": "application/json"},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get('success'):
                    response_data = data.get('data', {})
                    
                    print(f"✅ Response received")
                    print(f"📝 Content: {response_data.get('response', '')[:100]}...")
                    print(f"🔧 Type: {response_data.get('response_type', 'unknown')}")
                    print(f"🧠 OpenAI Enhanced: {response_data.get('openai_enhanced', False)}")
                    print(f"😊 Emotion: {response_data.get('emotion_detected', 'none')}")
                    print(f"🎯 Confidence: {response_data.get('confidence', 0)}")
                    
                else:
                    print(f"❌ API returned error: {data}")
                    
            else:
                print(f"❌ HTTP Error {response.status_code}: {response.text}")
                
        except requests.exceptions.ConnectionError:
            print("❌ Cannot connect to enhanced chatbot on port 8002")
            print("💡 Make sure the enhanced_apex_chatbot_v2.py is running")
            break
        except Exception as e:
            print(f"❌ Test failed: {e}")

def check_quota_usage():
    """Check OpenAI usage and quota information"""
    print("\n📊 OpenAI Quota & Usage Information")
    print("=" * 60)
    
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("❌ API key not available for quota check")
        return
    
    print("💡 To check your current usage and quota:")
    print("   1. Visit: https://platform.openai.com/usage")
    print("   2. Sign in with your OpenAI account")
    print("   3. View your current usage and limits")
    print("\n📋 Common quota limits:")
    print("   - Free tier: $5 worth of usage")
    print("   - Pay-as-you-go: Based on your billing settings")
    print("   - Usage resets monthly on your billing cycle")

def main():
    """Main test function"""
    print(f"🕒 Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Test 1: Direct OpenAI API
    api_result = test_openai_api()
    
    # Test 2: Enhanced chatbot integration
    test_enhanced_chatbot_with_openai()
    
    # Test 3: Quota information
    check_quota_usage()
    
    # Summary
    print("\n🎯 Test Summary")
    print("=" * 60)
    
    if api_result is True:
        print("✅ OpenAI integration is fully functional")
        print("🎉 Your chatbot can use GPT models for enhanced responses")
        
    elif api_result == "quota_exceeded":
        print("⚠️  OpenAI quota exceeded - using fallback responses")
        print("🔄 Chatbot still functional with rule-based responses")
        print("💡 Upgrade your OpenAI plan for continuous GPT access")
        
    else:
        print("❌ OpenAI integration has issues")
        print("🔧 Check your API key and account status")
    
    print(f"\n🕒 Test completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()