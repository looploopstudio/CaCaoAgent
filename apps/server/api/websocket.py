from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import os
import json
import asyncio
from typing import Dict
from ai.stt import WhisperSTT
from ai.diarization import SpeakerDiarizer
import numpy as np

router = APIRouter()

# Global dict to store active sessions
active_sessions: Dict[str, dict] = {}

# Initialize STT model (this loads the model into memory)
# Using large-v3 + auto configuration by default
whisper_stt = WhisperSTT()
diarizer_model = SpeakerDiarizer()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    client_id = str(id(websocket))
    active_sessions[client_id] = {
        "websocket": websocket,
        "audio_buffer": bytearray(),
        "transcript": [],
        "is_loading": False,
        "chunk_index": 0
    }
    print(f"Client {client_id} connected")
    
    try:
        while True:
            data = await websocket.receive()
            
            if "bytes" in data:
                audio_chunk = data["bytes"]
                session = active_sessions[client_id]
                session["audio_buffer"].extend(audio_chunk)
                
                # Write to temp file every ~64KB and explicitly check loading state
                if len(session["audio_buffer"]) > 64000 and not session.get("is_loading", False):
                    buffer_copy = bytes(session["audio_buffer"])
                    del session["audio_buffer"][:]
                    
                    chunk_idx = session["chunk_index"]
                    session["chunk_index"] += 1
                    
                    filename = f"temp_{client_id}_{chunk_idx}.webm"
                    
                    # WRITE isolated chunk instead of APPENDING endlessly
                    with open(filename, "wb") as f:
                        f.write(buffer_copy)
                        
                    # Offload STT and Diarization
                    def run_ai(audio_file):
                        provider = session.get("stt_provider", "local")
                        if provider == "azure":
                            az_cfg = session.get("azure_config", {})
                            from ai.stt import AzureSTT
                            az_stt = AzureSTT(az_cfg.get("endpoint", ""), az_cfg.get("key", ""), az_cfg.get("deployment", ""))
                            text = az_stt.transcribe(audio_file)
                            return text, "Khách mời (Cloud)"
                        elif provider == "custom":
                            c_cfg = session.get("custom_config", {})
                            from ai.stt import CustomOpenAISTT
                            c_stt = CustomOpenAISTT(c_cfg.get("endpoint", ""), c_cfg.get("key", ""), c_cfg.get("model", ""))
                            text = c_stt.transcribe(audio_file)
                            return text, "Khách mời (API)"
                        else:
                            text = whisper_stt.transcribe(audio_file)
                            speaker = "Khách mời"
                            if hasattr(diarizer_model, 'pipeline') and diarizer_model.pipeline:
                                try:
                                    speaker = diarizer_model.analyze(audio_file)
                                except:
                                    pass
                            return text, speaker
                        
                    try:
                        transcript_text, speaker_label = await asyncio.to_thread(run_ai, filename)
                        
                        if transcript_text and transcript_text.strip():
                            await websocket.send_json({
                                "type": "partial_transcript",
                                "source_text": transcript_text,
                                "speaker_label": speaker_label,
                                "is_final": True
                            })
                    except Exception as ai_err:
                        print(f"AI Pipeline Error: {ai_err}")
            
            elif "text" in data:
                msg = json.loads(data["text"])
                action = msg.get("action")
                
                if action in ["start", "init"]:
                    hf_token = msg.get("hf_token")
                    w_model = msg.get("whisper_model")
                    stt_provider = msg.get("stt_provider", "local")
                    
                    az_endpoint = msg.get("azure_endpoint", "")
                    az_key = msg.get("azure_key", "")
                    az_stt_deploy = msg.get("azure_stt_deployment", "whisper-1")
                    
                    c_endpoint = msg.get("custom_stt_url", "")
                    c_key = msg.get("custom_stt_key", "")
                    c_model = msg.get("custom_stt_model", "")
                    
                    session = active_sessions[client_id]
                    session["stt_provider"] = stt_provider
                    session["azure_config"] = {"endpoint": az_endpoint, "key": az_key, "deployment": az_stt_deploy}
                    session["custom_config"] = {"endpoint": c_endpoint, "key": c_key, "model": c_model}
                    
                    needs_load = False
                    if stt_provider == "local":
                        if w_model and w_model != getattr(whisper_stt, "model_size", None):
                            needs_load = True
                        if hf_token and not getattr(diarizer_model, "pipeline", None):
                            needs_load = True
                        
                    if needs_load:
                        session["is_loading"] = True
                        await websocket.send_json({"type": "status", "status": "loading"})
                        if action == "start":
                            await websocket.send_json({"type": "info", "message": "Đang nạp AI Models (lần đầu sẽ tốn vài phút)..."})
                        
                        async def init_models_task(ws_conn, c_id):
                            def setup_sync():
                                if stt_provider == "local":
                                    if w_model:
                                        whisper_stt.load_model(w_model)
                                    if hf_token:
                                        diarizer_model.load_pipeline(hf_token)
                            try:
                                await asyncio.to_thread(setup_sync)
                            except Exception as e:
                                print(f"Lỗi khởi tạo AI Models: {e}")
                                
                            if c_id in active_sessions:
                                active_sessions[c_id]["is_loading"] = False
                                asyncio.create_task(ws_conn.send_json({"type": "status", "status": "ready"}))
                                msg_str = f"Sẵn sàng (STT: Local {w_model})"
                                if stt_provider == 'azure':
                                    msg_str = "Sẵn sàng (STT: Azure Cloud)"
                                elif stt_provider == 'custom':
                                    msg_str = f"Sẵn sàng (STT: API {c_model})"
                                    
                                if stt_provider == 'local' and hasattr(diarizer_model, 'pipeline') and diarizer_model.pipeline:
                                    msg_str += " | Diarization: ON"
                                asyncio.create_task(ws_conn.send_json({"type": "info", "message": msg_str}))
                                
                        asyncio.create_task(init_models_task(websocket, client_id))
                    else:
                        await websocket.send_json({"type": "status", "status": "ready"})
                        if action == "start":
                            await websocket.send_json({"type": "info", "message": "Bắt đầu ghi âm..."})
    except WebSocketDisconnect:
        print(f"Client {client_id} disconnected")
        if client_id in active_sessions:
            active_sessions.pop(client_id, None)
        if os.path.exists(f"temp_{client_id}.webm"):
            os.remove(f"temp_{client_id}.webm")
    except Exception as e:
        print(f"WS Exception: {e}")
