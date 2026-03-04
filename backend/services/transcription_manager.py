import os
from .local_whisper import local_whisper
from .google_transcription import google_transcription

class TranscriptionManager:
    def __init__(self):
        self.providers = {
            'whisper': local_whisper,
            'google': google_transcription
        }
        
        # Default to Whisper, fallback to Google if available
        self.default_provider = 'whisper'
        
        # Check if Google credentials are available
        if os.getenv('GOOGLE_APPLICATION_CREDENTIALS'):
            print("[Transcription] Google Speech-to-Text available")
        else:
            print("[Transcription] Google Speech-to-Text not configured")
    
    def transcribe(self, audio_data, provider=None, language=None):
        """Transcribe audio using specified provider or default"""
        provider = provider or self.default_provider
        
        if provider not in self.providers:
            return {
                'error': f'Unknown provider: {provider}',
                'text': '',
                'segments': []
            }
        
        try:
            service = self.providers[provider]
            
            if provider == 'google':
                # Convert language code for Google
                google_lang = self._convert_language_code(language, 'google')
                return service.transcribe_audio(audio_data, google_lang)
            else:
                # Use Whisper
                return service.transcribe_audio(audio_data, language)
                
        except Exception as e:
            # Fallback to other provider
            fallback_provider = 'google' if provider == 'whisper' else 'whisper'
            
            if fallback_provider in self.providers:
                print(f"[Transcription] {provider} failed, trying {fallback_provider}")
                return self.transcribe(audio_data, fallback_provider, language)
            
            return {
                'error': f'All transcription providers failed: {str(e)}',
                'text': '',
                'segments': []
            }
    
    def transcribe_file(self, file_path, provider=None, language=None):
        """Transcribe audio file"""
        provider = provider or self.default_provider
        
        try:
            service = self.providers[provider]
            
            if hasattr(service, 'transcribe_file'):
                return service.transcribe_file(file_path, language)
            else:
                # Read file and use regular transcribe method
                with open(file_path, 'rb') as f:
                    audio_data = f.read()
                return self.transcribe(audio_data, provider, language)
                
        except Exception as e:
            return {
                'error': f'File transcription failed: {str(e)}',
                'text': '',
                'segments': []
            }
    
    def _convert_language_code(self, language, provider):
        """Convert language codes between providers"""
        if not language:
            return 'en-US' if provider == 'google' else 'en'
        
        # Language code mapping
        google_mapping = {
            'en': 'en-US',
            'es': 'es-ES',
            'fr': 'fr-FR',
            'de': 'de-DE',
            'it': 'it-IT',
            'pt': 'pt-PT',
            'zh': 'zh-CN',
            'ja': 'ja-JP',
            'ko': 'ko-KR'
        }
        
        if provider == 'google':
            return google_mapping.get(language, f'{language}-US')
        else:
            # Whisper uses simple codes
            return language.split('-')[0] if '-' in language else language

# Global instance
transcription_manager = TranscriptionManager()