#!/usr/bin/env python3
"""
OpenAI Model Alternatives Test
Tests different models and request sizes to see if any work within quota
"""

import os
import openai
from dotenv import load_dotenv

load_dotenv()

def test_different_models():
    """Test different OpenAI models to see if any work"""
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("❌ No API key found")
        return
    
    client = openai.OpenAI(api_key=api_key)
    
    # Models to test (from least to most expensive)
    models_to_test = [
        "gpt-3.5-turbo",
        "gpt-4o-mini",
        "gpt-4",
    ]
    
    simple_prompt = [
        {"role": "user", "content": "Hi"}
    ]
    
    print("🧪 Testing Different OpenAI Models")
    print("=" * 50)
    
    for model in models_to_test:
        print(f"\n🔍 Testing {model}...")
        
        try:
            response = client.chat.completions.create(
                model=model,
                messages=simple_prompt,
                max_tokens=10,  # Very small request
                temperature=0.5
            )
            
            print(f"✅ {model} works!")
            print(f"📝 Response: {response.choices[0].message.content}")
            print(f"⚡ Tokens: {response.usage.total_tokens}")
            return model  # Return first working model
            
        except openai.RateLimitError:
            print(f"⚠️  {model} - Quota exceeded")
        except openai.AuthenticationError:
            print(f"❌ {model} - Authentication failed")
        except openai.PermissionDeniedError:
            print(f"🚫 {model} - Access denied (not available in your plan)")
        except Exception as e:
            print(f"❌ {model} - Error: {e}")
    
    print("\n💡 All models exceeded quota or unavailable")
    return None

def check_account_info():
    """Get account information if possible"""
    print("\n📊 Account Information")
    print("=" * 30)
    
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        return
    
    print(f"🔑 API Key: {api_key[:20]}...{api_key[-10:]}")
    print(f"🔗 Manage account: https://platform.openai.com/")
    print(f"💰 Check usage: https://platform.openai.com/usage")
    print(f"💳 Billing: https://platform.openai.com/account/billing")

def simulate_chatgpt_response():
    """Simulate what ChatGPT-like responses would look like when quota is available"""
    print("\n🎭 Simulated ChatGPT-like Response Examples")
    print("=" * 50)
    print("When your OpenAI quota is available, here's what you can expect:")
    print()
    
    examples = [
        {
            "user": "I'm feeling anxious about my job interview tomorrow",
            "chatgpt_style": "I understand how nerve-wracking job interviews can be! It's completely natural to feel anxious before such an important meeting. Here are some strategies that might help you feel more prepared and confident:\n\n1. **Practice your responses**: Rehearse common interview questions out loud\n2. **Research the company**: Knowing their values and recent news can boost your confidence\n3. **Prepare questions**: Having thoughtful questions shows engagement\n4. **Breathing exercises**: Try the 4-7-8 technique to calm your nerves\n5. **Visualize success**: Imagine the interview going well\n\nRemember, they already invited you for an interview because they're interested in you! You've got this! 💪"
        },
        {
            "user": "How can I manage my stress better?",
            "chatgpt_style": "Managing stress effectively is such an important life skill! Here are some evidence-based strategies that many people find helpful:\n\n**Daily practices:**\n- Mindfulness meditation (even 5-10 minutes helps)\n- Regular exercise (releases natural mood boosters)\n- Adequate sleep (7-9 hours for most adults)\n- Limit caffeine and alcohol\n\n**When feeling overwhelmed:**\n- Break large tasks into smaller steps\n- Practice the 'STOP' technique: Stop, Take a breath, Observe, Proceed mindfully\n- Reach out to friends, family, or a counselor\n\n**Long-term wellness:**\n- Set boundaries with work and commitments\n- Engage in hobbies you enjoy\n- Consider journaling to process emotions\n\nWhat type of stressors are you dealing with most? I'd be happy to provide more specific suggestions! 🌟"
        }
    ]
    
    for i, example in enumerate(examples, 1):
        print(f"Example {i}:")
        print(f"👤 User: {example['user']}")
        print(f"🤖 Enhanced APEX (with OpenAI): {example['chatgpt_style']}")
        print("-" * 50)

if __name__ == "__main__":
    print("🔬 OpenAI Model Alternatives Test")
    print("=" * 60)
    
    working_model = test_different_models()
    check_account_info()
    simulate_chatgpt_response()
    
    print("\n🎯 Summary & Next Steps")
    print("=" * 30)
    
    if working_model:
        print(f"✅ Found working model: {working_model}")
        print("🎉 OpenAI integration can be used!")
    else:
        print("⚠️  All models exceeded quota")
        print("💡 Your enhanced chatbot uses intelligent fallbacks")
        print("🔄 OpenAI features will work when quota resets")
    
    print("\n🚀 Your Options:")
    print("1. 💳 Upgrade OpenAI plan for immediate access")
    print("2. ⏰ Wait for monthly quota reset")
    print("3. 🧠 Continue using smart fallback responses")
    print("4. 🔄 Test again periodically")