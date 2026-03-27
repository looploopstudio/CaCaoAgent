export default function Sidebar({ activeTab, onChangeTab }) {
  const getActiveClass = (id) => activeTab === id ? "bg-gray-200 dark:bg-gray-800" : "hover:bg-gray-100 dark:hover:bg-gray-800";

  return (
    <div className="w-16 md:w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0c0d14] flex flex-col items-center md:items-start p-4 transition-all duration-300">
      <div className="font-bold text-xl mb-8 hidden md:block text-brand">CaCaoAgent</div>
      <div className="font-bold text-xl mb-8 md:hidden text-brand">C</div>
      <nav className="flex flex-col gap-4 w-full">
        <button onClick={() => onChangeTab("live")} className={`flex items-center gap-2 p-2 rounded w-full text-left ${getActiveClass("live")}`}>
          <span className="text-xl">🎙️</span>
          <span className="hidden md:inline">Live Session</span>
        </button>
        <button onClick={() => onChangeTab("templates")} className={`flex items-center gap-2 p-2 rounded w-full text-left ${getActiveClass("templates")}`}>
          <span className="text-xl">📄</span>
          <span className="hidden md:inline">Templates Config</span>
        </button>
        <button className={`flex items-center gap-2 p-2 rounded w-full text-left ${getActiveClass("history")}`}>
          <span className="text-xl">📁</span>
          <span className="hidden md:inline">History</span>
        </button>
        <button onClick={() => onChangeTab("settings")} className={`flex items-center gap-2 p-2 rounded w-full text-left ${getActiveClass("settings")}`}>
          <span className="text-xl">⚙️</span>
          <span className="hidden md:inline">Settings</span>
        </button>
      </nav>
    </div>
  );
}
