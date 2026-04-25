import { useState } from "react";
import { deleteUrl } from "../api";

const BADGE = {
  device: "bg-sky-100 text-sky-700 border-sky-200",
  time: "bg-amber-100 text-amber-700 border-amber-200",
  day: "bg-emerald-100 text-emerald-700 border-emerald-200",
  default: "bg-gray-100 text-gray-600 border-gray-200",
};

function truncate(url, n = 45) {
  try {
    const clean = url.replace(/^https?:\/\//, "");
    return clean.length > n ? clean.slice(0, n) + "…" : clean;
  } catch {
    return url;
  }
}

export default function UrlCard({ url, onDeleted }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const shortUrl = `http://127.0.0.1:8000/${url.code}`;

  const copy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this short URL and all its rules?")) return;
    setDeleting(true);
    await deleteUrl(url.code);
    onDeleted(url.code);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="px-5 py-4 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-indigo-600 font-semibold text-sm">/{url.code}</span>
            {url.rules.length > 0 && (
              <span className="text-xs bg-indigo-50 text-indigo-500 border border-indigo-100 px-2 py-0.5 rounded-full">
                {url.rules.length} rule{url.rules.length > 1 ? "s" : ""}
              </span>
            )}
            <span className="text-xs bg-slate-50 text-slate-500 border border-slate-100 px-2 py-0.5 rounded-full">
              {url.click_count} click{url.click_count !== 1 ? "s" : ""}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 truncate" title={url.default_url}>
            → {truncate(url.default_url)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={copy}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
              copied
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <a
            href={shortUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs px-3 py-1.5 rounded-lg border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 font-medium transition-colors"
          >
            Visit ↗
          </a>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs px-2 py-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors"
          >
            {deleting ? "…" : "✕"}
          </button>
        </div>
      </div>

      {/* Rules section */}
      {url.rules.length > 0 && (
        <div className="border-t border-slate-100">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center gap-2 px-5 py-2.5 text-xs text-slate-500 hover:bg-slate-50 transition-colors text-left"
          >
            <span className={`transition-transform ${expanded ? "rotate-90" : ""}`}>›</span>
            {expanded ? "Hide" : "Show"} redirect rules
          </button>

          {expanded && (
            <div className="px-5 pb-4 space-y-2">
              {url.rules.map((rule, i) => (
                <div key={rule.id} className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-400">{i + 1}.</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${BADGE[rule.condition_type]}`}>
                    {rule.condition_type === "default"
                      ? "default"
                      : `${rule.condition_type} = ${rule.condition_value}`}
                  </span>
                  <span className="text-slate-300 text-xs">→</span>
                  <span className="text-xs text-slate-500 truncate max-w-xs" title={rule.destination_url}>
                    {truncate(rule.destination_url, 40)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
