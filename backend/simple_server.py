#!/usr/bin/env python3
"""
Simplified Flask server for testing authentication
"""
import os
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from extensions import mongo, bcrypt, jwt

def create_simple_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    try:
        mongo.init_app(app)
        print("[OK] MongoDB connected successfully")
    except Exception as e:
        print(f"[ERROR] MongoDB connection failed: {e}")
        
    jwt.init_app(app)
    bcrypt.init_app(app)
    
    # Configure CORS
    CORS(app, 
         origins=['http://localhost:3000', 'http://localhost:3001'],
         supports_credentials=True,
         allow_headers=['Content-Type', 'Authorization'],
         methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
    
    print("[OK] CORS configured")

    # Register auth blueprint
    from routes.auth import auth_bp
    app.register_blueprint(auth_bp, url_prefix='/auth')
    print("[OK] Auth routes registered")
    
    # Register simple transcription API (no dependencies)
    try:
        from routes.simple_transcription import simple_transcription_bp
        app.register_blueprint(simple_transcription_bp, url_prefix='/transcription')
        print("[OK] Simple transcription API registered")
    except Exception as e:
        print(f"[WARNING] Could not register transcription API: {e}")
    
    # Register user profile routes
    try:
        from routes.user_profile import user_profile_bp
        app.register_blueprint(user_profile_bp, url_prefix='/profile')
        print("[OK] User profile API registered")
    except Exception as e:
        print(f"[WARNING] Could not register user profile API: {e}")

    @app.route('/health')
    def health():
        return {"status": "healthy", "message": "Simple server running"}, 200

    @app.route('/_test_db')
    def test_db():
        try:
            db_name = mongo.db.name
            collections = mongo.db.list_collection_names()
            return {
                "connected": True,
                "database_name": db_name,
                "collections": collections
            }, 200
        except Exception as e:
            return {
                "connected": False,
                "error": str(e)
            }, 200

    return app

if __name__ == "__main__":
    app = create_simple_app()
    print("[INFO] Starting simple server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)