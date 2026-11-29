"use client";

import { useEffect, useState } from "react";

export default function LiveScanner() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const load = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/report`);
      const data = await res.json();
      setReport(data);
    } catch (e) {}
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
      <p className="text-sm text-gray-400 mb-6">Games from Live Games Scanner</p>

      {loading ? (
        <p>Loading...</p>
      ) : games.length === 0 ? (
        <p className="text-gray-500">No live games reported yet.</p>
      ) : (
        <div className="space-y-3">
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
              {g.details && <div className="text-xs text-gray-500 mt-1">{g.details}</div>}
            </div>
          ))}
        </div>
      )}

      {report?.updated && (
        <p className="text-xs text-gray-500 mt-4">Last update: {report.updated}</p>
      )}
    </div>
  );
}
