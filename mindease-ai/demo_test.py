"""
APEX Mental Health AI - Live Demo Script
This demonstrates the enhanced AI responses for mental health support
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from app.services.mental_chat_service import mental_chat_service

def demo_mental_health_ai():
    print("🧠 APEX Mental Health AI - Live Demo")
    print("=" * 50)
    
    # Test scenarios with before/after comparison
    test_scenarios = [
        {
            "input": "I'm feeling really anxious about work and can't concentrate",
            "emotion": "anxiety"
        },
        {
            "input": "I feel depressed and hopeless, nothing seems to matter",
            "emotion": "sadness"
        },
        {
            "input": "I'm so angry and frustrated, I can't handle this anymore",
            "emotion": "anger"
        },
        {
            "input": "I feel completely overwhelmed with everything in my life",
            "emotion": "stress"
        },
        {
            "input": "I can't sleep and I'm exhausted all the time",
            "emotion": "fatigue"
        }
    ]
    
    for i, scenario in enumerate(test_scenarios, 1):
        print(f"\n📝 Scenario {i}:")
        print(f"User says: \"{scenario['input']}\"")
        print(f"Detected emotion: {scenario['emotion']}")
        print("-" * 40)
        
        # Get AI response
        response_data = mental_chat_service.generate_natural_response(
            scenario["input"], 
            scenario["emotion"]
        )
        
        print(f"🤖 APEX Response:")
        print(f"Source: {response_data['source']}")
        print(f"Confidence: {response_data['confidence']}")
        print(f"Response: {response_data['response']}")
        print("=" * 50)

    # Show learning system stats
    print("\n📊 Learning System Statistics:")
    stats = mental_chat_service.get_conversation_stats()
    for key, value in stats.items():
        if key != "learning_features":
            print(f"  • {key}: {value}")
    
    print(f"\n✨ Learning Features: {', '.join(stats['learning_features'])}")

if __name__ == "__main__":
    demo_mental_health_ai()