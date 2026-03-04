#!/usr/bin/env python
"""Test the full registration and login flow"""

from app import create_app
import json

def test_registration_flow():
    app = create_app()
    client = app.test_client()
    
    # Test data
    test_user = {
        'username': 'testflow_' + str(int(__import__('time').time())),
        'email': f'testflow_{int(__import__("time").time())}@example.com',
        'password': 'password123',
        'role': 'user'
    }
    
    print("\n" + "="*60)
    print("TESTING REGISTRATION FLOW")
    print("="*60)
    
    # Step 1: Register
    print("\n[STEP 1] Attempting registration...")
    print(f"  Username: {test_user['username']}")
    print(f"  Email: {test_user['email']}")
    
    reg_response = client.post('/auth/register', 
        json={
            'username': test_user['username'],
            'email': test_user['email'],
            'password': test_user['password'],
            'role': test_user['role']
        },
        content_type='application/json'
    )
    
    print(f"  Status: {reg_response.status_code}")
    print(f"  Response: {reg_response.get_data(as_text=True)}")
    
    if reg_response.status_code != 201:
        print(f"\n❌ REGISTRATION FAILED!")
        return False
    
    # Parse registration response
    try:
        reg_data = json.loads(reg_response.get_data(as_text=True))
        print(f"  Parsed Response: {reg_data}")
    except Exception as e:
        print(f"❌ Failed to parse registration response: {e}")
        return False
    
    # Step 2: Login immediately after registration
    print("\n[STEP 2] Attempting login after registration...")
    print(f"  Email: {test_user['email']}")
    print(f"  Password: {test_user['password']}")
    
    login_response = client.post('/auth/login',
        json={
            'email': test_user['email'],
            'password': test_user['password']
        },
        content_type='application/json'
    )
    
    print(f"  Status: {login_response.status_code}")
    print(f"  Response: {login_response.get_data(as_text=True)}")
    
    if login_response.status_code != 200:
        print(f"\n❌ LOGIN FAILED!")
        return False
    
    # Parse login response
    try:
        login_data = json.loads(login_response.get_data(as_text=True))
        print(f"  Parsed Response Keys: {login_data.keys()}")
        
        if 'access_token' not in login_data:
            print(f"❌ Missing 'access_token' in login response!")
            return False
        
        if 'user' not in login_data:
            print(f"❌ Missing 'user' in login response!")
            return False
            
        print(f"  Access Token: {login_data['access_token'][:20]}...")
        print(f"  User: {login_data['user']}")
        
    except Exception as e:
        print(f"❌ Failed to parse login response: {e}")
        return False
    
    print("\n" + "="*60)
    print("✅ FULL REGISTRATION & LOGIN FLOW SUCCESSFUL!")
    print("="*60)
    return True

if __name__ == '__main__':
    success = test_registration_flow()
    exit(0 if success else 1)
