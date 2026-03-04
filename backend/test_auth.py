#!/usr/bin/env python3
"""
Simple test script for authentication endpoints
"""
import requests
import json

BASE_URL = "http://localhost:5000"

def test_registration():
    """Test user registration"""
    print("Testing Registration...")
    
    test_user = {
        "username": "testuser123",
        "email": "test@example.com", 
        "password": "password123",
        "role": "user"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=test_user)
        print(f"Registration Status: {response.status_code}")
        print(f"Registration Response: {response.json()}")
        return response.status_code == 201
    except Exception as e:
        print(f"Registration Error: {e}")
        return False

def test_login():
    """Test user login"""
    print("\nTesting Login...")
    
    login_data = {
        "email": "test@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        print(f"Login Status: {response.status_code}")
        print(f"Login Response: {response.json()}")
        
        if response.status_code == 200:
            data = response.json()
            return 'access_token' in data and 'user' in data
        return False
    except Exception as e:
        print(f"Login Error: {e}")
        return False

def test_health():
    """Test health endpoint"""
    print("Testing Health Endpoint...")
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Health Status: {response.status_code}")
        print(f"Health Response: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Health Error: {e}")
        return False

if __name__ == "__main__":
    print("=== Authentication Test Suite ===\n")
    
    # Test health first
    if not test_health():
        print("❌ Backend server is not running!")
        exit(1)
    
    print("✅ Backend server is running\n")
    
    # Test registration
    reg_success = test_registration()
    if reg_success:
        print("✅ Registration successful")
    else:
        print("❌ Registration failed")
    
    # Test login
    login_success = test_login()
    if login_success:
        print("✅ Login successful")
    else:
        print("❌ Login failed")
    
    print(f"\n=== Test Results ===")
    print(f"Registration: {'✅ PASS' if reg_success else '❌ FAIL'}")
    print(f"Login: {'✅ PASS' if login_success else '❌ FAIL'}")