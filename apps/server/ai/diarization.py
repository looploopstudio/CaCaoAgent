# Stub for Speaker Diarization
# apps/server/ai/diarization.py
# Yêu cầu cài đặt: pip install pyannote.audio
import os

try:
    from pyannote.audio import Pipeline
except ImportError:
    Pipeline = None
    print("WARNING: pyannote.audio is not installed. Diarization will be disabled.")

class SpeakerDiarizer:
    def __init__(self, auth_token=None):
        self.pipeline = None
        if not Pipeline:
            return
        token = auth_token or os.environ.get("HF_TOKEN")
        if token:
            self.load_pipeline(token)
            
    def load_pipeline(self, auth_token):
        if self.pipeline or not Pipeline or not auth_token:
            return
            
        try:
            print("Đang tải mô hình Diarization bằng Token...")
            self.pipeline = Pipeline.from_pretrained(
                "pyannote/speaker-diarization-3.1",
                use_auth_token=auth_token
            )
            # Send to GPU if PyTorch is active
            import torch
            if torch.cuda.is_available() and self.pipeline is not None:
                self.pipeline.to(torch.device("cuda"))
            print("Diarization Pipeline tải thành công và có sẵn!")
        except Exception as e:
            print(f"Diarization init error: {e}")
            self.pipeline = None

    def analyze(self, audio_path):
        """
        Phân tích luồng / file cắt audio và gán nhãn [SPEAKER_00, SPEAKER_01]
        """
        if not self.pipeline:
            return "Khách mời (No Diarizer)"
            
        try:
            diarization = self.pipeline(audio_path)
            # Trả về người nói chiếm nhiều thời lượng nhất trong đoạn âm thanh ngắn này
            main_speaker = None
            max_duration = 0.0
            
            for turn, _, speaker in diarization.itertracks(yield_label=True):
                duration = turn.end - turn.start
                if duration > max_duration:
                    max_duration = duration
                    main_speaker = speaker
                    
            return main_speaker or "Không rõ"
        except Exception as e:
            print(f"Diarizer processing error: {e}")
            return "Lỗi Diarizer"

        return "Unknown"
