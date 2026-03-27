import { useSocket } from "../context/SocketContext";

export default function LiveTab() {
  const { transcripts } = useSocket();

  return (
    <div className="flex flex-1 flex-col p-4 overflow-hidden">
      <div className="flex-1 overflow-y-auto bg-white dark:bg-[#0c0d14] rounded-lg border border-gray-200 dark:border-gray-800 p-4 shadow-sm mb-4">
        <h2 className="text-lg font-bold mb-4 text-brand">Meeting Transcript (Live)</h2>
        {transcripts.length === 0 ? (
          <div className="text-gray-500 italic">Waiting for connection or speech...</div>
        ) : (
          <div className="flex flex-col gap-2">
            {transcripts.map((t, i) => (
              <div key={i} className={`p-2 rounded ${t.is_final ? 'bg-gray-100 dark:bg-gray-800/50 text-gray-900 dark:text-gray-200' : 'text-gray-500 italic'}`}>
                <strong className={t.is_final ? 'text-primary' : 'text-gray-400'}>{t.speaker_label || 'Speaker'}: </strong>
                {t.source_text}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto bg-white dark:bg-[#0c0d14] rounded-lg border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
        <h2 className="text-lg font-bold mb-4 text-brand">AI Rolling Notes</h2>
        <div className="text-gray-500 italic">No notes generated yet... (Meeting not saved or summarized)</div>
      </div>
    </div>
  );
}
