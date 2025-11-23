#!/usr/bin/env python3
"""
Test ChatGPT Integration
Verify that the backend can connect to the ChatGPT service
"""

import requests
import json

def test_chatgpt_integration():
    """Test the complete integration flow"""
    print("🔧 Testing ChatGPT Integration Flow")
    print("=" * 50)
    
    # Test 1: ChatGPT service directly
    print("\n1. Testing ChatGPT Service (Port 8002)")
    try:
        response = requests.post(
            'http://localhost:8002/chat',
            json={'message': 'I feel anxious about work'},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            print("✅ ChatGPT Service: WORKING")
            print(f"   Response: {data.get('response', 'No response')[:100]}...")
            print(f"   Type: {data.get('response_type', 'Unknown')}")
        else:
            print(f"❌ ChatGPT Service: ERROR {response.status_code}")
    except Exception as e:
        print(f"❌ ChatGPT Service: CONNECTION FAILED - {e}")
    
    # Test 2: Backend integration
    print("\n2. Testing Backend Integration (Port 5000)")
    try:
        response = requests.post(
            'http://localhost:5000/api/chat',
            json={'message': 'I feel anxious about work'},
            timeout=15
        )
        if response.status_code == 200:
            data = response.json()
            print("✅ Backend Integration: WORKING")
            print(f"   Response: {data.get('message', 'No message')[:100]}...")
            print(f"   AI Response: {data.get('aiResponse', 'No AI response')[:100]}...")
        else:
            print(f"❌ Backend Integration: ERROR {response.status_code}")
            print(f"   Error: {response.text}")
    except Exception as e:
        print(f"❌ Backend Integration: CONNECTION FAILED - {e}")
    
    # Test 3: Health checks
    print("\n3. Testing Service Health")
    
    # ChatGPT health
    try:
        response = requests.get('http://localhost:8002/health', timeout=5)
        print(f"✅ ChatGPT Health: {response.status_code}")
    except:
        print("❌ ChatGPT Health: FAILED")
    
    # Backend health
    try:
        response = requests.get('http://localhost:5000', timeout=5)
        print(f"✅ Backend Health: {response.status_code}")
    except:
        print("❌ Backend Health: FAILED")
    
    print("\n" + "=" * 50)
    print("🏁 Integration test complete!")

if __name__ == "__main__":
    test_chatgpt_integration()