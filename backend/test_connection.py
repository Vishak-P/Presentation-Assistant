#!/usr/bin/env python3

import requests
import json

def test_backend_connection():
    """Test if backend is running"""
    try:
        response = requests.get('http://localhost:5000/health', timeout=5)
        print(f"Backend Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return True
    except Exception as e:
        print(f"Backend Connection Failed: {e}")
        return False

def test_database_connection():
    """Test database connection"""
    try:
        response = requests.get('http://localhost:5000/_test_db', timeout=10)
        print(f"Database Test Status: {response.status_code}")
        data = response.json()
        print(f"Connected: {data.get('connected')}")
        if data.get('connected'):
            print(f"Database: {data.get('database_name')}")
            print(f"Collections: {data.get('collections', [])}")
        else:
            print(f"Error: {data.get('error')}")
        return data.get('connected', False)
    except Exception as e:
        print(f"Database Test Failed: {e}")
        return False

def test_registration():
    """Test registration endpoint"""
    try:
        test_user = {
            "username": "testuser123",
            "email": "test@example.com",
            "password": "password123",
            "role": "user"
        }
        
        response = requests.post(
            'http://localhost:5000/auth/register',
            json=test_user,
            timeout=10
        )
        
        print(f"Registration Test Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 201:
            print("Registration successful!")
            return True
        else:
            print(f"Registration failed: {response.json()}")
            return False
            
    except Exception as e:
        print(f"Registration Test Failed: {e}")
        return False

if __name__ == "__main__":
    print("Testing Presentation Assistant Connections...\n")
    
    print("1. Testing Backend Connection:")
    backend_ok = test_backend_connection()
    print()
    
    print("2. Testing Database Connection:")
    db_ok = test_database_connection()
    print()
    
    print("3. Testing Registration:")
    reg_ok = test_registration()
    print()
    
    print("Summary:")
    print(f"Backend: {'OK' if backend_ok else 'FAILED'}")
    print(f"Database: {'OK' if db_ok else 'FAILED'}")
    print(f"Registration: {'OK' if reg_ok else 'FAILED'}")