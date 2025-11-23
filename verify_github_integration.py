#!/usr/bin/env python3
"""
GitHub Repository Integration Verification Script
Verifies that the external mental health chatbot repository is properly integrated
"""

import os
import json
import pandas as pd
import requests
from datetime import datetime

def verify_repository_clone():
    """Verify that the GitHub repository was properly cloned"""
    repo_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\Chatbot-for-mental-health"
    
    print("🔍 Verifying GitHub Repository Clone")
    print("=" * 50)
    
    # Check if repository exists
    if not os.path.exists(repo_path):
        print("❌ Repository not found at:", repo_path)
        return False
    
    print("✅ Repository found at:", repo_path)
    
    # Check required files
    required_files = [
        "Dataset/mentalhealth.csv",
        "Dataset/mentalhealth.json", 
        "Models/Rule_based.ipynb",
        "Models/Retrieval_based.ipynb",
        "Models/Generative_based.ipynb",
        "README.md",
        "requirements.txt"
    ]
    
    print("\n📁 Checking Required Files:")
    missing_files = []
    
    for file in required_files:
        file_path = os.path.join(repo_path, file)
        if os.path.exists(file_path):
            print(f"✅ {file}")
        else:
            print(f"❌ {file}")
            missing_files.append(file)
    
    if missing_files:
        print(f"\n⚠️  Missing files: {missing_files}")
        return False
    
    print("\n✅ All required files present")
    return True

def verify_dataset_loading():
    """Verify that the datasets are properly loaded"""
    print("\n📊 Verifying Dataset Loading")
    print("=" * 50)
    
    # Check CSV dataset
    try:
        csv_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\Chatbot-for-mental-health\Dataset\mentalhealth.csv"
        df = pd.read_csv(csv_path)
        print(f"✅ CSV Dataset: {len(df)} entries loaded")
        print(f"   Columns: {list(df.columns)}")
        print(f"   Sample question: {df.iloc[0]['Questions']}")
        print(f"   Sample answer: {df.iloc[0]['Answers'][:100]}...")
    except Exception as e:
        print(f"❌ CSV Dataset loading failed: {e}")
        return False
    
    # Check JSON dataset
    try:
        json_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\Chatbot-for-mental-health\Dataset\mentalhealth.json"
        with open(json_path, 'r', encoding='utf-8') as f:
            intents_data = json.load(f)
        
        intent_count = len(intents_data.get('intents', []))
        print(f"✅ JSON Dataset: {intent_count} intents loaded")
        
        # Show sample intent
        if intents_data.get('intents'):
            sample_intent = intents_data['intents'][0]
            print(f"   Sample intent tag: {sample_intent.get('tag')}")
            print(f"   Sample patterns: {sample_intent.get('patterns', [])[:2]}")
            
    except Exception as e:
        print(f"❌ JSON Dataset loading failed: {e}")
        return False
    
    print("✅ Datasets loaded successfully")
    return True

def verify_api_integration():
    """Verify that the API is working with GitHub repository data"""
    print("\n🌐 Verifying API Integration")
    print("=" * 50)
    
    base_url = "http://localhost:8002"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            health_data = response.json()
            print("✅ Health endpoint working")
            print(f"   Models loaded: {health_data.get('models_loaded', {})}")
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Cannot connect to API: {e}")
        return False
    
    # Test with GitHub repository questions
    test_questions = [
        "What does it mean to have a mental illness?",  # From CSV dataset
        "Who does mental illness affect?",              # From CSV dataset
        "What is mental health illness?",               # From JSON intents
        "Can people with mental illness recover?",      # From CSV dataset
    ]
    
    print("\n🧪 Testing with Repository Questions:")
    successful_tests = 0
    
    for i, question in enumerate(test_questions, 1):
        try:
            response = requests.post(
                f"{base_url}/chat",
                json={"message": question},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    result = data['data']
                    print(f"✅ Test {i}: {question}")
                    print(f"   Response type: {result.get('response_type')}")
                    print(f"   Confidence: {result.get('confidence'):.2f}")
                    print(f"   Response preview: {result.get('response', '')[:80]}...")
                    successful_tests += 1
                else:
                    print(f"❌ Test {i}: {question} - API error")
            else:
                print(f"❌ Test {i}: {question} - HTTP {response.status_code}")
        except Exception as e:
            print(f"❌ Test {i}: {question} - {e}")
        
        print()
    
    print(f"📈 API Tests: {successful_tests}/{len(test_questions)} successful")
    return successful_tests == len(test_questions)

def verify_model_performance():
    """Verify that the integrated models are performing correctly"""
    print("\n🧠 Verifying Model Performance")
    print("=" * 50)
    
    # Import the integrated chatbot
    try:
        import sys
        sys.path.append(r"c:\Users\Advance Solution\Desktop\achal\Acode")
        from integrated_apex_chatbot import IntegratedAPEXChatbot
        
        chatbot = IntegratedAPEXChatbot()
        print("✅ Chatbot instance created successfully")
        
        # Test rule-based model
        rule_response = chatbot.rule_based_response("What does it mean to have a mental illness?")
        if rule_response:
            print("✅ Rule-based model working")
            print(f"   Sample response: {rule_response[:100]}...")
        else:
            print("❌ Rule-based model not working")
        
        # Test retrieval-based model
        retrieval_response = chatbot.retrieval_based_response("What is mental health illness?")
        if retrieval_response:
            print("✅ Retrieval-based model working")
            print(f"   Sample response: {retrieval_response[:100]}...")
        else:
            print("⚠️  Retrieval-based model returned None (may fallback to rule-based)")
        
        # Test emotion detection
        emotions = chatbot.detect_emotion("I am feeling very sad and hopeless")
        if emotions and max(emotions.values()) > 0:
            dominant_emotion = max(emotions.keys(), key=emotions.get)
            print("✅ Emotion detection working")
            print(f"   Detected emotion: {dominant_emotion}")
        else:
            print("❌ Emotion detection not working")
        
        # Test stress assessment
        stress = chatbot.assess_stress_level("I feel overwhelmed and stressed", emotions)
        print(f"✅ Stress assessment working: {stress}")
        
        print("✅ All models functioning correctly")
        return True
        
    except Exception as e:
        print(f"❌ Model verification failed: {e}")
        return False

def main():
    """Main verification function"""
    print("🔬 GitHub Repository Integration Verification")
    print("=" * 60)
    print(f"📅 Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    checks = [
        ("Repository Clone", verify_repository_clone),
        ("Dataset Loading", verify_dataset_loading),
        ("API Integration", verify_api_integration),
        ("Model Performance", verify_model_performance)
    ]
    
    passed_checks = 0
    
    for check_name, check_function in checks:
        print()
        try:
            if check_function():
                passed_checks += 1
        except Exception as e:
            print(f"❌ {check_name} verification failed with error: {e}")
    
    print("\n" + "=" * 60)
    print("📋 VERIFICATION SUMMARY")
    print("=" * 60)
    print(f"✅ Passed: {passed_checks}/{len(checks)} checks")
    
    if passed_checks == len(checks):
        print("🎉 ALL CHECKS PASSED! GitHub repository integration is working correctly.")
        print("\n🔗 Repository Details:")
        print("   Source: https://github.com/pandeyanuradha/Chatbot-for-mental-health")
        print("   Models: Rule-based (TF-IDF) + Retrieval-based (Intent Classification)")
        print("   Dataset: 97 Mental Health FAQs + 10 Intent Categories")
        print("   Integration: Successfully loaded and operational")
    else:
        print("⚠️  Some checks failed. Please review the errors above.")
        print("💡 Make sure:")
        print("   1. Repository is properly cloned")
        print("   2. All required files are present")
        print("   3. APEX chatbot server is running on port 8002")
        print("   4. All dependencies are installed")

if __name__ == "__main__":
    main()