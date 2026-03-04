# whisperlive_service.py
"""
Service to interact with WhisperLive server for audio transcription.
"""
from whisper_live.client import TranscriptionClient

class WhisperLiveService:
    def __init__(self, host="localhost", port=9090, lang="en", model="small", translate=False, use_vad=False):
        self.client = TranscriptionClient(
            host, port,
            lang=lang,
            translate=translate,
            model=model,
            use_vad=use_vad
        )

    def transcribe_file(self, audio_path):
        """Transcribe an audio file using WhisperLive server."""
        return self.client(audio_path)

    def transcribe_microphone(self):
        """Transcribe live microphone input."""
        return self.client()
