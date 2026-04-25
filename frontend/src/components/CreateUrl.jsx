import { useState } from "react";
import RuleBuilder from "./RuleBuilder";
import { createUrl } from "../api";

export default function CreateUrl({ onCreated }) {
  const [defaultUrl, setDefaultUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await createUrl({
        default_url: defaultUrl,
        custom_code: customCode || undefined,
        rules,
      });
      onCreated(result);
      setDefaultUrl("");
      setCustomCode("");
      setRules([]);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Default / Fallback URL <span className="text-red-400">*</span>
        </label>
        <input
          type="url"
          required
          placeholder="https://your-long-url.com"
          value={defaultUrl}
          onChange={(e) => setDefaultUrl(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
        />
        <p className="text-xs text-slate-400 mt-1">Used when no rule matches.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Custom short code <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden focus-within:ring-2 focus-within:ring-indigo-400">
          <span className="px-3 text-slate-400 text-sm border-r border-slate-200 bg-slate-50 py-2.5 shrink-0">
            127.0.0.1:8000/
          </span>
          <input
            type="text"
            placeholder="my-brand"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </div>

      <RuleBuilder rules={rules} onChange={setRules} />

      {error && (
        <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2 border border-red-100">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
      >
        {loading ? "Creating..." : "Create Short URL"}
      </button>
    </form>
  );
}
