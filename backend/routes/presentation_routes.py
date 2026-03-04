from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import io

from services.whisper_service import whisper_service
from services.presentation_service import presentation_service
from services.analytics_service import analytics_service
from models.filler_detector import filler_detector
from extensions import mongo

presentation_bp = Blueprint('presentation', __name__)

@presentation_bp.route('/upload-presentation', methods=['POST'])
@jwt_required()
def upload_presentation():
    """Upload and process PowerPoint presentation"""
    try:
        user_id = get_jwt_identity()
        
        if 'presentation' not in request.files:
            return jsonify({'error': 'No presentation file provided'}), 400
        
        file = request.files['presentation']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Process presentation
        result = presentation_service.process_presentation(file)
        
        if 'error' in result:
            return jsonify({'error': result['error']}), 400
        
        # Save to database
        db = mongo.db
        presentation_data = {
            'user_id': user_id,
            'filename': file.filename,
            'slides': result['slides'],
            'total_slides': result['total_slides'],
            'total_words': result['total_words'],
            'uploaded_at': datetime.utcnow()
        }
        
        presentation_id = db.presentations.insert_one(presentation_data).inserted_id
        
        return jsonify({
            'presentation_id': str(presentation_id),
            'slides': result['slides'],
            'total_slides': result['total_slides'],
            'total_words': result['total_words']
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@presentation_bp.route('/transcribe-audio', methods=['POST'])
@jwt_required()
def transcribe_audio():
    """Transcribe audio and detect filler words"""
    try:
        user_id = get_jwt_identity()
        
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        audio_file = request.files['audio']
        audio_data = audio_file.read()
        
        # Transcribe using Whisper
        transcription_result = whisper_service.transcribe_audio(audio_data)
        
        if 'error' in transcription_result:
            return jsonify({'error': transcription_result['error']}), 400
        
        transcript = transcription_result['text']
        segments = transcription_result['segments']
        
        # Detect filler words
        filler_positions = filler_detector.detect_fillers_in_transcript(transcript)
        
        # Get word timestamps
        word_timestamps = whisper_service.get_word_timestamps(segments)
        
        return jsonify({
            'transcript': transcript,
            'segments': segments,
            'filler_positions': filler_positions,
            'word_timestamps': word_timestamps,
            'language': transcription_result['language']
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@presentation_bp.route('/analyze-session', methods=['POST'])
@jwt_required()
def analyze_session():
    """Analyze presentation session and generate metrics"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        transcript = data.get('transcript', '')
        duration = data.get('duration', 0)
        filler_positions = data.get('filler_positions', [])
        presentation_id = data.get('presentation_id')
        
        # Calculate speech metrics
        metrics = analytics_service.calculate_speech_metrics(
            transcript, duration, filler_positions
        )
        
        # Save session to database
        db = mongo.db
        session_data = {
            'user_id': user_id,
            'presentation_id': presentation_id,
            'transcript': transcript,
            'duration': duration,
            'filler_positions': filler_positions,
            'metrics': metrics,
            'timestamp': datetime.utcnow()
        }
        
        session_id = db.presentation_sessions.insert_one(session_data).inserted_id
        
        return jsonify({
            'session_id': str(session_id),
            'metrics': metrics
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@presentation_bp.route('/user-progress', methods=['GET'])
@jwt_required()
def get_user_progress():
    """Get user's presentation progress and analytics"""
    try:
        user_id = get_jwt_identity()
        db = mongo.db
        
        # Get user's sessions
        sessions = list(db.presentation_sessions.find(
            {'user_id': user_id},
            {'_id': 0, 'transcript': 0}  # Exclude large fields
        ).sort('timestamp', -1))
        
        # Convert ObjectId to string and datetime to ISO format
        for session in sessions:
            if 'timestamp' in session:
                session['timestamp'] = session['timestamp'].isoformat()
        
        # Analyze progress
        progress = analytics_service.analyze_session_progress(sessions)
        
        return jsonify({
            'progress': progress,
            'recent_sessions': sessions[:10]  # Last 10 sessions
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@presentation_bp.route('/presentations', methods=['GET'])
@jwt_required()
def get_user_presentations():
    """Get user's uploaded presentations"""
    try:
        user_id = get_jwt_identity()
        db = mongo.db
        
        presentations = list(db.presentations.find(
            {'user_id': user_id},
            {'slides.full_text': 0}  # Exclude large text content
        ).sort('uploaded_at', -1))
        
        # Convert ObjectId to string and datetime to ISO format
        for presentation in presentations:
            presentation['_id'] = str(presentation['_id'])
            if 'uploaded_at' in presentation:
                presentation['uploaded_at'] = presentation['uploaded_at'].isoformat()
        
        return jsonify({'presentations': presentations})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500