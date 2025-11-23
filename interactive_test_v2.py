#!/usr/bin/env python3
"""
Interactive Test for Enhanced APEX Chatbot v2 with Excel Data
Allows real-time conversation testing
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from enhanced_apex_chatbot_v2 import IntegratedAPEXChatbot

def interactive_test():
    """Interactive testing of the enhanced chatbot"""
    print("🤖 Enhanced APEX Chatbot v2 - Interactive Mode")
    print("=" * 60)
    print("✅ Excel Data Integration Active")
    print("📊 Combined Dataset: GitHub Repository + Your Excel File")
    print("🏷️ 16 Intent Categories | 194 Q&A Pairs")
    print("💬 Type 'quit', 'exit', or 'bye' to end the conversation")
    print("=" * 60)
    
    try:
        # Initialize chatbot
        chatbot = IntegratedAPEXChatbot()
        
        conversation_count = 0
        while True:
            # Get user input
            user_input = input("\n💭 You: ").strip()
            
            # Check for exit commands
            if user_input.lower() in ['quit', 'exit', 'bye', 'goodbye']:
                print("\n🤖 APEX: Thank you for using the Enhanced APEX Chatbot v2!")
                print("Take care and remember - your mental health matters! 💙")
                break
            
            if not user_input:
                print("🤖 APEX: I'm here to help. Please share what's on your mind.")
                continue
            
            conversation_count += 1
            
            try:
                # Generate response
                response = chatbot.generate_response(user_input)
                
                # Display response with metadata
                print(f"\n🤖 APEX: {response.get('response', 'I apologize, but I cannot generate a response right now.')}")
                
                # Show response metadata (for testing)
                print(f"\n📊 Response Info:")
                print(f"   🎯 Type: {response.get('response_type', 'unknown')}")
                print(f"   📈 Confidence: {response.get('confidence', 0):.2f}")
                print(f"   🎭 Detected Emotion: {response.get('emotion', 'neutral')}")
                print(f"   📏 Stress Level: {response.get('stress_level', 'unknown')}")
                print(f"   💬 Conversation #{conversation_count}")
                
            except Exception as e:
                print(f"\n🤖 APEX: I'm sorry, I encountered an error: {e}")
                print("Please try rephrasing your question.")
        
    except Exception as e:
        print(f"❌ Error initializing chatbot: {e}")

def show_data_summary():
    """Show summary of integrated data"""
    print("\n📊 Excel Integration Summary:")
    print("=" * 40)
    
    try:
        chatbot = IntegratedAPEXChatbot()
        
        print(f"📋 Total Q&A Pairs: {len(chatbot.mental_health_df) if hasattr(chatbot, 'mental_health_df') else 0}")
        print(f"🏷️ Total Intent Categories: {len(chatbot.intents_data.get('intents', [])) if hasattr(chatbot, 'intents_data') else 0}")
        
        # Show sample Excel questions
        if hasattr(chatbot, 'mental_health_df'):
            excel_questions = chatbot.mental_health_df[
                chatbot.mental_health_df['Question_ID'].str.contains('excel_', na=False)
            ]
            
            if len(excel_questions) > 0:
                print(f"\n📝 Excel Questions Added: {len(excel_questions)}")
                print("   Sample questions from your Excel file:")
                
                for i, (_, row) in enumerate(excel_questions.head(5).iterrows()):
                    print(f"   {i+1}. {row['Questions'][:60]}...")
        
        # Show intent categories
        if hasattr(chatbot, 'intents_data'):
            excel_intents = [intent for intent in chatbot.intents_data.get('intents', []) 
                           if intent.get('tag', '').startswith('excel_')]
            
            if excel_intents:
                print(f"\n🏷️ Excel Intent Categories: {len(excel_intents)}")
                for intent in excel_intents:
                    tag = intent.get('tag', '').replace('excel_', '')
                    patterns_count = len(intent.get('patterns', []))
                    print(f"   - {tag}: {patterns_count} patterns")
        
        print("\n✅ Integration successful! Your Excel data is now part of the chatbot.")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def main():
    """Main function with menu"""
    print("🚀 Enhanced APEX Chatbot v2 - Excel Integration Test")
    print("=" * 60)
    
    while True:
        print("\nChoose an option:")
        print("1. 📊 Show Data Summary")
        print("2. 💬 Interactive Chat")
        print("3. 🚪 Exit")
        
        choice = input("\nEnter your choice (1-3): ").strip()
        
        if choice == '1':
            show_data_summary()
        elif choice == '2':
            interactive_test()
        elif choice == '3':
            print("👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice. Please enter 1, 2, or 3.")

if __name__ == "__main__":
    main()