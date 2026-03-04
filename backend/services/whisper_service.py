import tempfile
import os
import speech_recognition as sr
from pydub import AudioSegment

class WhisperTranscriptionService:
    def __init__(self):
        """Initialize speech recognition"""
        self.recognizer = sr.Recognizer()
        
    def transcribe_audio(self, audio_data, language=None):
        """Transcribe audio data using speech recognition"""
        try:
            # Create temporary file for audio
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
                temp_file.write(audio_data)
                temp_path = temp_file.name
            
            # Load audio file
            with sr.AudioFile(temp_path) as source:
                audio = self.recognizer.record(source)
            
            # Transcribe using Google Speech Recognition
            text = self.recognizer.recognize_google(audio, language=language)
            
            # Clean up temporary file
            os.unlink(temp_path)
            
            return {
                'text': text,
                'segments': [{'text': text, 'start': 0, 'end': 1}],
                'language': language or 'en'
            }
            
        except Exception as e:
            return {
                'error': str(e),
                'text': '',
                'segments': [],
                'language': 'en'
            }
    
    def transcribe_file(self, file_path, language=None):
        """Transcribe audio file using speech recognition"""
        try:
            with sr.AudioFile(file_path) as source:
                audio = self.recognizer.record(source)
            
            text = self.recognizer.recognize_google(audio, language=language)
            
            return {
                'text': text,
                'segments': [{'text': text, 'start': 0, 'end': 1}],
                'language': language or 'en'
            }
            
        except Exception as e:
            return {
                'error': str(e),
                'text': '',
                'segments': [],
                'language': 'en'
            }
    
    def get_word_timestamps(self, segments):
        """Extract word-level timestamps from segments"""
        words_with_timestamps = []
        
        for segment in segments:
            text = segment.get('text', '')
            words = text.split()
            duration = segment.get('end', 1) - segment.get('start', 0)
            word_duration = duration / len(words) if words else 0
            
            for i, word in enumerate(words):
                start_time = segment.get('start', 0) + (i * word_duration)
                end_time = start_time + word_duration
                words_with_timestamps.append({
                    'word': word.strip(),
                    'start': start_time,
                    'end': end_time,
                    'confidence': 1.0
                })
        
        return words_with_timestamps

# Global instance
whisper_service = WhisperTranscriptionService()