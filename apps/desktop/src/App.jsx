import { useState, useEffect } from "react";
import { SocketProvider } from "./context/SocketContext";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import LiveTab from "./components/LiveTab";
import TemplatesTab from "./components/TemplatesTab";
import SettingsTab from "./components/SettingsTab";

function App() {
  const [activeTab, setActiveTab] = useState("live");

  useEffect(() => {
    const applyTheme = () => {
      const theme = localStorage.getItem('theme') || 'auto';
      if (theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // Sync with Electron native Window matching
      if (window.electronAPI && window.electronAPI.setTheme) {
        window.electronAPI.setTheme(theme === 'auto' ? 'system' : theme);
      }
    };
    
    applyTheme();
    window.addEventListener('theme-change', applyTheme);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
    
    return () => {
      window.removeEventListener('theme-change', applyTheme);
      // clean listener
    };
  }, []);

  return (
    <SocketProvider>
      <div className="flex h-screen max-w-full mx-auto bg-[#f0f2f8] dark:bg-[#06070b] text-gray-900 dark:text-gray-200 transition-colors duration-300">
        <Sidebar activeTab={activeTab} onChangeTab={setActiveTab} />
        <div className="flex flex-col flex-1 min-w-0">
          <Header />
          {activeTab === "live" && <LiveTab />}
          {activeTab === "templates" && <TemplatesTab />}
          {activeTab === "settings" && <SettingsTab />}
        </div>
      </div>
    </SocketProvider>
  );
}

export default App;
