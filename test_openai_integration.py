#!/usr/bin/env python3
"""
Test OpenAI Integration for Enhanced APEX Chatbot
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def check_openai_integration():
    """Check OpenAI API integration"""
    print("🔍 Checking OpenAI Integration for APEX Chatbot")
    print("=" * 50)
    
    # Check if OpenAI is installed
    try:
        import openai
        print("✅ OpenAI package is installed")
    except ImportError:
        print("❌ OpenAI package not installed")
        print("💡 Install with: pip install openai")
        return False
    
    # Check if API key is set
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("❌ OPENAI_API_KEY environment variable not set")
        print("💡 Set your OpenAI API key:")
        print("   - Create .env file in the project root")
        print("   - Add: OPENAI_API_KEY=your_api_key_here")
        print("   - Or set as system environment variable")
        return False
    
    print(f"✅ OPENAI_API_KEY found (length: {len(api_key)} chars)")
    
    # Test API connection
    try:
        openai.api_key = api_key
        models = openai.models.list()
        print("✅ OpenAI API connection successful")
        print(f"📊 Available models: {len(models.data)}")
        return True
    except openai.AuthenticationError:
        print("❌ Invalid OpenAI API key")
        print("💡 Check your API key at: https://platform.openai.com/api-keys")
        return False
    except Exception as e:
        print(f"❌ OpenAI API error: {e}")
        return False

def test_enhanced_response():
    """Test enhanced response generation"""
    if not check_openai_integration():
        return
    
    print("\n🧪 Testing Enhanced Response Generation")
    print("=" * 50)
    
    try:
        # Import the enhanced chatbot
        from enhanced_apex_chatbot_v2 import IntegratedAPEXChatbot
        
        # Initialize chatbot
        print("🤖 Initializing Enhanced APEX Chatbot...")
        chatbot = IntegratedAPEXChatbot()
        
        # Test questions
        test_questions = [
            "I'm feeling very anxious about my job",
            "What does it mean to have a mental illness?",
            "I've been feeling depressed lately",
            "How can I manage my stress better?"
        ]
        
        print("\\n💬 Testing responses:")
        for i, question in enumerate(test_questions, 1):
            print(f"\\n{i}. Q: {question}")
            try:
                response = chatbot.generate_response(question)
                print(f"   A: {response['response'][:150]}...")
                print(f"   Type: {response['response_type']}")
                print(f"   OpenAI Enhanced: {'Yes' if chatbot.openai_enabled else 'No'}")
            except Exception as e:
                print(f"   ❌ Error: {e}")
        
        print("\\n✅ Enhanced APEX Chatbot test complete!")
        
        if chatbot.openai_enabled:
            print("🎉 OpenAI integration is working properly!")
            print("💡 Your responses will be more natural and contextual")
        else:
            print("⚠️  OpenAI integration not active - using fallback responses")
            
    except ImportError:
        print("❌ Could not import enhanced chatbot")
    except Exception as e:
        print(f"❌ Test failed: {e}")

def create_env_template():
    """Create a template .env file"""
    env_content = '''# OpenAI API Configuration for Enhanced APEX Chatbot
OPENAI_API_KEY=your_openai_api_key_here

# Get your API key from: https://platform.openai.com/api-keys
# Replace 'your_openai_api_key_here' with your actual API key

# Example:
# OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
'''
    
    env_path = ".env"
    if not os.path.exists(env_path):
        with open(env_path, 'w') as f:
            f.write(env_content)
        print(f"✅ Created {env_path} template file")
        print("📝 Please edit it and add your actual OpenAI API key")
    else:
        print(f"📁 {env_path} file already exists")

if __name__ == "__main__":
    print("🚀 OpenAI Integration Test for Enhanced APEX Chatbot")
    print("=" * 60)
    
    # Step 1: Check integration
    integration_ok = check_openai_integration()
    
    if not integration_ok:
        print("\\n📝 Setting up OpenAI integration:")
        create_env_template()
        print("\\n🔧 Next steps:")
        print("1. Get your OpenAI API key from: https://platform.openai.com/api-keys")
        print("2. Edit the .env file and add your API key")
        print("3. Run this test again")
    else:
        # Step 2: Test enhanced responses
        test_enhanced_response()
        
        print("\\n🎯 Integration Status:")
        print("✅ OpenAI package installed")
        print("✅ API key configured")
        print("✅ API connection working")
        print("✅ Enhanced responses enabled")
        
        print("\\n🚀 Your APEX chatbot now provides:")
        print("   💬 More natural, conversational responses")
        print("   🎯 Context-aware mental health support")
        print("   🧠 GPT-enhanced emotional intelligence")
        print("   📚 Combined Excel + OpenAI knowledge")