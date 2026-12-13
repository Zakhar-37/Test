import {
  useId,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import { INITIAL_INCIDENTS } from "./mock-data";
import {
  IncidentFeed,
  type IncidentFeedHandle,
} from "./components/IncidentFeed";
import { useTheme } from "./components/ThemeContext";
import { useIncidentsReducer } from "./hooks/useIncidentsReducer";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { HeavyAnalyticsTab } from "./components/HeavyTab";
import { SubmitButton } from "./components/SubmitButton";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const id = useId();
  const feedRef = useRef<IncidentFeedHandle>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "analytics">("feed");
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (nextTab: "feed" | "analytics") => {
    startTransition(() => {
      setActiveTab(nextTab);
    });
  };

  const { incidents, addIncident, toggleAckIncident, clearAcknowledged } =
    useIncidentsReducer(INITIAL_INCIDENTS);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(e.currentTarget);
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    console.log(title);
    if (!title.trim()) return;

    addIncident(title.trim());
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER: Сетевой статус + Переключатель темы + Вкладки */}
        <header className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl backdrop-blur">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full animate-pulse ${isOnline ? "bg-emerald-400" : "bg-rose-400"}`}
            />
            <h1 className="text-xl font-bold tracking-tight">
              PulseOps Command Center
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("feed")}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium ${
                activeTab === "feed"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Live Feed
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("analytics")}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium flex items-center gap-2 ${
                activeTab === "analytics"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <span>Heavy Analytics</span>
              {isPending && activeTab !== "analytics" && (
                <span className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              )}
            </button>
            <button
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
              onClick={() => toggleTheme(theme)}
            >
              Theme: {theme}
            </button>
          </div>
        </header>

        {/* ОСНОВНАЯ СЕТКА */}
        {activeTab === "analytics" ? (
          <HeavyAnalyticsTab />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ЛЕВАЯ КОЛОНКА: Форма создания инцидента + Быстрые команды */}
            <aside className="space-y-6">
              <form
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4"
                onSubmit={handleSubmit}
              >
                <h2 className="font-semibold text-slate-200">
                  Report New Incident
                </h2>
                <div>
                  <label
                    className="block text-xs text-slate-400 mb-1"
                    htmlFor={id}
                  >
                    Incident Title
                  </label>
                  <input
                    name="title"
                    placeholder="e.g. Redis connection timeout"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                    id={id}
                  />
                </div>
                <SubmitButton
                  type="submit"
                  className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition"
                >
                  Dispatch Incident
                </SubmitButton>
              </form>

              {/* Панель управления дочерним виджетом */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                <h3 className="text-sm font-semibold text-slate-300">
                  Terminal Controls
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => feedRef.current?.focusSearch()}
                    className="flex-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs"
                  >
                    Focus Search
                  </button>
                  <button
                    onClick={() => feedRef.current?.scrollToTop()}
                    className="flex-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs"
                  >
                    Scroll Top
                  </button>
                </div>
                <button
                  type="button"
                  onClick={clearAcknowledged}
                  className="w-full py-1.5 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-medium transition"
                >
                  Clear Acknowledged
                </button>
              </div>
            </aside>
            {/* Кнопка для экшена CLEAR_ACK */}

            {/* ПРАВАЯ КОЛОНКА (2/3): Поиск + Замер ширины панели + Список инцидентов */}

            <IncidentFeed
              ref={feedRef}
              incidents={incidents}
              onAcknowledge={toggleAckIncident}
            />
          </div>
        )}
      </div>
    </div>
  );
}
