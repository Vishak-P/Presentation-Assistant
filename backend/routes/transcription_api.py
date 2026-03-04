from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import base64
import tempfile
import os
from services.transcription_manager import transcription_manager

transcription_api_bp = Blueprint('transcription_api', __name__)

@transcription_api_bp.route('/transcribe', methods=['POST'])
@jwt_required()
def transcribe_audio():
    """Transcribe uploaded audio file"""
    try:
        data = request.get_json()
        
        if not data or 'audio_data' not in data:
            return jsonify({'error': 'No audio data provided'}), 400
        
        # Decode base64 audio
        try:
            audio_data = base64.b64decode(data['audio_data'])
        except Exception as e:
            return jsonify({'error': 'Invalid audio data format'}), 400
        
        # Get parameters
        language = data.get('language', 'en')
        provider = data.get('provider', 'whisper')  # 'whisper' or 'google'
        
        # Transcribe audio
        result = transcription_manager.transcribe(
            audio_data=audio_data,
            provider=provider,
            language=language
        )
        
        if 'error' in result:
            return jsonify(result), 500
        
        return jsonify({
            'text': result['text'],
            'segments': result.get('segments', []),
            'language': result.get('language', language),
            'duration': result.get('duration', 0),
            'provider': provider
        })
        
    except Exception as e:
        return jsonify({'error': f'Transcription failed: {str(e)}'}), 500

@transcription_api_bp.route('/transcribe-file', methods=['POST'])
@jwt_required()
def transcribe_file():
    """Transcribe uploaded file"""
    try:
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        file = request.files['audio']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Get parameters
        language = request.form.get('language', 'en')
        provider = request.form.get('provider', 'whisper')
        
        # Save file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
            file.save(temp_file.name)
            temp_path = temp_file.name
        
        try:
            # Transcribe file
            result = transcription_manager.transcribe_file(
                file_path=temp_path,
                provider=provider,
                language=language
            )
            
            if 'error' in result:
                return jsonify(result), 500
            
            return jsonify({
                'text': result['text'],
                'segments': result.get('segments', []),
                'language': result.get('language', language),
                'duration': result.get('duration', 0),
                'provider': provider,
                'filename': file.filename
            })
            
        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                os.unlink(temp_path)
        
    except Exception as e:
        return jsonify({'error': f'File transcription failed: {str(e)}'}), 500

@transcription_api_bp.route('/providers', methods=['GET'])
def get_providers():
    """Get available transcription providers"""
    providers = {
        'whisper': {
            'name': 'Local Whisper',
            'description': 'OpenAI Whisper running locally',
            'available': hasattr(transcription_manager.providers['whisper'], 'model') and 
                        transcription_manager.providers['whisper'].model is not None,
            'languages': ['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko', 'auto']
        },
        'google': {
            'name': 'Google Speech-to-Text',
            'description': 'Google Cloud Speech-to-Text API',
            'available': os.getenv('GOOGLE_APPLICATION_CREDENTIALS') is not None,
            'languages': ['en-US', 'es-ES', 'fr-FR', 'de-DE', 'it-IT', 'pt-PT', 'zh-CN', 'ja-JP', 'ko-KR']
        }
    }
    
    return jsonify(providers)

@transcription_api_bp.route('/test', methods=['POST'])
def test_transcription():
    """Test transcription with sample text"""
    try:
        provider = request.json.get('provider', 'whisper')
        
        # Simple test - just return provider info
        if provider in transcription_manager.providers:
            return jsonify({
                'status': 'success',
                'provider': provider,
                'message': f'{provider} transcription service is available'
            })
        else:
            return jsonify({
                'status': 'error',
                'message': f'Provider {provider} not available'
            }), 400
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Test failed: {str(e)}'
        }), 500