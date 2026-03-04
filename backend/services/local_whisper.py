import os
import tempfile
import numpy as np
import whisper
from pydub import AudioSegment

class LocalWhisperService:
    def __init__(self, model_size='base'):
        """Initialize Whisper model
        
        Args:
            model_size: 'tiny', 'base', 'small', 'medium', 'large'
        """
        try:
            print(f"[Whisper] Loading {model_size} model...")
            self.model = whisper.load_model(model_size)
            print(f"[Whisper] Model loaded successfully")
        except Exception as e:
            print(f"[Whisper] Failed to load model: {e}")
            self.model = None
    
    def transcribe_audio(self, audio_data, language=None):
        """Transcribe audio using local Whisper model"""
        if not self.model:
            return {
                'error': 'Whisper model not loaded',
                'text': '',
                'segments': [],
                'language': 'en'
            }
        
        try:
            # Save audio data to temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
                temp_file.write(audio_data)
                temp_path = temp_file.name
            
            # Transcribe with Whisper
            result = self.model.transcribe(
                temp_path,
                language=language,
                word_timestamps=True,
                verbose=False
            )
            
            # Clean up temp file
            os.unlink(temp_path)
            
            # Process segments
            segments = []
            for segment in result.get('segments', []):
                segments.append({
                    'id': segment.get('id'),
                    'start': segment.get('start'),
                    'end': segment.get('end'),
                    'text': segment.get('text', '').strip(),
                    'words': segment.get('words', [])
                })
            
            return {
                'text': result.get('text', '').strip(),
                'segments': segments,
                'language': result.get('language', 'en'),
                'duration': result.get('duration', 0)
            }
            
        except Exception as e:
            return {
                'error': f'Whisper transcription failed: {str(e)}',
                'text': '',
                'segments': [],
                'language': language or 'en'
            }
    
    def transcribe_file(self, file_path, language=None):
        """Transcribe audio file directly"""
        if not self.model:
            return {
                'error': 'Whisper model not loaded',
                'text': '',
                'segments': [],
                'language': 'en'
            }
        
        try:
            result = self.model.transcribe(
                file_path,
                language=language,
                word_timestamps=True,
                verbose=False
            )
            
            segments = []
            for segment in result.get('segments', []):
                segments.append({
                    'id': segment.get('id'),
                    'start': segment.get('start'),
                    'end': segment.get('end'),
                    'text': segment.get('text', '').strip(),
                    'words': segment.get('words', [])
                })
            
            return {
                'text': result.get('text', '').strip(),
                'segments': segments,
                'language': result.get('language', 'en'),
                'duration': result.get('duration', 0)
            }
            
        except Exception as e:
            return {
                'error': f'Whisper transcription failed: {str(e)}',
                'text': '',
                'segments': [],
                'language': language or 'en'
            }
    
    def convert_audio_format(self, audio_data, target_format='wav'):
        """Convert audio to format suitable for Whisper"""
        try:
            with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as input_file:
                input_file.write(audio_data)
                input_path = input_file.name
            
            # Load and convert audio
            audio = AudioSegment.from_file(input_path)
            
            # Convert to mono, 16kHz (Whisper's preferred format)
            audio = audio.set_channels(1).set_frame_rate(16000)
            
            # Export to WAV
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as output_file:
                output_path = output_file.name
            
            audio.export(output_path, format='wav')
            
            # Read converted audio
            with open(output_path, 'rb') as f:
                converted_data = f.read()
            
            # Clean up
            os.unlink(input_path)
            os.unlink(output_path)
            
            return converted_data
            
        except Exception as e:
            print(f"[Whisper] Audio conversion failed: {e}")
            return audio_data

# Global instance
local_whisper = LocalWhisperService(model_size='base')