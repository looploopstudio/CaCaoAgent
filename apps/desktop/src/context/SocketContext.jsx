import { createContext, useContext, useEffect, useState, useRef } from 'react';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [aiStatus, setAiStatus] = useState("disconnected"); // disconnected, loading, ready
  const [audioSource, setAudioSource] = useState("mic");
  const [transcripts, setTranscripts] = useState([]);
  const mediaRecorderRef = useRef(null);

  useEffect(() => {
    let ws;
    let reconnectTimer;

    const connect = () => {
      ws = new WebSocket("ws://127.0.0.1:8000/ws");
      
      ws.onopen = () => {
        console.log("WS Connected");
        setConnected(true);
        ws.send(JSON.stringify({
          action: "init",
          hf_token: localStorage.getItem('hfToken') || '',
          whisper_model: localStorage.getItem('whisperModel') || 'large-v3',
          stt_provider: localStorage.getItem('sttProvider') || 'local',
          azure_endpoint: localStorage.getItem('azureEndpoint') || '',
          azure_key: localStorage.getItem('azureKey') || '',
          azure_stt_deployment: localStorage.getItem('azureSttDeployment') || 'whisper-1',
          custom_stt_url: localStorage.getItem('customSttUrl') || 'http://localhost:8000/v1',
          custom_stt_key: localStorage.getItem('customSttKey') || '',
          custom_stt_model: localStorage.getItem('customSttModel') || ''
        }));
      };
      
      ws.onclose = () => {
        console.log("WS Disconnected. Reconnecting...");
        setConnected(false);
        setAiStatus("disconnected");
        // Tự động kết nối lại sau 3s (Đợi Python khởi động xong)
        reconnectTimer = setTimeout(connect, 3000);
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "status") {
            setAiStatus(data.status);
            return;
          }
          if (data.type === "partial_transcript" || data.type === "final_transcript") {
            setTranscripts(prev => [...prev, data]);
          }
        } catch (err) {
          // likely raw text
        }
      };
      
      setSocket(ws);
    };

    connect();
    
    return () => {
      clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null; // Tránh loop reconnect khi gỡ component
        ws.close();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      let stream;
      if (audioSource === "system") {
        // Ghi âm âm thanh hệ thống (Loa/System Audio) qua màn hình
        stream = await navigator.mediaDevices.getDisplayMedia({ 
          audio: true, 
          video: { displaySurface: "monitor" } 
        });
        
        // Vô hiệu hóa track video để chỉ lấy luồng âm thanh
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.stop();
          stream.removeTrack(videoTrack);
        }
      } else {
        // Ghi âm từ Microphone
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      
      recorder.ondataavailable = async (e) => {
        if (e.data.size > 0 && socket?.readyState === WebSocket.OPEN) {
          socket.send(e.data);
        }
      };

      recorder.start(1000); 
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ 
          action: "start",
          hf_token: localStorage.getItem('hfToken') || '',
          whisper_model: localStorage.getItem('whisperModel') || 'large-v3',
          stt_provider: localStorage.getItem('sttProvider') || 'local',
          azure_endpoint: localStorage.getItem('azureEndpoint') || '',
          azure_key: localStorage.getItem('azureKey') || '',
          azure_stt_deployment: localStorage.getItem('azureSttDeployment') || 'whisper-1',
          custom_stt_url: localStorage.getItem('customSttUrl') || 'http://localhost:8000/v1',
          custom_stt_key: localStorage.getItem('customSttKey') || '',
          custom_stt_model: localStorage.getItem('customSttModel') || ''
        }));
      }
    } catch (err) {
      console.error("Audio capture failed:", err);
      if (err.name === "NotFoundError" || err.message.includes("Requested device not found")) {
        alert("Không tìm thấy Microphone! Nếu bạn chỉ muốn nghe âm thanh từ Windows/Teams, vui lòng đổi Nguồn âm thanh thành 'System Audio'.");
      } else {
        alert("Có lỗi khi xin quyền ghi âm/màn hình: " + err.message);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      setIsRecording(false);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, connected, isRecording, startRecording, stopRecording, transcripts, audioSource, setAudioSource, aiStatus }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
