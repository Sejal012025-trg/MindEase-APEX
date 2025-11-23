#!/usr/bin/env python3
"""
Create Test User for MindEase Login
"""

import requests
import json

def create_test_user():
    """Create a test user for login"""
    backend_url = "http://localhost:5000"
    
    # Test user data
    test_user = {
        "name": "Test User",
        "email": "test@mindease.com",
        "password": "password123",
        "isAnonymous": False
    }
    
    print("🔐 Creating Test User for MindEase")
    print("=" * 40)
    print(f"📧 Email: {test_user['email']}")
    print(f"🔑 Password: {test_user['password']}")
    print("-" * 40)
    
    try:
        # Try to register the test user
        print("📝 Registering test user...")
        register_response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if register_response.status_code == 201:
            data = register_response.json()
            print("✅ Test user registered successfully!")
            print(f"🔗 Token: {data.get('token', '')[:20]}...")
            return True
            
        elif register_response.status_code == 400:
            # User might already exist, try to login
            print("⚠️  User might already exist, testing login...")
            return test_login(test_user)
            
        else:
            print(f"❌ Registration failed: {register_response.status_code}")
            print(f"Response: {register_response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend server on port 5000")
        print("💡 Make sure the backend is running")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_login(user_data):
    """Test login with user credentials"""
    backend_url = "http://localhost:5000"
    
    login_data = {
        "email": user_data["email"],
        "password": user_data["password"]
    }
    
    try:
        print("🔐 Testing login...")
        login_response = requests.post(
            f"{backend_url}/api/auth/login",
            json=login_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if login_response.status_code == 200:
            data = login_response.json()
            print("✅ Login successful!")
            print(f"👤 User: {data.get('user', {}).get('name', '')}")
            print(f"🔗 Token: {data.get('token', '')[:20]}...")
            return True
        else:
            print(f"❌ Login failed: {login_response.status_code}")
            print(f"Response: {login_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Login test error: {e}")
        return False

def create_multiple_test_users():
    """Create multiple test users for testing"""
    backend_url = "http://localhost:5000"
    
    test_users = [
        {
            "name": "Admin User",
            "email": "admin@mindease.com", 
            "password": "admin123",
            "isAnonymous": False
        },
        {
            "name": "Demo User",
            "email": "demo@mindease.com",
            "password": "demo123", 
            "isAnonymous": False
        },
        {
            "name": "Guest User",
            "email": "guest@mindease.com",
            "password": "guest123",
            "isAnonymous": True
        }
    ]
    
    print("\n👥 Creating Multiple Test Users")
    print("=" * 40)
    
    for user in test_users:
        print(f"\n📝 Creating: {user['name']}")
        print(f"   📧 Email: {user['email']}")
        print(f"   🔑 Password: {user['password']}")
        
        try:
            response = requests.post(
                f"{backend_url}/api/auth/register",
                json=user,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 201:
                print("   ✅ Created successfully")
            elif response.status_code == 400:
                print("   ⚠️  Already exists")
            else:
                print(f"   ❌ Failed: {response.status_code}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

if __name__ == "__main__":
    print("🚀 MindEase Login Setup")
    print("Setting up test users for easy login...")
    print()
    
    # Create main test user
    success = create_test_user()
    
    if success:
        print("\n🎉 SUCCESS! You can now login with:")
        print("📧 Email: test@mindease.com")
        print("🔑 Password: password123")
        
        # Create additional test users
        create_multiple_test_users()
        
        print("\n📋 Available Test Users:")
        print("1. test@mindease.com / password123")
        print("2. admin@mindease.com / admin123") 
        print("3. demo@mindease.com / demo123")
        print("4. guest@mindease.com / guest123")
        
        print("\n🌐 Login at:")
        print("   http://localhost:3000")
        print("   http://localhost:3003")
        
    else:
        print("\n🔧 Troubleshooting:")
        print("1. Make sure backend is running on port 5000")
        print("2. Check database connection")
        print("3. Try restarting the backend service")