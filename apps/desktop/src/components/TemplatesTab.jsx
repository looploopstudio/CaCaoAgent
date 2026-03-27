import { useState } from 'react';

export default function TemplatesTab() {
  const [templateContent, setTemplateContent] = useState('');
  
  const handleGenerate = async () => {
    // In actual implementation, send mapping and config to backend
    alert('Request sent to Backend (/api/generate-docx)!');
  };

  return (
    <div className="flex flex-1 flex-col p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c0d14] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-4 text-brand">Templates Configuration (DOCX)</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Tải lên hoặc cấu hình mẫu (template) tài liệu Biên bản Cuộc họp ở đây. CaCaoAgent sẽ chèn nội dung tổng hợp từ AI vào các biến <code>{"{{ placeholder }}"}</code> tương ứng.
        </p>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Mẫu biên bản hiện tại:</label>
          <select className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white">
            <option>Default BSR Minutes</option>
            <option>Technical Review Meeting</option>
            <option>Daily Standup</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Xem trước Mapping (JSON):</label>
          <textarea 
            rows={8} 
            className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white font-mono"
            value={templateContent}
            onChange={(e) => setTemplateContent(e.target.value)}
            placeholder='{\n  "meeting_title": "Project Sync",\n  "decisions": []\n}'
          />
        </div>
        
        <button onClick={handleGenerate} className="bg-primary hover:bg-orange-600 text-white font-medium py-2 px-4 rounded transition-colors">
          Generate Demo Output
        </button>
      </div>
    </div>
  );
}
