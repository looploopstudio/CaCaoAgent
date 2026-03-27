import { useSocket } from "../context/SocketContext";

export default function Header() {
  const { isRecording, startRecording, stopRecording, audioSource, setAudioSource, aiStatus } = useSocket();

  return (
    <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0c0d14]">
      <div className="flex items-center gap-4">
        <img src="/logo.png" alt="Logo BSR" className="h-8 object-contain rounded" />
        <h1 className="text-xl font-bold text-brand">CaCaoAgent</h1>
        {aiStatus === "loading" ? (
          <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 text-xs px-2 py-1 rounded-full border border-yellow-300 dark:border-yellow-800 font-medium whitespace-nowrap">⏳ Loading AI Data...</span>
        ) : aiStatus === "ready" ? (
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs px-2 py-1 rounded-full border border-green-300 dark:border-green-800 font-medium whitespace-nowrap">
            ✅ {localStorage.getItem('sttProvider') === 'azure' ? 'Cloud AI Ready' : 'Local AI Ready'}
          </span>
        ) : (
          <span className="bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs px-2 py-1 rounded-full border border-gray-300 dark:border-gray-700 font-medium whitespace-nowrap">❌ Disconnected</span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <select 
            className="bg-gray-100 dark:bg-gray-800 border-none rounded p-2 text-sm"
            value={audioSource}
            onChange={(e) => setAudioSource(e.target.value)}
            disabled={isRecording}
          >
            <option value="mic">🎙️ Mic: Default</option>
            <option value="system">🔊 System Audio (Teams/Zoom)</option>
          </select>
          <select className="bg-gray-100 dark:bg-gray-800 border-none rounded p-2 text-sm">
            <option>🇻🇳 Vietnamese</option>
            <option>🇬🇧 English</option>
          </select>
        </div>
        {isRecording ? (
          <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Stop Recording
          </button>
        ) : (
          <button onClick={startRecording} className="bg-primary hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Start Recording
          </button>
        )}
      </div>
    </header>
  );
}
