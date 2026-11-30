"use client";

import { useState } from "react";

export default function Props() {
  const [player, setPlayer] = useState("");
  const [propType, setPropType] = useState("Passing Yards");
  const [line, setLine] = useState("200");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const analyze = async () => {
    if (!player) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        `${apiUrl}/api/prop?player=${encodeURIComponent(player)}&prop_type=${encodeURIComponent(propType)}&line=${line}&odds=-110`
      );
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: "Failed to analyze prop" });
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">Props</h1>
      <p className="text-sm text-gray-400 mb-6">Player and game prop analysis</p>

      <div className="max-w-md space-y-3">
        <input
          value={player}
          onChange={(e) => setPlayer(e.target.value)}
          placeholder="Player name"
          className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
        />
        <select
          value={propType}
          onChange={(e) => setPropType(e.target.value)}
          className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
        >
          <option>Passing Yards</option>
          <option>Rushing Yards</option>
          <option>Receiving Yards</option>
          <option>Touchdowns</option>
          <option>Completions</option>
        </select>
        <input
          value={line}
          onChange={(e) => setLine(e.target.value)}
          placeholder="Line"
          className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
        />
        <button
          onClick={analyze}
          disabled={loading || !player}
          className="bg-blue-600 px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze Prop"}
        </button>
      </div>

      {result && !result.error && (
        <div className="mt-6 border border-gray-700 rounded p-4 max-w-md text-sm space-y-2">
          <div className="font-medium">{player} — {propType}</div>
          <div>Line: {line}</div>
          <div>Status: {result.status || "—"}</div>
          {result.edge != null && <div>Edge: {(result.edge * 100).toFixed(1)}%</div>}
          {result.notes && <div className="text-xs text-gray-400">{result.notes}</div>}
        </div>
      )}

      {result?.error && <p className="text-red-400 mt-4">{result.error}</p>}
    </div>
  );
}
