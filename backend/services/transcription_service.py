"""
Real-time transcription service using OpenAI Whisper model
Handles audio streaming, preprocessing, and transcription
"""

import logging
import numpy as np

from services.whisperlive_service import WhisperLiveService
from typing import Optional, Dict
from datetime import datetime

logger = logging.getLogger(__name__)


class TranscriptionService:
    """
    Service for real-time audio transcription using WhisperLive server.
    """
    def __init__(self, model_name: str = "small"):
        self.model_name = model_name
        self.is_initialized = True
        self.whisperlive = WhisperLiveService(model=model_name)

    def transcribe_full_audio(self, audio_bytes: bytes, language: str = "en") -> Dict:
        """
        Transcribe complete audio file at once using WhisperLive.
        """
        try:
            # Save bytes to a temporary file
            import tempfile
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tmp:
                tmp.write(audio_bytes)
                tmp.flush()
                result = self.whisperlive.transcribe_file(tmp.name)
            return {
                'success': True,
                'text': result if isinstance(result, str) else str(result),
                'language': language,
                'segments': [],
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            return {'success': False, 'error': str(e), 'text': ''}

    def get_model_info(self) -> Dict:
        return {
            'model': self.model_name,
            'device': 'whisperlive-server',
            'initialized': self.is_initialized,
            'available_models': ['tiny', 'small', 'base', 'medium', 'large']
        }


class TranscriptionSession:
    """
    Represents a single user's transcription session.
    Maintains state and handles buffering for a specific user.
    """
    
    def __init__(self, session_id: str, service: TranscriptionService):
        """
        Initialize a transcription session.
        
        Args:
            session_id: Unique identifier for this session
            service: Reference to TranscriptionService
        """
        self.session_id = session_id
        self.service = service
        self.audio_buffer = np.array([], dtype=np.float32)
        self.transcript_text = ""
        self.created_at = datetime.now()
        self.is_active = True
    
    def add_audio_chunk(self, audio_bytes: bytes) -> Dict:
        """
        Add and process an audio chunk for this session.
        
        Args:
            audio_bytes: Raw audio bytes
        
        Returns:
            Transcription result
        """
        if not self.is_active:
            return {'success': False, 'error': 'Session is inactive'}
        
        result = self.service.transcribe_chunk(audio_bytes)
        
        if result['success'] and result.get('text'):
            self.transcript_text += " " + result['text']
        
        return result
    
    def close(self):
        """Finalize session and clean up resources."""
        self.is_active = False
        self.audio_buffer = np.array([], dtype=np.float32)
        logger.info(f"Session {self.session_id} closed. Final transcript: {self.transcript_text[:100]}...")


# Global service instance
transcription_service = None

def init_transcription_service(model_name: str = "small") -> TranscriptionService:
    """
    Initialize the global transcription service.
    Call this once at application startup.
    
    Args:
        model_name: Whisper model size to use
    
    Returns:
        TranscriptionService instance
    """
    global transcription_service
    
    if transcription_service is None:
        transcription_service = TranscriptionService(model_name=model_name)
    
    return transcription_service

def get_transcription_service() -> Optional[TranscriptionService]:
    """Get the global transcription service instance."""
    return transcription_service
