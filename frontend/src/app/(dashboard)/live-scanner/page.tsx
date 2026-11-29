"use client";

import { useEffect, useState } from "react";

export default function LiveScanner() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const load = async () => {
    setError("");
    try {
      const res = await fetch(`${apiUrl}/api/report`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setReport(data);
    } catch (e: any) {
      setError(e.message || "Failed to load");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const games = report?.games || [];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">Live Scanner</h1>
      <p className="text-sm text-gray-400 mb-4">API: {apiUrl}</p>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-400">Error: {error}</p>}

      {!loading && !error && games.length === 0 && (
        <p className="text-gray-500">No live games reported yet.</p>
      )}

      {games.length > 0 && (
        <div className="space-y-3 mb-6">
          {games.map((g: any, i: number) => (
            <div key={i} className="border border-gray-700 rounded p-4 text-sm">
              <div className="font-medium">{g.away_team} @ {g.home_team}</div>
              <div className="text-xs text-gray-400">
                {g.status || "—"} {g.quarter ? `• ${g.quarter}` : ""}
              </div>
              {(g.home_score != null || g.away_score != null) && (
                <div className="mt-1">
                  {g.away_score ?? "—"} - {g.home_score ?? "—"}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <details className="text-xs text-gray-500">
        <summary>Raw report</summary>
        <pre className="mt-2 overflow-auto max-h-64">{JSON.stringify(report, null, 2)}</pre>
      </details>
    </div>
  );
}
