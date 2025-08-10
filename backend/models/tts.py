"""
TTS (Text-to-Speech) model stub for AgriSakhi.
Generates a short valid WAV tone so the frontend can play it.
Replace with actual TTS integration for production.
"""
import io
import wave
import struct
import math


def synthesize_speech(text: str) -> bytes:
    """
    Generate a short 16-bit PCM mono WAV tone based on the text length.
    Returns raw WAV bytes that are playable in browsers.
    """
    # Audio params
    framerate = 16000  # 16 kHz
    # Duration between 0.8s and 2.0s depending on text length
    duration = 1.0 if not text else min(2.0, max(0.8, len(text) / 120.0))
    freq = 440.0  # A4 tone
    amplitude = 16000  # 16-bit PCM amplitude

    with io.BytesIO() as buf:
        with wave.open(buf, 'wb') as wav:
            wav.setnchannels(1)      # mono
            wav.setsampwidth(2)      # 16-bit
            wav.setframerate(framerate)
            nframes = int(duration * framerate)
            for i in range(nframes):
                # Slight amplitude envelope to avoid clicks
                t = i / framerate
                env = 1.0
                # Generate sine wave sample
                sample = int(amplitude * env * math.sin(2 * math.pi * freq * t))
                wav.writeframes(struct.pack('<h', sample))
        return buf.getvalue()
