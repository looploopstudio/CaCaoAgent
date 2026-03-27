import os
import io
import asyncio
import requests
from faster_whisper import WhisperModel

class WhisperSTT:
    def __init__(self, model_size="large-v3"):
        self.model_size = None
        self.load_model(model_size)
        self.language = "vi" # Default to Vietnamese
        
    def load_model(self, model_size):
        if self.model_size == model_size:
            return
        self.model_size = model_size
        try:
            print(f"Đang tải STT Model: {model_size} (int8)...")
            self.model = WhisperModel(model_size, device="auto", compute_type="int8")
            print(f"Loaded Faster-Whisper model: {model_size} successfully.")
        except Exception as e:
            print(f"CUDA/Model error, falling back to CPU: {e}")
            self.model = WhisperModel(model_size, device="cpu", compute_type="int8")
        
    async def process_audio_chunk(self, audio_bytes: bytes):
        """
        Stub method to decode and transcribe an audio chunk.
        In a real scenario, bytes would need to be accumulated and converted into a valid WAV/PCM array.
        Faster-whisper expects a filepath or a numpy array of shape (samples,)
        """
        # For a full implementation, we normally use a buffer logic and VAD to chunk sentences 
        # before passing to transcribe.
        # This is a synchronous blocking call inside an async func; 
        # in prod, wrap in asyncio.to_thread
        
        # return "Stub transcript text"
        pass
        
    def transcribe(self, audio_data):
        # audio_data: str path or binary
        try:
            # force language="vi", beam_size=5 for highly accurate Vietnamese text
            segments, info = self.model.transcribe(audio_data, beam_size=5, language="vi", condition_on_previous_text=False)
            texts = []
            for segment in segments:
                texts.append(segment.text)
            return " ".join(texts)
        except Exception as e:
            print(f"Transcription failed: {e}")
            return ""

class AzureSTT:
    def __init__(self, endpoint: str, api_key: str, deployment_name: str="whisper-1"):
        self.endpoint = endpoint
        self.api_key = api_key
        self.deployment_name = deployment_name
        self.language = "vi"
        
    def transcribe(self, audio_data):
        try:
            deploy_name = self.deployment_name.strip()
            url = f"{self.endpoint.strip().rstrip('/')}/openai/deployments/{deploy_name}/audio/transcriptions?api-version=2024-02-01"
            headers = {"api-key": self.api_key.strip()}
            
            with open(audio_data, "rb") as f:
                files = {"file": f}
                data = {"language": self.language}
                response = requests.post(url, headers=headers, files=files, data=data)
                
            if response.status_code == 200:
                result = response.json()
                return result.get("text", "")
            else:
                print(f"Azure STT API Error: {response.text}")
                return ""
        except Exception as e:
            print(f"Azure STT exception: {e}")
            return ""
