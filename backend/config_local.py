import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-change-in-production'
    
    # Use local MongoDB or fallback to in-memory storage
    MONGO_URI = os.environ.get('MONGO_URI') or 'mongodb://localhost:27017/ailanguagepro'
    
    # File upload settings
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size
    
    # ML model path
    ML_MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
    
    # JWT settings
    JWT_ACCESS_TOKEN_EXPIRES = False  # For development