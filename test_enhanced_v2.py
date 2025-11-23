#!/usr/bin/env python3
"""
Comprehensive Test for Enhanced APEX Chatbot v2 with Excel Integration
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def test_enhanced_chatbot_v2():
    """Test the enhanced chatbot with Excel data"""
    print("🧪 Testing Enhanced APEX Chatbot v2 with Excel Data")
    print("=" * 60)
    
    try:
        from enhanced_apex_chatbot_v2 import IntegratedAPEXChatbot
        
        # Initialize chatbot
        chatbot = IntegratedAPEXChatbot()
        
        print(f"\n📊 Chatbot Status:")
        if hasattr(chatbot, 'mental_health_df'):
            print(f"   📋 Total Q&A pairs: {len(chatbot.mental_health_df)}")
        if hasattr(chatbot, 'intents_data'):
            print(f"   🏷️ Total intent categories: {len(chatbot.intents_data.get('intents', []))}")
        
        # Test questions from Excel data
        test_questions = [
            "What does it mean to have a mental illness?",
            "Who does mental illness affect?", 
            "What are some warning signs of mental illness?",
            "Can people with mental illness recover?",
            "How can I find a mental health professional?",
            "What treatment options are available?",
            "How can I help someone with mental health symptoms?",
            "I'm feeling anxious about exams",
            "I need help with depression"
        ]
        
        print("\n🧪 Testing responses:")
        print("-" * 60)
        
        for i, question in enumerate(test_questions, 1):
            try:
                response = chatbot.generate_response(question)
                print(f"\n{i}. Q: {question}")
                print(f"   A: {response.get('response', 'No response')[:120]}...")
                print(f"   Type: {response.get('response_type', 'unknown')}")
                print(f"   Confidence: {response.get('confidence', 0):.2f}")
                print(f"   Source: {response.get('source', 'unknown')}")
            except Exception as e:
                print(f"   ❌ Error: {e}")
        
        print("\n✅ Enhanced APEX Chatbot v2 test completed!")
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure enhanced_apex_chatbot_v2.py is created correctly")
    except Exception as e:
        print(f"❌ Test error: {e}")

if __name__ == "__main__":
    test_enhanced_chatbot_v2()
