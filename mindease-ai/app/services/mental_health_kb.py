"""
Mental Health Knowledge Base for APEX AI
Uses real dataset insights to provide informed responses
"""

import json
import pandas as pd
from pathlib import Path
from typing import Dict, List, Optional

class MentalHealthKB:
    """Mental Health Knowledge Base using OSMI dataset"""
    
    def __init__(self):
        self.data_dir = Path("data")
        self.insights = self.load_insights()
        self.support_resources = self.insights.get("support_resources", [])
        self.wellness_tips = self.insights.get("wellness_tips", [])
    
    def load_insights(self) -> Dict:
        """Load processed mental health insights"""
        try:
            insights_file = self.data_dir / "mental_health_insights.json"
            if insights_file.exists():
                with open(insights_file, 'r') as f:
                    return json.load(f)
        except Exception as e:
            print(f"Warning: Could not load insights: {e}")
        
        # Fallback data if file doesn't exist
        return {
            "wellness_tips": [
                "Consider speaking with a mental health professional",
                "Practice mindfulness and stress management techniques", 
                "Maintain work-life balance",
                "Build a support network",
                "Regular exercise and healthy lifestyle"
            ],
            "support_resources": [
                "National Suicide Prevention Lifeline: 988",
                "Crisis Text Line: Text HOME to 741741", 
                "Mental Health America: https://mhanational.org"
            ]
        }
    
    def get_relevant_tips(self, emotion: str, keywords: List[str] = None) -> List[str]:
        """Get relevant wellness tips based on emotion and context"""
        tips = []
        
        if emotion in ['sadness', 'grief', 'disappointment']:
            tips.extend([
                "It's normal to feel sad sometimes. Allow yourself to process these emotions.",
                "Consider talking to someone you trust about your feelings.",
                "Engaging in activities you enjoy can help improve mood.",
                "If sadness persists, consider professional support."
            ])
        
        elif emotion in ['anxiety', 'nervousness', 'fear']:
            tips.extend([
                "Practice deep breathing exercises to manage anxiety.",
                "Try grounding techniques: 5 things you see, 4 you hear, 3 you touch.",
                "Regular exercise can significantly reduce anxiety symptoms.",
                "Consider mindfulness or meditation practices."
            ])
        
        elif emotion in ['anger', 'annoyance', 'frustration']:
            tips.extend([
                "Take a moment to pause and breathe before reacting.",
                "Physical exercise can be a healthy outlet for anger.",
                "Try to identify the root cause of your frustration.",
                "Consider talking through your feelings with someone."
            ])
        
        elif emotion in ['stress', 'overwhelm']:
            tips.extend([
                "Break large tasks into smaller, manageable steps.",
                "Practice time management and prioritization.",
                "Take regular breaks throughout your day.",
                "Consider stress management techniques like meditation."
            ])
        
        # Add general wellness tips
        tips.extend(self.wellness_tips[:2])  # Add 2 general tips
        
        return tips[:4]  # Return top 4 relevant tips
    
    def get_crisis_resources(self) -> List[str]:
        """Get immediate crisis support resources"""
        return [
            "🚨 IMMEDIATE HELP: National Suicide Prevention Lifeline: 988",
            "📱 Crisis Text Line: Text HOME to 741741",
            "🌐 Online Chat: suicidepreventionlifeline.org",
            "🏥 Emergency Services: Call 911 if in immediate danger"
        ]
    
    def get_support_resources(self) -> List[str]:
        """Get general mental health support resources"""
        return self.support_resources[:5]  # Return top 5 resources
    
    def detect_crisis_keywords(self, message: str) -> bool:
        """Detect if message contains crisis-related keywords"""
        crisis_keywords = [
            'suicide', 'kill myself', 'end it all', 'no point living',
            'hurt myself', 'self harm', 'can\'t go on', 'want to die',
            'hopeless', 'worthless', 'no way out', 'giving up'
        ]
        
        message_lower = message.lower()
        return any(keyword in message_lower for keyword in crisis_keywords)
    
    def generate_contextual_response(self, emotion: str, message: str) -> Dict:
        """Generate contextual mental health response"""
        response = {
            "supportive_message": "",
            "wellness_tips": [],
            "resources": [],
            "crisis_detected": False
        }
        
        # Check for crisis indicators
        if self.detect_crisis_keywords(message):
            response["crisis_detected"] = True
            response["supportive_message"] = "I'm concerned about what you're sharing. Your life has value and there are people who want to help."
            response["resources"] = self.get_crisis_resources()
            return response
        
        # Generate emotion-specific supportive message
        if emotion in ['sadness', 'grief', 'disappointment']:
            response["supportive_message"] = "I hear that you're going through a difficult time. It's completely normal to feel this way, and your feelings are valid."
        
        elif emotion in ['anxiety', 'nervousness', 'fear']:
            response["supportive_message"] = "Anxiety can be overwhelming, but remember that you've handled difficult situations before and you can get through this too."
        
        elif emotion in ['anger', 'annoyance', 'frustration']:
            response["supportive_message"] = "It sounds like you're feeling really frustrated. These feelings are understandable, and there are healthy ways to work through them."
        
        elif emotion == 'neutral':
            response["supportive_message"] = "Thank you for sharing with me. I'm here to support you with any mental health concerns you might have."
        
        else:
            response["supportive_message"] = "I appreciate you reaching out. Mental health is important, and it's great that you're taking care of yourself."
        
        # Add relevant tips and resources
        response["wellness_tips"] = self.get_relevant_tips(emotion)
        response["resources"] = self.get_support_resources()
        
        return response

# Global instance
mental_health_kb = MentalHealthKB()