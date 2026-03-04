import os
import dns.resolver
from flask import Flask, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO
from config import Config
from extensions import mongo, bcrypt, jwt

# Configure DNS resolver for MongoDB Atlas
dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
dns.resolver.default_resolver.nameservers = ['8.8.8.8', '8.8.4.4']
dns.resolver.default_resolver.timeout = 10
dns.resolver.default_resolver.lifetime = 10

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    if not app.config.get("MONGO_URI"):
        raise RuntimeError("MONGO_URI not set in configuration")

    # Initialize extensions with error handling
    try:
        mongo.init_app(app)
        print("[OK] MongoDB connected successfully")
    except Exception as e:
        print(f"[ERROR] MongoDB connection failed: {e}")
        print("Starting in offline mode...")
        
    jwt.init_app(app)
    bcrypt.init_app(app)
    
    # Configure CORS with explicit headers for development
    CORS(app, 
         origins=['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'],
         supports_credentials=True,
         allow_headers=['Content-Type', 'Authorization'],
         methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
    
    print("[OK] CORS configured for localhost:3000, localhost:3001")

    # Initialize SocketIO for real-time transcription
    global socketio
    socketio = SocketIO(
        app,
        cors_allowed_origins="*",
        async_mode='threading',
        ping_timeout=60,
        ping_interval=25,
    )
    print("[OK] Flask-SocketIO initialized")

    # Register blueprints after initializing extensions
    # Import auth blueprint first (core auth routes). Other route modules may
    # depend on heavy optional libraries (librosa, ML libs). Import them in a
    # best-effort manner so the app can start even if optional deps are missing.
    from routes.auth import auth_bp
    app.register_blueprint(auth_bp, url_prefix='/auth')

    # Import optional blueprints. If their dependencies are missing, log and
    # continue running (those endpoints will be unavailable).
    try:
        from routes.user import user_bp
        app.register_blueprint(user_bp, url_prefix='/user')
    except Exception as e:
        print(f"[WARNING] Could not import user routes: {e}")

    try:
        from routes.admin import admin_bp
        app.register_blueprint(admin_bp, url_prefix='/admin')
    except Exception as e:
        print(f"[WARNING] Could not import admin routes: {e}")

    try:
        from routes.coach import coach_bp
        app.register_blueprint(coach_bp, url_prefix='/')
    except Exception as e:
        print(f"[WARNING] Could not import coach routes: {e}")

    try:
        from routes.presentation_routes import presentation_bp
        app.register_blueprint(presentation_bp, url_prefix='/presentation')
    except Exception as e:
        print(f"[WARNING] Could not import presentation routes: {e}")

    try:
        from routes.sessions import sessions_bp
        app.register_blueprint(sessions_bp, url_prefix='/sessions')
    except Exception as e:
        print(f"[WARNING] Could not import sessions routes: {e}")

    try:
        from routes.practice import practice_bp
        app.register_blueprint(practice_bp, url_prefix='/practice')
    except Exception as e:
        print(f"[WARNING] Could not import practice routes: {e}")

    try:
        from routes.presentation_summary import presentation_summary_bp
        app.register_blueprint(presentation_summary_bp, url_prefix='/presentation')
    except Exception as e:
        print(f"[WARNING] Could not import presentation summary routes: {e}")

    # Initialize Transcription Service
    try:
        from routes.transcription_routes import (
            init_transcription_at_startup,
            register_websocket_handlers,
            transcription_bp
        )
        
        # Register transcription routes (HTTP endpoints)
        app.register_blueprint(transcription_bp, url_prefix='/transcription')
        
        # Initialize transcription service
        init_transcription_at_startup(app)
        
        # Register WebSocket event handlers
        register_websocket_handlers(socketio)
        
        print("[OK] Transcription service initialized")
    except Exception as e:
        print(f"[WARNING] Could not initialize transcription service: {e}")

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
                "error": str(e),
                "message": "Database not available - running in offline mode"
            }, 200

    @app.route('/health')
    def health():
        return {"status": "healthy", "message": "Presentation Assistant backend running"}, 200

    return app

# Create global SocketIO instance
socketio = None

app = create_app()

if __name__ == "__main__":
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(os.path.join(app.config["UPLOAD_FOLDER"], "audio"), exist_ok=True)
    os.makedirs(app.config["ML_MODEL_PATH"], exist_ok=True)
    # Honor environment flag for debug mode to avoid the reloader interfering
    # with requests during development. Set FLASK_DEBUG=1 to enable.
    debug_flag = str(os.environ.get('FLASK_DEBUG', '0')).lower() in ('1', 'true', 'yes')
    
    # Run with SocketIO
    if socketio:
        # Run SocketIO without passing allow_unsafe_werkzeug to avoid
        # incompatibilities with newer Werkzeug/Flask versions.
        # If you need an alternative async worker (eventlet/gevent),
        # install it and set `async_mode` accordingly when initializing
        # SocketIO above.
        try:
            socketio.run(
                app,
                host='0.0.0.0',
                port=5000,
                debug=debug_flag,
                # disable the reloader to avoid duplicate SocketIO threads
                use_reloader=False
            )
        except TypeError as e:
            print(f"[WARNING] socketio.run raised TypeError: {e}. Falling back to simple run without extra kwargs.")
            socketio.run(app, host='0.0.0.0', port=5000, debug=debug_flag)
    else:
        # Fallback to standard Flask server if SocketIO not available
        app.run(host='0.0.0.0', port=5000, debug=debug_flag)
