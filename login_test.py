"""
Login Test Script - Debugging MindEase Authentication Issues
"""
import requests
import json

# Backend URL
BASE_URL = "http://localhost:5000/api"

def test_login_flow():
    print("🔐 MindEase Login Debugging Tool")
    print("=" * 50)
    
    # Test credentials
    test_accounts = [
        {"email": "test@apex.com", "password": "apex123", "name": "Test User"},
        {"email": "demo@apex.com", "password": "demo123", "name": "Demo User"},
        {"email": "admin@mindease.com", "password": "admin123", "name": "Admin User"},
        {"email": "test@example.com", "password": "password123", "name": "Example User"}
    ]
    
    # Check backend connection
    try:
        response = requests.get(f"{BASE_URL}/../health", timeout=5)
        print("✅ Backend connection: OK")
    except Exception as e:
        print(f"❌ Backend connection failed: {e}")
        print("Make sure backend is running on port 5000")
        return False
    
    print("\n🧪 Testing login for each account...")
    
    working_accounts = []
    
    for account in test_accounts:
        email = account["email"]
        password = account["password"]
        name = account["name"]
        
        print(f"\n📧 Testing: {email}")
        
        # Try login first
        try:
            login_response = requests.post(f"{BASE_URL}/auth/login", 
                                         json={"email": email, "password": password},
                                         timeout=10)
            
            if login_response.status_code == 200:
                data = login_response.json()
                if data.get("success"):
                    print(f"✅ Login successful for {email}")
                    working_accounts.append(account)
                    continue
                else:
                    print(f"❌ Login failed: {data.get('message', 'Unknown error')}")
            else:
                print(f"❌ Login failed with status {login_response.status_code}")
                
        except Exception as e:
            print(f"❌ Login request failed: {e}")
        
        # If login failed, try registering
        print(f"   🔄 Trying to register {email}...")
        try:
            register_response = requests.post(f"{BASE_URL}/auth/register",
                                            json={"name": name, "email": email, "password": password},
                                            timeout=10)
            
            if register_response.status_code == 200:
                data = register_response.json()
                if data.get("success"):
                    print(f"   ✅ Registration successful for {email}")
                    print(f"   🔄 Now testing login...")
                    
                    # Try login again after registration
                    login_response = requests.post(f"{BASE_URL}/auth/login",
                                                 json={"email": email, "password": password},
                                                 timeout=10)
                    
                    if login_response.status_code == 200:
                        login_data = login_response.json()
                        if login_data.get("success"):
                            print(f"   ✅ Login after registration successful!")
                            working_accounts.append(account)
                        else:
                            print(f"   ❌ Login after registration failed: {login_data.get('message')}")
                    else:
                        print(f"   ❌ Login after registration failed with status {login_response.status_code}")
                else:
                    print(f"   ❌ Registration failed: {data.get('message', 'Unknown error')}")
            else:
                register_data = register_response.json()
                if "already exists" in register_data.get('message', '').lower():
                    print(f"   ℹ️ User already exists - password might be different")
                else:
                    print(f"   ❌ Registration failed: {register_data.get('message', 'Unknown error')}")
                    
        except Exception as e:
            print(f"   ❌ Registration request failed: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 SUMMARY - Working Login Credentials:")
    print("=" * 50)
    
    if working_accounts:
        for account in working_accounts:
            print(f"✅ Email: {account['email']}")
            print(f"   Password: {account['password']}")
            print(f"   Name: {account['name']}")
            print()
    else:
        print("❌ No working accounts found!")
        print("\n🔧 Troubleshooting steps:")
        print("1. Make sure backend is running on port 5000")
        print("2. Check MongoDB connection")
        print("3. Try registering a completely new account")
        print("4. Check browser network tab for detailed errors")
    
    return len(working_accounts) > 0

if __name__ == "__main__":
    test_login_flow()