import { useState, useEffect } from 'react';

export default function SettingsTab() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'auto');

  const [provider, setProvider] = useState(localStorage.getItem('provider') || 'ollama');
  const [ollamaUrl, setOllamaUrl] = useState(localStorage.getItem('ollamaUrl') || 'http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState(localStorage.getItem('ollamaModel') || 'llama3');
  
  const [azureEndpoint, setAzureEndpoint] = useState(localStorage.getItem('azureEndpoint') || '');
  const [azureKey, setAzureKey] = useState(localStorage.getItem('azureKey') || '');
  const [azureDeployment, setAzureDeployment] = useState(localStorage.getItem('azureDeployment') || '');
  const [hfToken, setHfToken] = useState(localStorage.getItem('hfToken') || '');
  const [whisperModel, setWhisperModel] = useState(localStorage.getItem('whisperModel') || 'large-v3');
  const [sttProvider, setSttProvider] = useState(localStorage.getItem('sttProvider') || 'local');
  const [azureSttDeployment, setAzureSttDeployment] = useState(localStorage.getItem('azureSttDeployment') || 'whisper-1');
  const [customSttUrl, setCustomSttUrl] = useState(localStorage.getItem('customSttUrl') || 'http://localhost:8000/v1');
  const [customSttKey, setCustomSttKey] = useState(localStorage.getItem('customSttKey') || '');
  const [customSttModel, setCustomSttModel] = useState(localStorage.getItem('customSttModel') || '');
  const [availableModels, setAvailableModels] = useState([]);

  const [testStatus, setTestStatus] = useState({ message: '', type: '' });

  const testOllama = async () => {
    setTestStatus({ message: 'Đang kiểm tra Ollama...', type: 'info' });
    try {
      const res = await fetch(`${ollamaUrl}/api/tags`);
      if (res.ok) {
        const data = await res.json();
        const models = data.models ? data.models.map(m => m.name).join(', ') : 'none';
        setTestStatus({ message: `Thành công! Tín hiệu Ollama OK. Models: ${models}`, type: 'success' });
      } else {
        setTestStatus({ message: `Lỗi kết nối Ollama (Mã: ${res.status})`, type: 'error' });
      }
    } catch (err) {
      setTestStatus({ message: `Không thể kết nối tới Ollama: ${err.message}`, type: 'error' });
    }
  };

  const testAzure = async () => {
    setTestStatus({ message: 'Đang kiểm tra Azure...', type: 'info' });
    try {
      if (!azureEndpoint || !azureKey) {
        setTestStatus({ message: 'Vui lòng nhập Endpoint và API Key của Azure', type: 'error' });
        return;
      }
      // Simple fetch without making a full completion just to check 401/404 vs network failure
      const testUrl = `${azureEndpoint.replace(/\/$/, '')}/openai/deployments/${azureDeployment}/completions?api-version=2023-05-15`;
      const res = await fetch(testUrl, {
        method: 'POST',
        headers: { 'api-key': azureKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: "test", max_tokens: 1 })
      });
      if (res.ok || res.status === 400) { 
        // 400 means network ok, auth ok, but maybe body is bad context which still means connection is good.
        setTestStatus({ message: `Thành công kết nối tới Azure OpenAI.`, type: 'success' });
      } else {
        setTestStatus({ message: `Azure Auth thất bại! (Mã: ${res.status})`, type: 'error' });
      }
    } catch (err) {
      setTestStatus({ message: `Không thể kết nối Azure: ${err.message}`, type: 'error' });
    }
  };

  const testAzureSTT = async () => {
    setTestStatus({ message: 'Đang kiểm tra Azure STT Model...', type: 'info' });
    try {
      if (!azureEndpoint || !azureKey) {
        setTestStatus({ message: 'Vui lòng nhập Endpoint và API Key của Azure ở mục trên.', type: 'error' });
        return;
      }
      const deployment = azureSttDeployment.trim();
      if (!deployment) {
        setTestStatus({ message: 'Vui lòng nhập tên Deployment của Whisper.', type: 'error' });
        return;
      }
      
      const testUrl = `${azureEndpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/audio/transcriptions?api-version=2024-02-01`;
      
      // Send an empty body to trigger 400
      const res = await fetch(testUrl, {
        method: 'POST',
        headers: { 'api-key': azureKey.trim() }
      });
      
      const resJson = await res.json().catch(()=>({}));
      if (res.status === 400 || (res.status === 401 && !resJson.error)) { 
        setTestStatus({ message: `Tuyệt vời! Kết nối tới Azure Whisper (${deployment}) ổn định!`, type: 'success' });
      } else if (res.status === 404) {
        setTestStatus({ message: `Lỗi: Không tìm thấy Deployment "${deployment}"! (404 Not Found)`, type: 'error' });
      } else {
        setTestStatus({ message: `Lỗi API Azure STT (Mã: ${res.status}): ${resJson?.error?.message || ''}`, type: 'error' });
      }
    } catch (err) {
      setTestStatus({ message: `Không thể kết nối API: ${err.message}`, type: 'error' });
    }
  };

  const fetchCustomModels = async () => {
    setTestStatus({ message: 'Đang tải danh sách Models từ server...', type: 'info' });
    try {
      const url = `${customSttUrl.replace(/\/$/, '')}/models`;
      const headers = {};
      if (customSttKey) headers['Authorization'] = `Bearer ${customSttKey.trim()}`;
      
      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json();
        const models = data.data?.map(m => m.id) || [];
        if (models.length > 0) {
          setAvailableModels(models);
          if (!customSttModel) {
            setCustomSttModel(models[0]);
            localStorage.setItem('customSttModel', models[0]);
          }
          setTestStatus({ message: `Đã tìm thấy ${models.length} Models!`, type: 'success' });
        } else {
          setTestStatus({ message: 'Máy chủ trả về danh sách Models rỗng.', type: 'error' });
        }
      } else {
        setTestStatus({ message: `Lỗi API Fetch Models (Mã: ${res.status})`, type: 'error' });
      }
    } catch (err) {
      setTestStatus({ message: `Network Error: ${err.message}. KIểm tra CORS hoặc IP.`, type: 'error' });
    }
  };

  const testCustomSTT = async () => {
    setTestStatus({ message: 'Đang kiểm tra API STT OpenAI-Compatible...', type: 'info' });
    try {
      const url = `${customSttUrl.replace(/\/$/, '')}/audio/transcriptions`;
      const headers = {};
      if (customSttKey) headers['Authorization'] = `Bearer ${customSttKey.trim()}`;
      
      const res = await fetch(url, { method: 'POST', headers });
      const resJson = await res.json().catch(()=>({}));
      if (res.status === 400 || (res.status === 401 && !resJson.error)) { 
        setTestStatus({ message: `Thành công! Gateway STT hoạt động hoàn hảo.`, type: 'success' });
      } else {
        setTestStatus({ message: `Lỗi API: ${res.status} - ${resJson?.error?.message || ''}`, type: 'error' });
      }
    } catch (err) {
      setTestStatus({ message: `Network Error: ${err.message}`, type: 'error' });
    }
  };

  return (
    <div className="flex flex-1 flex-col p-6 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c0d14] rounded-lg border border-gray-200 dark:border-gray-800 p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-6 text-brand">Ai Engine Settings</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 font-mono text-sm">Cấu hình mô hình xử lý Text (Meeting Minutes & Notes Extraction)</p>

        <div className="flex gap-4 mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" value="ollama" checked={provider === 'ollama'} onChange={(e) => setProvider(e.target.value)} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
            <span className="font-semibold font-mono">Local Ollama</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" value="azure" checked={provider === 'azure'} onChange={(e) => setProvider(e.target.value)} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
            <span className="font-semibold font-mono">Azure OpenAI (Cloud)</span>
          </label>
        </div>

        {provider === 'ollama' && (
          <div className="flex flex-col gap-4 max-w-xl text-sm font-mono">
            <div>
              <label>Ollama Base URL</label>
              <input type="text" value={ollamaUrl} onChange={e => setOllamaUrl(e.target.value)} className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label>Model Name (VD: llama3, mistral)</label>
              <input type="text" value={ollamaModel} onChange={e => setOllamaModel(e.target.value)} className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
            </div>
            <button onClick={testOllama} className="mt-4 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded transition-colors w-max">
              Test Ollama Connection
            </button>
          </div>
        )}

        {provider === 'azure' && (
          <div className="flex flex-col gap-4 max-w-xl text-sm font-mono">
            <div>
              <label>Azure Endpoint URL</label>
              <input type="text" value={azureEndpoint} onChange={e => setAzureEndpoint(e.target.value)} placeholder="https://your-resource.openai.azure.com/" className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label>API Key</label>
              <input type="password" value={azureKey} onChange={e => setAzureKey(e.target.value)} className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label>Deployment Name</label>
              <input type="text" value={azureDeployment} onChange={e => setAzureDeployment(e.target.value)} placeholder="gpt-4o" className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
            </div>
            <button onClick={testAzure} className="mt-4 bg-[#0078D4] hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors w-max">
              Test Azure Connection
            </button>
          </div>
        )}

        {testStatus.message && (
          <div className={`mt-6 p-4 rounded-lg font-mono text-sm border ${
            testStatus.type === 'success' ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800' :
            testStatus.type === 'error' ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800' :
            'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800'
          }`}>
            {testStatus.message}
          </div>
        )}

        <div className="mt-10 border-t border-gray-200 dark:border-gray-800 pt-8">
          <h2 className="text-2xl font-bold mb-6 text-brand">Speech-to-Text (STT) Settings</h2>
          <div className="flex gap-4 mb-4 border-b border-gray-200 dark:border-gray-800 pb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="local" checked={sttProvider === 'local'} onChange={(e) => { setSttProvider('local'); localStorage.setItem('sttProvider', 'local'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Local AI (Faster-Whisper)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="azure" checked={sttProvider === 'azure'} onChange={(e) => { setSttProvider('azure'); localStorage.setItem('sttProvider', 'azure'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Cloud AI (Azure OpenAI)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="custom" checked={sttProvider === 'custom'} onChange={(e) => { setSttProvider('custom'); localStorage.setItem('sttProvider', 'custom'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Custom OpenAI Endpoint</span>
            </label>
          </div>

          <div className="flex flex-col gap-4 max-w-xl text-sm font-mono">
            {sttProvider === 'local' ? (
              <div>
                <label>Whisper Model Size</label>
                <select value={whisperModel} onChange={e => { setWhisperModel(e.target.value); localStorage.setItem('whisperModel', e.target.value); }} className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary">
                  <option value="tiny">Tiny (Rất Nhẹ - CPU yếu)</option>
                  <option value="base">Base (Nhẹ - CPU thường)</option>
                  <option value="small">Small (Trung Bình - Laptop văn phòng)</option>
                  <option value="medium">Medium (Nặng - Cần GPU hoặc CPU khỏe)</option>
                  <option value="large-v3">Large-v3 (Tiếng Việt Chuẩn - Cần GPU Nvidia)</option>
                </select>
                <p className="text-xs text-gray-500 mt-2">Dùng Local AI đảm bảo 100% tính bảo mật cho luồng âm thanh.</p>
              </div>
            ) : sttProvider === 'azure' ? (
              <div>
                <label>Azure Whisper Deployment Name</label>
                <div className="flex gap-2 items-center">
                  <input type="text" value={azureSttDeployment} onChange={e => { setAzureSttDeployment(e.target.value); localStorage.setItem('azureSttDeployment', e.target.value); }} placeholder="whisper-1" className="mt-1 flex-1 bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
                  <button onClick={testAzureSTT} className="mt-1 bg-[#0078D4] hover:bg-blue-600 text-white font-bold py-2.5 px-6 rounded-lg transition-colors whitespace-nowrap shadow-sm">
                    Test STT API
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Yêu cầu nhập chính xác "Deployment Name" lúc bạn tạo model trên Azure.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <label>OpenAI-Compatible Base URL (Vd: nhánh `faster-whisper-server` port 8000)</label>
                  <input type="text" value={customSttUrl} onChange={e => { setCustomSttUrl(e.target.value); localStorage.setItem('customSttUrl', e.target.value); }} placeholder="http://192.168.1.100:8000/v1" className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label>API Key (Bỏ trống nếu Local Server không bắt buộc HTTPS Auth)</label>
                  <input type="password" value={customSttKey} onChange={e => { setCustomSttKey(e.target.value); localStorage.setItem('customSttKey', e.target.value); }} className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label>Select Target Core Model</label>
                  <div className="flex gap-2 items-center">
                    {availableModels.length > 0 ? (
                      <select value={customSttModel} onChange={e => { setCustomSttModel(e.target.value); localStorage.setItem('customSttModel', e.target.value); }} className="mt-1 flex-1 bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary">
                        {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    ) : (
                      <input type="text" value={customSttModel} onChange={e => { setCustomSttModel(e.target.value); localStorage.setItem('customSttModel', e.target.value); }} placeholder="Nhập tên model (vd: distil-whisper)..." className="mt-1 flex-1 bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
                    )}
                    <button onClick={fetchCustomModels} className="mt-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors whitespace-nowrap shadow-sm">
                      Lấy ds Model
                    </button>
                    <button onClick={testCustomSTT} className="mt-1 bg-[#0078D4] hover:bg-blue-600 text-white font-bold py-2.5 px-6 rounded-lg transition-colors whitespace-nowrap shadow-sm">
                      Kiểm thử Endpoint
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Bấm 'Lấy ds Model' để Engine tự động ping `GET /v1/models` xuống server nhà đúc danh mục thay cho bạn.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-gray-200 dark:border-gray-800 pt-8">
          <h2 className="text-2xl font-bold mb-6 text-brand">HuggingFace Token (Diarization)</h2>
          <div className="flex flex-col gap-4 max-w-xl text-sm font-mono">
            <div>
              <label>API Token (Read Access)</label>
              <input type="password" value={hfToken} onChange={e => { setHfToken(e.target.value); localStorage.setItem('hfToken', e.target.value); }} placeholder="hf_..." className="mt-1 w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary" />
              <p className="text-xs text-gray-500 mt-2">Dùng để tự động cấp quyền tải mô hình tách giọng nói (pyannote.audio).</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-200 dark:border-gray-800 pt-8">
          <h2 className="text-2xl font-bold mb-6 text-brand">Appearance</h2>
          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="light" checked={theme === 'light'} onChange={(e) => { setTheme('light'); localStorage.setItem('theme', 'light'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Chế độ sáng (Light)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="dark" checked={theme === 'dark'} onChange={(e) => { setTheme('dark'); localStorage.setItem('theme', 'dark'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Chế độ tối (Dark)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="auto" checked={theme === 'auto'} onChange={(e) => { setTheme('auto'); localStorage.setItem('theme', 'auto'); window.dispatchEvent(new Event('theme-change')); }} className="w-4 h-4 text-brand bg-gray-100 border-gray-300" />
              <span className="font-semibold font-mono">Theo hệ thống (Auto)</span>
            </label>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-200 dark:border-gray-800 pt-6">
          <button onClick={() => {
            localStorage.setItem('provider', provider);
            localStorage.setItem('ollamaUrl', ollamaUrl);
            localStorage.setItem('ollamaModel', ollamaModel);
            localStorage.setItem('azureEndpoint', azureEndpoint);
            localStorage.setItem('azureKey', azureKey);
            localStorage.setItem('azureDeployment', azureDeployment);
            localStorage.setItem('customSttUrl', customSttUrl);
            localStorage.setItem('customSttKey', customSttKey);
            localStorage.setItem('customSttModel', customSttModel);
            alert('Settings Saved Successfully!');
          }} className="bg-primary hover:bg-orange-600 text-white font-bold py-2 px-6 rounded transition-colors font-mono">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
