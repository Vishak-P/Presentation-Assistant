from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
import base64
import random

simple_transcription_bp = Blueprint('simple_transcription', __name__)

@simple_transcription_bp.route('/transcribe', methods=['POST'])
@jwt_required()
def simple_transcribe():
    """Simple mock transcription for testing"""
    try:
        data = request.get_json()
        
        if not data or 'audio_data' not in data:
            return jsonify({'error': 'No audio data provided'}), 400
        
        # Mock transcription response
        mock_texts = [
            "Hello, this is a test of the presentation system. I am speaking clearly and at a good pace.",
            "Welcome to our presentation today. We will be discussing the key features of our product.",
            "Thank you for your attention. Let me walk you through the main points of this presentation.",
            "Good morning everyone. Today I want to share some important insights about our project.",
            "This is a demonstration of the speech analysis system working with recorded audio."
        ]
        
        transcript = random.choice(mock_texts)
        words = transcript.split()
        duration = len(words) / 2.5  # Assume ~2.5 words per second
        
        return jsonify({
            'text': transcript,
            'segments': [{
                'id': 0,
                'start': 0,
                'end': duration,
                'text': transcript,
                'words': [{'word': word, 'start': i*0.4, 'end': (i+1)*0.4} for i, word in enumerate(words)]
            }],
            'language': 'en',
            'duration': duration,
            'provider': 'mock'
        })
        
    except Exception as e:
        return jsonify({'error': f'Mock transcription failed: {str(e)}'}), 500

@simple_transcription_bp.route('/providers', methods=['GET'])
def get_simple_providers():
    """Get mock provider info"""
    return jsonify({
        'mock': {
            'name': 'Mock Transcription',
            'description': 'Simple mock service for testing',
            'available': True,
            'languages': ['en']
        }
    })

@simple_transcription_bp.route('/test', methods=['POST'])
def test_simple():
    """Test endpoint"""
    return jsonify({
        'status': 'success',
        'provider': 'mock',
        'message': 'Mock transcription service is available'
    })