import { useState, useEffect } from "react";
import CreateUrl from "./components/CreateUrl";
import UrlCard from "./components/UrlCard";
import { getUrls } from "./api";
import "./index.css";

function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-xl z-50">
      {message}
    </div>
  );
}

export default function App() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchUrls = async () => {
    try {
      const data = await getUrls();
      setUrls(data);
    } catch {
      setToast("Failed to load URLs. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUrls(); }, []);

  const handleCreated = (result) => {
    setToast(`Created! ${result.short_url}`);
    fetchUrls();
  };

  const handleDeleted = (code) => {
    setUrls((prev) => prev.filter((u) => u.code !== code));
    setToast("Deleted.");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SmartLink</h1>
              <p className="text-indigo-200 text-sm mt-1">
                URL shortener with conditional redirect rules
              </p>
            </div>
            <div className="flex gap-6 text-center">
              {[
                [urls.length, "Links"],
                [urls.reduce((s, u) => s + u.click_count, 0), "Clicks"],
                [urls.reduce((s, u) => s + u.rules.length, 0), "Rules"],
              ].map(([val, label]) => (
                <div key={label}>
                  <div className="text-2xl font-bold">{val}</div>
                  <div className="text-indigo-200 text-xs">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Left panel */}
        <aside className="lg:col-span-2 space-y-4 lg:sticky lg:top-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-800 mb-5">Create Short URL</h2>
            <CreateUrl onCreated={handleCreated} />
          </div>

          {/* Rule type legend */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">
              Rule Conditions
            </p>
            <div className="space-y-2 text-xs">
              {[
                ["bg-sky-400", "Device", "mobile · tablet · desktop"],
                ["bg-amber-400", "Time of Day", "morning · afternoon · evening · night"],
                ["bg-emerald-400", "Day of Week", "monday … sunday"],
                ["bg-gray-300", "Default", "always matches (fallback)"],
              ].map(([dot, label, desc]) => (
                <div key={label} className="flex items-start gap-2">
                  <span className={`w-2 h-2 rounded-full ${dot} shrink-0 mt-0.5`} />
                  <div>
                    <span className="font-medium text-slate-700">{label} </span>
                    <span className="text-slate-400">{desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Right panel — URL list */}
        <section className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-800">
              Your Links
              {!loading && (
                <span className="ml-2 text-sm font-normal text-slate-400">({urls.length})</span>
              )}
            </h2>
            <button
              onClick={fetchUrls}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
            >
              ↻ Refresh
            </button>
          </div>

          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 h-20 animate-pulse" />
              ))}
            </div>
          )}

          {!loading && urls.length === 0 && (
            <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-200">
              <div className="text-4xl mb-3">🔗</div>
              <p className="font-medium text-slate-600">No links yet</p>
              <p className="text-sm mt-1">Create your first short URL on the left.</p>
            </div>
          )}

          {!loading &&
            urls.map((url) => (
              <UrlCard key={url.code} url={url} onDeleted={handleDeleted} />
            ))}
        </section>
      </main>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
