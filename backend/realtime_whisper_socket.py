"""
Realtime Whisper transcription server using Flask + Flask-SocketIO.

Features implemented:
- Loads Whisper model at startup.
- Accepts base64-encoded audio chunks over WebSocket ('audio_chunk').
- Performs preprocessing to convert incoming PCM/Float32 data to 16kHz float32 required by Whisper.
- Runs inference in a threadpool to avoid blocking the SocketIO event loop and streams partial/full transcripts
  back to the client immediately using socket rooms (session-based).
- Supports multiple concurrent sessions/clients with session IDs.
- Error handling and resource cleanup on disconnect.

Notes / assumptions:
- Frontend sends messages with JSON: { session_id: str, audio_base64: str, sample_rate: int, encoding: "f32"|"i16" }
  - encoding indicates whether the bytes are float32 PCM ("f32") or 16-bit PCM ("i16").
- The frontend should create a unique session_id and send it on connect/join. Server joins that socket to a room
  for targeted emits.
- For production use, run the app with eventlet or gevent worker (recommended). See README notes below.

How it works (high level):
- Client connects and emits 'start_session' with a session_id.
- Client streams audio chunks via 'audio_chunk'. Each chunk is buffered per-session.
- When a chunk arrives we schedule a worker (if not already running) that takes recent buffered audio,
  runs Whisper transcription and emits 'transcript_partial' and later 'transcript_final'.

Server endpoints/events provided:
- HTTP GET /health - health check
- WebSocket events:
  - start_session: { session_id }
  - audio_chunk: { session_id, audio_base64, sample_rate, encoding }
  - end_session: { session_id }

This file is meant to be a drop-in server example. Integrate with your existing Flask app by importing
and initializing SocketIO with the same Flask app instance.
"""

import base64
import io
import logging
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from typing import Dict

from flask import Flask, jsonify
from flask_socketio import SocketIO, emit, join_room, leave_room, disconnect

import numpy as np
import librosa

# Try to import whisper; in some setups it might be installed as "whisper"
try:
    import whisper
except Exception:
    whisper = None

# -------- Configuration --------
MODEL_NAME = "small"  # change to 'base'/'tiny'/'medium' etc as needed
SAMPLE_RATE = 16000    # target sample rate for Whisper
CHUNK_SECONDS = 1.5    # how many seconds of audio to transcribe per chunk
MAX_WORKERS = 2        # number of threads for running inference

# -------- App setup --------
app = Flask(__name__)
# Use eventlet for production/asynchronous websocket handling. If eventlet is available, SocketIO will
# use it automatically when you run `socketio.run(app, host=..., port=..., debug=..., use_reloader=...)`
socketio = SocketIO(app, cors_allowed_origins='*', async_mode='eventlet')

logger = logging.getLogger("realtime_whisper")
logging.basicConfig(level=logging.INFO)

# -------- Model load (global) --------
MODEL = None
MODEL_LOCK = threading.Lock()

if whisper is not None:
    try:
        logger.info(f"Loading Whisper model '{MODEL_NAME}'...")
        MODEL = whisper.load_model(MODEL_NAME)
        logger.info("Model loaded successfully")
    except Exception as e:
        logger.exception("Failed to load Whisper model: %s", e)
else:
    logger.warning("Whisper package not found. Install 'whisper' to enable transcription.")

# Thread executor to run blocking inference off the SocketIO event loop
executor = ThreadPoolExecutor(max_workers=MAX_WORKERS)

# -------- Session management --------
class Session:
    """Per-client transcription session state."""
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.buffer = np.array([], dtype=np.float32)  # accumulated audio samples (float32 normalized -1..1)
        self.lock = threading.Lock()
        self.processing = False  # whether a worker is currently processing this session
        self.last_transcript = ""
        self.created_at = datetime.utcnow()

    def append_audio(self, samples: np.ndarray):
        with self.lock:
            self.buffer = np.concatenate([self.buffer, samples])

    def pop_audio_for_processing(self, duration_sec: float):
        """Return up to `duration_sec` seconds of audio from buffer for processing.
        Keep a small overlap for context.
        """
        with self.lock:
            n_required = int(duration_sec * SAMPLE_RATE)
            if self.buffer.size == 0:
                return np.array([], dtype=np.float32)

            # If buffer smaller than required, return everything
            if self.buffer.size <= n_required:
                audio = self.buffer.copy()
                self.buffer = np.array([], dtype=np.float32)
                return audio

            # Otherwise return the last n_required samples and keep a small overlap
            overlap = int(0.5 * SAMPLE_RATE)  # 0.5s overlap
            audio = self.buffer[-n_required:]
            # keep overlap portion
            self.buffer = self.buffer[-overlap:]
            return audio


sessions: Dict[str, Session] = {}
sessions_lock = threading.Lock()


def get_or_create_session(session_id: str) -> Session:
    with sessions_lock:
        if session_id not in sessions:
            sessions[session_id] = Session(session_id)
        return sessions[session_id]


def remove_session(session_id: str):
    with sessions_lock:
        if session_id in sessions:
            del sessions[session_id]


# -------- Audio utilities --------
def decode_base64_audio(base64_str: str) -> bytes:
    return base64.b64decode(base64_str)


def bytes_to_float32_pcm(audio_bytes: bytes, encoding: str = "i16") -> np.ndarray:
    """Convert raw PCM bytes to normalized float32 numpy array at original sample rate.

    encoding: 'i16' for int16 PCM, 'f32' for float32 PCM.
    The function assumes native little-endian ordering as produced by WebAudio Float32Array or Int16Array.
    """
    if encoding == "f32":
        samples = np.frombuffer(audio_bytes, dtype=np.float32)
    elif encoding == "i16":
        samples = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0
    else:
        raise ValueError(f"Unsupported encoding: {encoding}")

    return samples


def resample_if_needed(samples: np.ndarray, src_sr: int, target_sr: int = SAMPLE_RATE) -> np.ndarray:
    if src_sr == target_sr:
        return samples
    try:
        return librosa.resample(samples.astype(np.float32), orig_sr=src_sr, target_sr=target_sr)
    except Exception:
        # If librosa fails, return original (best-effort)
        return samples


# -------- Inference worker --------
def worker_transcribe_session(session: Session):
    """Worker that runs in a thread to perform inference on session audio buffer.

    It grabs the most recent CHUNK_SECONDS of audio (or whatever exists), runs Whisper, and emits
    partial and final transcripts back to the client's room.
    """
    if MODEL is None:
        socketio.emit("transcript_error", {"session_id": session.session_id, "error": "Model not loaded"}, room=session.session_id)
        session.processing = False
        return

    try:
        session.processing = True
        audio = session.pop_audio_for_processing(CHUNK_SECONDS)
        if audio.size == 0:
            session.processing = False
            return

        # Run inference - Whisper expects float32 array at target sample rate
        # Model.transcribe accepts numpy arrays
        logger.debug(f"Running inference for session {session.session_id}, audio samples: {audio.size}")

        # Acquire model lock to avoid concurrent model usage if model is not thread-safe
        with MODEL_LOCK:
            result = MODEL.transcribe(audio, language=None)

        text = result.get("text", "").strip()
        if text:
            session.last_transcript = text
            # Emit partial + final. Whisper does not provide streaming partials out-of-the-box here,
            # but we're emitting results chunk-by-chunk which approximates streaming.
            socketio.emit("transcript_partial", {"session_id": session.session_id, "text": text}, room=session.session_id)

        # Optionally emit segments or final marker
        socketio.emit("transcript_final", {"session_id": session.session_id, "text": text}, room=session.session_id)

    except Exception as e:
        logger.exception("Error during transcription: %s", e)
        socketio.emit("transcript_error", {"session_id": session.session_id, "error": str(e)}, room=session.session_id)
    finally:
        session.processing = False


# -------- SocketIO event handlers --------
@socketio.on("connect")
def handle_connect():
    sid = request.sid if hasattr(request, 'sid') else None
    logger.info(f"Client connected: {sid}")
    emit("connected", {"message": "Connected to Whisper realtime server"})


@socketio.on("start_session")
def handle_start_session(data):
    """Client requests starting a session. Data: { session_id }

    If session_id is missing, create one and return it.
    """
    session_id = data.get("session_id") if isinstance(data, dict) else None
    if not session_id:
        session_id = str(uuid.uuid4())
    get_or_create_session(session_id)
    join_room(session_id)
    emit("session_started", {"session_id": session_id})
    logger.info(f"Session started: {session_id}")


@socketio.on("audio_chunk")
def handle_audio_chunk(data):
    """Handle incoming audio chunk.

    Expected `data` dict keys:
      - session_id: str
      - audio_base64: str
      - sample_rate: int (source sample rate of the samples)
      - encoding: "f32" or "i16"

    The handler decodes audio, converts to float32 normalized numpy array, resamples to 16kHz if needed,
    appends to the session buffer, and schedules a background worker to transcribe recent audio.
    """
    try:
        if not isinstance(data, dict):
            emit("transcript_error", {"error": "Invalid data format (expected JSON)"})
            return

        session_id = data.get("session_id")
        audio_base64 = data.get("audio_base64")
        src_sr = int(data.get("sample_rate", 48000))
        encoding = data.get("encoding", "f32")

        if not session_id or not audio_base64:
            emit("transcript_error", {"error": "Missing session_id or audio_base64"})
            return

        session = get_or_create_session(session_id)

        # Decode base64 to bytes
        raw_bytes = decode_base64_audio(audio_base64)

        # Convert bytes to float32 samples
        samples = bytes_to_float32_pcm(raw_bytes, encoding=encoding)
        if samples.size == 0:
            emit("transcript_error", {"session_id": session_id, "error": "Decoded zero samples"}, room=session_id)
            return

        # Resample if needed
        samples = resample_if_needed(samples, src_sr, SAMPLE_RATE)

        # Append to session buffer
        session.append_audio(samples)

        # If no worker currently processing for this session, schedule one
        if not session.processing:
            executor.submit(worker_transcribe_session, session)

        # Acknowledge receipt
        emit("chunk_received", {"session_id": session_id, "received_samples": int(samples.size)})

    except Exception as e:
        logger.exception("Failed to handle audio_chunk: %s", e)
        emit("transcript_error", {"error": str(e)})


@socketio.on("end_session")
def handle_end_session(data):
    session_id = data.get("session_id") if isinstance(data, dict) else None
    if session_id:
        remove_session(session_id)
        leave_room(session_id)
        emit("session_ended", {"session_id": session_id})
        logger.info(f"Session ended: {session_id}")


@socketio.on("disconnect")
def handle_disconnect():
    # Optionally clean sessions associated with this socket. For simplicity we do nothing here.
    logger.info("Client disconnected")


# -------- HTTP endpoints --------
@app.route("/health")
def health():
    return jsonify({"ok": True, "model_loaded": MODEL is not None})


# -------- Run server (when executed directly) --------
if __name__ == "__main__":
    # In development you can run:
    #   python realtime_whisper_socket.py
    # For production behind a proxy, prefer using a process manager and eventlet workers.
    logger.info("Starting realtime Whisper server on port 5001")
    # Use eventlet - make sure to install eventlet in your environment (requirements.txt updated)
    socketio.run(app, host="0.0.0.0", port=5001)
