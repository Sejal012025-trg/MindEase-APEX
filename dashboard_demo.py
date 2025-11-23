#!/usr/bin/env python3
"""
Mental Health Progress Dashboard - Complete System Demo
Demonstrates the full dashboard functionality with sample data
"""

import time
import random
from datetime import datetime, timedelta
import requests
import json

# Sample conversations for testing
SAMPLE_CONVERSATIONS = [
    # Week 1 - Higher stress
    {"message": "I'm feeling really overwhelmed with work", "emotion": "stress", "confidence": 0.85},
    {"message": "I can't seem to get any sleep lately", "emotion": "anxiety", "confidence": 0.78},
    {"message": "Everything feels too much right now", "emotion": "sadness", "confidence": 0.82},
    {"message": "I'm worried about my upcoming presentation", "emotion": "fear", "confidence": 0.75},
    {"message": "I feel like I'm failing at everything", "emotion": "sadness", "confidence": 0.90},
    
    # Week 2 - Mixed emotions
    {"message": "Had a better day today", "emotion": "neutral", "confidence": 0.70},
    {"message": "Still feeling anxious about things", "emotion": "fear", "confidence": 0.65},
    {"message": "Tried some meditation, it helped a bit", "emotion": "neutral", "confidence": 0.75},
    {"message": "Meeting with friends was nice", "emotion": "joy", "confidence": 0.68},
    {"message": "Back to feeling stressed again", "emotion": "anger", "confidence": 0.72},
    
    # Week 3 - Improvement
    {"message": "Things are looking up", "emotion": "joy", "confidence": 0.80},
    {"message": "I feel more confident today", "emotion": "joy", "confidence": 0.85},
    {"message": "My anxiety is more manageable", "emotion": "neutral", "confidence": 0.78},
    {"message": "I'm proud of my progress", "emotion": "joy", "confidence": 0.88},
    {"message": "Some challenges but handling them better", "emotion": "neutral", "confidence": 0.82},
    
    # Week 4 - Continued progress
    {"message": "Feeling much more balanced", "emotion": "joy", "confidence": 0.90},
    {"message": "I have better coping strategies now", "emotion": "joy", "confidence": 0.87},
    {"message": "Still have difficult moments but they pass", "emotion": "neutral", "confidence": 0.85},
    {"message": "Overall I'm doing much better", "emotion": "joy", "confidence": 0.92},
    {"message": "Thank you for the support", "emotion": "joy", "confidence": 0.95}
]

class DashboardDemo:
    def __init__(self):
        self.analytics_api = "http://localhost:8003/api"
        self.user_id = "demo_user"
    
    def check_services(self):
        """Check if required services are running"""
        print("🔍 Checking service availability...")
        
        # Check Analytics API
        try:
            response = requests.get(f"{self.analytics_api}/health", timeout=5)
            if response.status_code == 200:
                print("✅ Analytics API is running")
                return True
            else:
                print("❌ Analytics API is not responding correctly")
                return False
        except requests.exceptions.RequestException:
            print("❌ Analytics API is not available")
            print("💡 Start it with: python dashboard_api.py")
            return False
    
    def populate_sample_data(self):
        """Populate the database with sample conversation data"""
        print("📊 Populating dashboard with sample data...")
        
        # Create data spanning 4 weeks
        current_time = datetime.now()
        
        for i, conv in enumerate(SAMPLE_CONVERSATIONS):
            # Distribute conversations over 4 weeks
            days_ago = (len(SAMPLE_CONVERSATIONS) - i - 1) * 1.4  # Roughly distribute over 28 days
            timestamp = current_time - timedelta(days=days_ago, hours=random.uniform(0, 24))
            
            # Map emotion names to match our system
            emotion_mapping = {
                'stress': 'sadness',
                'anxiety': 'fear'
            }
            
            emotion = emotion_mapping.get(conv['emotion'], conv['emotion'])
            
            # Create log entry
            log_data = {
                'timestamp': timestamp.isoformat(),
                'user_id': self.user_id,
                'user_message': conv['message'],
                'detected_emotion': emotion,
                'confidence': conv['confidence'],
                'stress_level': self._determine_stress_level(emotion, conv['confidence']),
                'response_type': 'rule_based',
                'session_id': f"session_{timestamp.strftime('%Y%m%d_%H')}"
            }
            
            try:
                response = requests.post(f"{self.analytics_api}/emotions/log", json=log_data)
                if response.status_code == 200:
                    print(f"  ✓ Logged: {conv['message'][:30]}... ({emotion})")
                else:
                    print(f"  ❌ Failed to log: {response.status_code}")
            except requests.exceptions.RequestException as e:
                print(f"  ❌ Request failed: {e}")
            
            time.sleep(0.1)  # Small delay to avoid overwhelming the API
        
        print("✅ Sample data population complete!")
    
    def _determine_stress_level(self, emotion, confidence):
        """Determine stress level based on emotion and confidence"""
        negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
        if emotion in negative_emotions and confidence > 0.7:
            return 'high'
        elif emotion in negative_emotions:
            return 'medium'
        else:
            return 'low'
    
    def test_analytics_endpoints(self):
        """Test all analytics endpoints"""
        print("🧪 Testing analytics endpoints...")
        
        endpoints = [
            ('Summary', f"/analytics/summary/{self.user_id}"),
            ('Timeline', f"/analytics/timeline/{self.user_id}"),
            ('Weekly', f"/analytics/weekly/{self.user_id}"),
            ('Insights', f"/analytics/insights/{self.user_id}")
        ]
        
        for name, endpoint in endpoints:
            try:
                response = requests.get(f"{self.analytics_api}{endpoint}")
                if response.status_code == 200:
                    data = response.json()
                    print(f"  ✅ {name}: {len(str(data))} bytes")
                else:
                    print(f"  ❌ {name}: HTTP {response.status_code}")
            except requests.exceptions.RequestException as e:
                print(f"  ❌ {name}: {e}")
    
    def display_summary(self):
        """Display a summary of the user's progress"""
        print("📊 Mental Health Progress Summary")
        print("=" * 50)
        
        try:
            # Get summary data
            response = requests.get(f"{self.analytics_api}/analytics/summary/{self.user_id}?days=30")
            if response.status_code == 200:
                data = response.json()['data']
                
                print(f"📅 Total Sessions: {data['total_sessions']}")
                print(f"💬 Total Messages: {data['total_messages']}")
                print(f"😟 Stress Index: {data['stress_index']}%")
                print(f"🎯 Average Confidence: {data['average_confidence']}%")
                print(f"📈 Trend: {data['trend'].title()}")
                print(f"📊 Improvement: {data['improvement']}%")
                print(f"😊 Most Frequent Emotion: {data['most_frequent_emotion'].title()}")
                
                print("\\n🎭 Emotion Distribution:")
                for emotion, count in data['emotions'].items():
                    percentage = (count / data['total_messages']) * 100
                    print(f"  {emotion.title()}: {count} messages ({percentage:.1f}%)")
                
            else:
                print("❌ Failed to get summary data")
                
            # Get insights
            response = requests.get(f"{self.analytics_api}/analytics/insights/{self.user_id}?days=30")
            if response.status_code == 200:
                insights = response.json()['insights']
                
                print("\\n💡 Personal Insights:")
                for insight in insights:
                    print(f"  {insight['icon']} {insight['message']}")
            
        except requests.exceptions.RequestException as e:
            print(f"❌ Error getting summary: {e}")
    
    def run_complete_demo(self):
        """Run the complete dashboard demonstration"""
        print("🚀 Mental Health Progress Dashboard - Complete Demo")
        print("=" * 60)
        
        # Step 1: Check services
        if not self.check_services():
            print("\\n❌ Demo cannot proceed - Analytics API is not available")
            print("📝 To run the demo:")
            print("   1. Start Analytics API: python dashboard_api.py")
            print("   2. Run this demo again: python dashboard_demo.py")
            return
        
        print("\\n" + "="*60)
        
        # Step 2: Populate sample data
        self.populate_sample_data()
        
        print("\\n" + "="*60)
        
        # Step 3: Test endpoints
        self.test_analytics_endpoints()
        
        print("\\n" + "="*60)
        
        # Step 4: Display summary
        self.display_summary()
        
        print("\\n" + "="*60)
        print("🎉 Dashboard Demo Complete!")
        print("\\n📋 Next Steps:")
        print("1. 🌐 Open your browser to view the React dashboard")
        print("2. 🤖 Use the APEX chatbot to generate real emotion data")
        print("3. 📈 Watch your progress over time")
        print("4. 📊 Export data for counselor review")
        
        print("\\n🔗 Available Services:")
        print(f"   📊 Analytics API: {self.analytics_api}/health")
        print(f"   🤖 APEX Chatbot: http://localhost:8002")
        print(f"   🌐 Frontend: http://localhost:3000")
        print(f"   🔧 Backend: http://localhost:5000")

if __name__ == "__main__":
    demo = DashboardDemo()
    demo.run_complete_demo()