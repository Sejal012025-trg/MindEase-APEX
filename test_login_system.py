#!/usr/bin/env python3
"""
Test Frontend Login Process
"""

import requests
import json

def test_frontend_login():
    """Test the complete login flow"""
    print("🔐 Testing MindEase Login Process")
    print("=" * 50)
    
    backend_url = "http://localhost:5000"
    
    # Test credentials
    credentials = {
        "email": "test@mindease.com",
        "password": "password123"
    }
    
    print(f"📧 Testing login with: {credentials['email']}")
    print(f"🔑 Password: {credentials['password']}")
    print("-" * 30)
    
    try:
        # Step 1: Test backend login endpoint
        print("1️⃣ Testing backend login...")
        response = requests.post(
            f"{backend_url}/api/auth/login",
            json=credentials,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Backend login successful!")
            print(f"   👤 User: {data.get('user', {}).get('name')}")
            print(f"   🔗 Token: {data.get('token', '')[:30]}...")
            
            # Step 2: Test token validation
            token = data.get('token')
            if token:
                print("\n2️⃣ Testing token validation...")
                auth_headers = {
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json"
                }
                
                me_response = requests.get(
                    f"{backend_url}/api/auth/me",
                    headers=auth_headers,
                    timeout=10
                )
                
                if me_response.status_code == 200:
                    user_data = me_response.json()
                    print("   ✅ Token validation successful!")
                    print(f"   👤 Authenticated as: {user_data.get('user', {}).get('name')}")
                else:
                    print(f"   ❌ Token validation failed: {me_response.status_code}")
            
            return True
            
        elif response.status_code == 401:
            print("   ❌ Invalid credentials")
            print("   💡 Try these test accounts:")
            print("      📧 test@mindease.com / password123")
            print("      📧 demo@mindease.com / demo123")
            return False
            
        else:
            print(f"   ❌ Login failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend server")
        print("💡 Make sure backend is running on port 5000")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_registration():
    """Test user registration"""
    print("\n📝 Testing User Registration")
    print("-" * 30)
    
    backend_url = "http://localhost:5000"
    
    new_user = {
        "name": "New Test User",
        "email": f"newuser{hash(str(__import__('time').time())) % 10000}@mindease.com",
        "password": "newpass123"
    }
    
    try:
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=new_user,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 201:
            print("✅ Registration successful!")
            data = response.json()
            print(f"👤 Created user: {data.get('user', {}).get('name')}")
            return True
        else:
            print(f"❌ Registration failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False

def show_login_help():
    """Show login help information"""
    print("\n🆘 Login Troubleshooting Guide")
    print("=" * 50)
    print("If you're still experiencing login issues:")
    print()
    print("📋 Quick Test Accounts:")
    print("   📧 test@mindease.com")
    print("   🔑 password123")
    print()
    print("   📧 demo@mindease.com") 
    print("   🔑 demo123")
    print()
    print("🔧 Common Issues & Solutions:")
    print("   1. Wrong email/password → Use test accounts above")
    print("   2. Backend not running → Check port 5000")
    print("   3. Database connection → Restart backend")
    print("   4. Browser cache → Clear localStorage")
    print()
    print("🌐 Access Points:")
    print("   • Original Frontend: http://localhost:3000")
    print("   • Enhanced Frontend: http://localhost:3003")
    print("   • Backend API: http://localhost:5000")

if __name__ == "__main__":
    print("🚀 MindEase Login Diagnostics")
    print()
    
    # Test login process
    login_success = test_frontend_login()
    
    # Test registration
    reg_success = test_registration()
    
    # Show help
    show_login_help()
    
    print(f"\n🎯 Status Summary:")
    print(f"   Login Test: {'✅ PASS' if login_success else '❌ FAIL'}")
    print(f"   Registration Test: {'✅ PASS' if reg_success else '❌ FAIL'}")
    
    if login_success:
        print("\n🎉 Login system is working!")
        print("💡 Use the test accounts to access the system")
    else:
        print("\n🔧 Login system needs attention")
        print("💡 Check backend service and database connection")