import sys
import os
sys.path.append(os.path.dirname(__file__))

try:
    from app import create_app
    app = create_app()
    print("App created successfully")
    
    # Test registration route
    with app.test_client() as client:
        test_data = {
            "username": "testuser",
            "email": "test@example.com", 
            "password": "password123",
            "role": "user"
        }
        
        response = client.post('/auth/register', json=test_data)
        print(f"Registration test status: {response.status_code}")
        print(f"Response: {response.get_json()}")
        
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()