#!/usr/bin/env python3
"""
Test script for Enhanced APEX Chatbot with Excel data
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from enhanced_apex_chatbot import IntegratedAPEXChatbot

def test_excel_integration():
    """Test the Excel data integration"""
    print("🧪 Testing Enhanced APEX Chatbot with Excel Data")
    print("=" * 60)
    
    try:
        # Initialize enhanced chatbot
        chatbot = IntegratedAPEXChatbot()
        
        print(f"📊 Total FAQ entries: {len(chatbot.mental_health_df)}")
        print(f"🏷️ Total intent categories: {len(chatbot.intents_data.get('intents', []))}")
        
        # Test with various questions
        test_questions = [
            "How are you feeling today?",
            "What is anxiety?",
            "Can you help me with depression?",
            "I need support",
            "What are the symptoms?",
        ]
        
        print("\n🧪 Testing responses:")
        for question in test_questions:
            response = chatbot.generate_response(question)
            print(f"\nQ: {question}")
            print(f"A: {response['response'][:150]}...")
            print(f"Type: {response['response_type']}, Confidence: {response['confidence']:.2f}")
        
        print("\n✅ Excel integration test complete!")
        
    except Exception as e:
        print(f"❌ Test failed: {e}")

if __name__ == "__main__":
    test_excel_integration()
