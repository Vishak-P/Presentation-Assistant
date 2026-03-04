"""
WebSocket routes for real-time audio transcription
Handles streaming audio input and returns transcription results incrementally
"""

from flask import Blueprint, request, jsonify
from flask_socketio import emit, join_room, leave_room, disconnect
import base64
import logging
from datetime import datetime
from services.transcription_service import (
    get_transcription_service, 
    TranscriptionSession,
    init_transcription_service
)

logger = logging.getLogger(__name__)

# Blueprint for HTTP transcription endpoints
transcription_bp = Blueprint("transcription", __name__)

# Store active sessions (in production, use Redis or database)
active_sessions = {}


# ============================================================================
# HTTP ENDPOINTS - for file upload and batch transcription
# ============================================================================

@transcription_bp.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """
    Upload audio file for full transcription.
    
    Request JSON:
    {
        "audio_data": "base64_encoded_audio",
        "language": "en",  # optional
        "audio_format": "wav"  # optional
    }
    
    Returns:
    {
        "success": true,
        "text": "transcribed text",
        "language": "en",
        "segments": [...],
        "timestamp": "2025-01-11T10:30:00"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'audio_data' not in data:
            return jsonify({'success': False, 'error': 'Missing audio_data'}), 400
        
        # Decode base64 audio
        try:
            audio_bytes = base64.b64decode(data['audio_data'])
        except Exception as e:
            logger.error(f"Failed to decode audio data: {e}")
            return jsonify({'success': False, 'error': 'Invalid audio encoding'}), 400
        
        language = data.get('language', 'en')
        
        # Get transcription service
        service = get_transcription_service()
        if not service or not service.is_initialized:
            return jsonify({
                'success': False, 
                'error': 'Transcription service not initialized'
            }), 503
        
        # Perform transcription
        result = service.transcribe_full_audio(audio_bytes, language=language)
        
        return jsonify(result), 200 if result.get('success') else 400
    
    except Exception as e:
        logger.error(f"Transcription endpoint error: {e}", exc_info=True)
        return jsonify({'success': False, 'error': str(e)}), 500


@transcription_bp.route('/transcribe/status/<session_id>', methods=['GET'])
def get_transcription_status(session_id):
    """
    Get the current transcription status for a session.
    
    Returns:
    {
        "session_id": "xxx",
        "is_active": true,
        "transcript": "current transcribed text",
        "created_at": "2025-01-11T10:30:00"
    }
    """
    if session_id not in active_sessions:
        return jsonify({'success': False, 'error': 'Session not found'}), 404
    
    session = active_sessions[session_id]
    
    return jsonify({
        'success': True,
        'session_id': session_id,
        'is_active': session.is_active,
        'transcript': session.transcript_text,
        'created_at': session.created_at.isoformat()
    }), 200


@transcription_bp.route('/model/info', methods=['GET'])
def get_model_info():
    """Get information about the loaded transcription model."""
    service = get_transcription_service()
    
    if not service:
        return jsonify({
            'success': False,
            'error': 'Transcription service not initialized'
        }), 503
    
    return jsonify(service.get_model_info()), 200


# ============================================================================
# WEBSOCKET EVENTS - for real-time streaming transcription
# ============================================================================

def register_websocket_handlers(socketio):
    """
    Register WebSocket event handlers for real-time transcription.
    
    Call this in your Flask app initialization:
        socketio = SocketIO(app)
        register_websocket_handlers(socketio)
    
    WebSocket Events:
    - 'start_transcription': Begin a new transcription session
    - 'audio_chunk': Send audio data for processing
    - 'stop_transcription': End the current session
    """
    
    @socketio.on('connect')
    def handle_connect():
        """Handle client connection."""
        logger.info(f"Client connected: {request.sid}")
        emit('connection_response', {
            'status': 'connected',
            'message': 'Connected to transcription service',
            'session_id': request.sid
        })
    
    
    @socketio.on('disconnect')
    def handle_disconnect():
        """Handle client disconnection and cleanup."""
        logger.info(f"Client disconnected: {request.sid}")
        
        # Clean up session
        if request.sid in active_sessions:
            session = active_sessions[request.sid]
            session.close()
            del active_sessions[request.sid]
    
    
    @socketio.on('start_transcription')
    def handle_start_transcription(data):
        """
        Start a new transcription session.
        
        Expected data:
        {
            "language": "en",  # optional, default: "en"
            "session_name": "My Session"  # optional
        }
        
        Returns:
        {
            "status": "started",
            "session_id": "xxx",
            "language": "en"
        }
        """
        try:
            service = get_transcription_service()
            
            if not service or not service.is_initialized:
                emit('transcription_error', {
                    'error': 'Transcription service not available',
                    'severity': 'fatal'
                })
                return
            
            # Create new session
            session = TranscriptionSession(request.sid, service)
            active_sessions[request.sid] = session
            
            language = data.get('language', 'en') if data else 'en'
            session_name = data.get('session_name', '') if data else ''
            
            logger.info(f"Started transcription session: {request.sid} (lang: {language})")
            
            emit('transcription_started', {
                'status': 'started',
                'session_id': request.sid,
                'language': language,
                'session_name': session_name,
                'timestamp': datetime.now().isoformat()
            })
        
        except Exception as e:
            logger.error(f"Error starting transcription: {e}", exc_info=True)
            emit('transcription_error', {
                'error': str(e),
                'severity': 'error'
            })
    
    
    @socketio.on('audio_chunk')
    def handle_audio_chunk(data):
        """
        Process an audio chunk and return partial transcription.
        
        Expected data:
        {
            "audio_data": "base64_encoded_audio_chunk",
            "format": "wav",  # optional
            "sample_rate": 16000  # optional
        }
        
        Emits:
        {
            'status': 'processing',
            'text': 'partial transcription',
            'partial': true,
            'timestamp': 'ISO timestamp'
        }
        OR
        {
            'status': 'complete',
            'text': 'complete transcription of chunk',
            'partial': false,
            'timestamp': 'ISO timestamp'
        }
        """
        try:
            # Get the session
            if request.sid not in active_sessions:
                emit('transcription_error', {
                    'error': 'No active transcription session',
                    'severity': 'error'
                })
                return
            
            session = active_sessions[request.sid]
            
            if not data or 'audio_data' not in data:
                emit('transcription_error', {
                    'error': 'Missing audio_data in request',
                    'severity': 'warning'
                })
                return
            
            # Decode base64 audio
            try:
                audio_bytes = base64.b64decode(data['audio_data'])
            except Exception as e:
                logger.error(f"Failed to decode audio: {e}")
                emit('transcription_error', {
                    'error': 'Invalid audio encoding',
                    'severity': 'error'
                })
                return
            
            # Process audio chunk
            result = session.add_audio_chunk(audio_bytes)
            
            if not result.get('success'):
                emit('transcription_error', {
                    'error': result.get('error', 'Unknown error'),
                    'severity': 'error'
                })
                return
            
            # Emit transcription result
            emit('transcription_result', {
                'status': 'complete' if not result.get('partial') else 'processing',
                'text': result.get('text', ''),
                'partial': result.get('partial', True),
                'full_transcript': session.transcript_text.strip(),
                'timestamp': result.get('timestamp', datetime.now().isoformat()),
                'confidence': result.get('confidence')
            })
        
        except Exception as e:
            logger.error(f"Error processing audio chunk: {e}", exc_info=True)
            emit('transcription_error', {
                'error': f'Processing error: {str(e)}',
                'severity': 'error'
            })
    
    
    @socketio.on('stop_transcription')
    def handle_stop_transcription(data=None):
        """
        Stop the current transcription session and return final transcript.
        
        Returns:
        {
            "status": "stopped",
            "session_id": "xxx",
            "final_transcript": "complete transcribed text",
            "duration": 12.5
        }
        """
        try:
            if request.sid not in active_sessions:
                emit('transcription_error', {
                    'error': 'No active session',
                    'severity': 'warning'
                })
                return
            
            session = active_sessions[request.sid]
            
            duration = (datetime.now() - session.created_at).total_seconds()
            final_transcript = session.transcript_text.strip()
            
            # Close session
            session.close()
            del active_sessions[request.sid]
            
            logger.info(f"Stopped transcription session: {request.sid}")
            
            emit('transcription_stopped', {
                'status': 'stopped',
                'session_id': request.sid,
                'final_transcript': final_transcript,
                'duration': duration,
                'word_count': len(final_transcript.split()),
                'timestamp': datetime.now().isoformat()
            })
        
        except Exception as e:
            logger.error(f"Error stopping transcription: {e}", exc_info=True)
            emit('transcription_error', {
                'error': str(e),
                'severity': 'error'
            })
    
    
    @socketio.on('get_session_info')
    def handle_get_session_info():
        """Get current session information."""
        if request.sid not in active_sessions:
            emit('session_info', {'error': 'No active session'})
            return
        
        session = active_sessions[request.sid]
        
        emit('session_info', {
            'session_id': request.sid,
            'is_active': session.is_active,
            'transcript': session.transcript_text.strip(),
            'duration': (datetime.now() - session.created_at).total_seconds(),
            'created_at': session.created_at.isoformat()
        })


# Helper function to initialize service at app startup
def init_transcription_at_startup(app):
    """
    Initialize transcription service when Flask app starts.
    
    Usage in your Flask app:
        from services.transcription_service import init_transcription_service
        from routes.transcription_routes import init_transcription_at_startup
        
        app = Flask(__name__)
        init_transcription_at_startup(app)
    """
    with app.app_context():
        try:
            service = init_transcription_service(model_name='small')
            if service.is_initialized:
                logger.info("Transcription service initialized successfully")
            else:
                logger.warning("Transcription service initialization failed")
        except Exception as e:
            logger.error(f"Failed to initialize transcription: {e}")
