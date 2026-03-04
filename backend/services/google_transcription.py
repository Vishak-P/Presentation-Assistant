import os
import base64
import tempfile
from google.cloud import speech

class GoogleTranscriptionService:
    def __init__(self):
        # Set up Google Cloud credentials
        # You need to set GOOGLE_APPLICATION_CREDENTIALS environment variable
        # or provide service account key file
        self.client = speech.SpeechClient()
        
    def transcribe_audio(self, audio_data, language_code='en-US'):
        """Transcribe audio using Google Speech-to-Text API"""
        try:
            # Configure recognition
            config = speech.RecognitionConfig(
                encoding=speech.RecognitionConfig.AudioEncoding.WEBM_OPUS,
                sample_rate_hertz=48000,
                language_code=language_code,
                enable_automatic_punctuation=True,
                enable_word_time_offsets=True,
            )
            
            # Create audio object
            audio = speech.RecognitionAudio(content=audio_data)
            
            # Perform transcription
            response = self.client.recognize(config=config, audio=audio)
            
            # Process results
            transcript = ""
            words = []
            
            for result in response.results:
                transcript += result.alternatives[0].transcript + " "
                
                # Extract word-level timestamps
                for word_info in result.alternatives[0].words:
                    words.append({
                        'word': word_info.word,
                        'start_time': word_info.start_time.total_seconds(),
                        'end_time': word_info.end_time.total_seconds(),
                        'confidence': result.alternatives[0].confidence
                    })
            
            return {
                'text': transcript.strip(),
                'words': words,
                'language': language_code,
                'confidence': response.results[0].alternatives[0].confidence if response.results else 0.0
            }
            
        except Exception as e:
            return {
                'error': f'Google transcription failed: {str(e)}',
                'text': '',
                'words': [],
                'language': language_code
            }
    
    def transcribe_streaming(self, audio_generator, language_code='en-US'):
        """Real-time streaming transcription"""
        try:
            config = speech.RecognitionConfig(
                encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
                sample_rate_hertz=16000,
                language_code=language_code,
                enable_automatic_punctuation=True,
            )
            
            streaming_config = speech.StreamingRecognitionConfig(
                config=config,
                interim_results=True,
            )
            
            # Create streaming request generator
            requests = (speech.StreamingRecognizeRequest(audio_content=chunk)
                       for chunk in audio_generator)
            
            # Perform streaming recognition
            responses = self.client.streaming_recognize(streaming_config, requests)
            
            for response in responses:
                for result in response.results:
                    yield {
                        'text': result.alternatives[0].transcript,
                        'is_final': result.is_final,
                        'confidence': result.alternatives[0].confidence
                    }
                    
        except Exception as e:
            yield {
                'error': f'Streaming transcription failed: {str(e)}',
                'text': '',
                'is_final': True
            }

# Global instance
google_transcription = GoogleTranscriptionService()