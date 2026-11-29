"use client";

import { useState } from "react";

const teams = [
  "Alabama", "Arizona", "Arizona State", "Arkansas", "Auburn", "Baylor",
  "Boston College", "BYU", "California", "Clemson", "Colorado", "Duke",
  "Florida", "Florida State", "Georgia", "Georgia Tech", "Illinois",
  "Indiana", "Iowa", "Iowa State", "Kansas", "Kansas State", "Kentucky",
  "LSU", "Louisville", "Maryland", "Miami", "Michigan", "Michigan State",
  "Minnesota", "Mississippi State", "Missouri", "Nebraska", "North Carolina",
  "NC State", "Northwestern", "Notre Dame", "Ohio State", "Oklahoma",
  "Oklahoma State", "Ole Miss", "Oregon", "Oregon State", "Penn State",
  "Pittsburgh", "Purdue", "Rutgers", "South Carolina", "Southern Cal",
  "Stanford", "Syracuse", "TCU", "Tennessee", "Texas", "Texas A&M",
  "Texas Tech", "UCLA", "USC", "Utah", "Vanderbilt", "Virginia",
  "Virginia Tech", "Wake Forest", "Washington", "Washington State",
  "West Virginia", "Wisconsin"
].sort();

const weatherOptions = [
  { label: "Clear", value: "clear", adjustment: 0 },
  { label: "Sunny", value: "sunny", adjustment: 1 },
  { label: "Rainy", value: "rainy", adjustment: -2 },
  { label: "Cold", value: "cold", adjustment: -1 },
  { label: "Windy", value: "windy", adjustment: -1 },
  { label: "Rainy + Windy", value: "rainy_windy", adjustment: -3 },
  { label: "Cold + Windy", value: "cold_windy", adjustment: -2 },
];

export default function SimulationLab() {
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [homeSearch, setHomeSearch] = useState("");
  const [awaySearch, setAwaySearch] = useState("");
  const [showHome, setShowHome] = useState(false);
  const [showAway, setShowAway] = useState(false);
  const [weather, setWeather] = useState("clear");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const filteredHome = teams.filter(t => t.toLowerCase().includes(homeSearch.toLowerCase()));
  const filteredAway = teams.filter(t => t.toLowerCase().includes(awaySearch.toLowerCase()));

  const selectHome = (team: string) => {
    setHome(team);
    setHomeSearch(team);
    setShowHome(false);
  };

  const selectAway = (team: string) => {
    setAway(team);
    setAwaySearch(team);
    setShowAway(false);
  };

  const fetchWithRetry = async (url: string, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 45000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);
        if (res.ok) return res;
      } catch (e) {
        if (i === retries - 1) throw e;
        setStatus(`Backend waking up... attempt ${i + 2}`);
        await new Promise(r => setTimeout(r, 5000));
      }
    }
    throw new Error("Failed after retries");
  };

  const runSim = async () => {
    if (!home || !away) return;
    setLoading(true);
    setResult(null);
    setStatus("Starting simulation...");
    try {
      const res = await fetchWithRetry(
        `${apiUrl}/api/simulate?home_team=${encodeURIComponent(home)}&away_team=${encodeURIComponent(away)}`
      );
      const data = await res.json();
      const adj = weatherOptions.find(w => w.value === weather)?.adjustment || 0;
      if (data.home_win_probability != null) {
        data.home_win_probability = Math.max(0, Math.min(1, data.home_win_probability + adj * 0.01));
      }
      setResult(data);
      setStatus("");
    } catch (e) {
      setResult({ error: "Simulation failed. Backend may still be waking up — try again in a moment." });
      setStatus("");
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Simulation Lab</h1>
      <p className="text-sm text-gray-400 mb-6">Monte Carlo simulation with weather</p>

      <div className="grid md:grid-cols-2 gap-4 max-w-2xl mb-4">
        <div className="relative">
          <input
            value={homeSearch}
            onChange={(e) => { setHomeSearch(e.target.value); setShowHome(true); }}
            onFocus={() => setShowHome(true)}
            placeholder="Home team"
            className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
          />
          {showHome && (
            <div className="absolute z-10 w-full max-h-48 overflow-y-auto border border-gray-600 bg-gray-900 rounded mt-1">
              {filteredHome.map(t => (
                <div key={t} onClick={() => selectHome(t)} className="p-2 hover:bg-gray-700 cursor-pointer text-sm">
                  {t}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <input
            value={awaySearch}
            onChange={(e) => { setAwaySearch(e.target.value); setShowAway(true); }}
            onFocus={() => setShowAway(true)}
            placeholder="Away team"
            className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
          />
          {showAway && (
            <div className="absolute z-10 w-full max-h-48 overflow-y-auto border border-gray-600 bg-gray-900 rounded mt-1">
              {filteredAway.map(t => (
                <div key={t} onClick={() => selectAway(t)} className="p-2 hover:bg-gray-700 cursor-pointer text-sm">
                  {t}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-2xl mb-4">
        <select
          value={weather}
          onChange={(e) => setWeather(e.target.value)}
          className="w-full border border-gray-600 bg-gray-800 p-2 rounded"
        >
          {weatherOptions.map(w => (
            <option key={w.value} value={w.value}>{w.label}</option>
          ))}
        </select>
      </div>

      <button
        onClick={runSim}
        disabled={loading || !home || !away}
        className="bg-blue-600 px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Simulating..." : "Run Simulation"}
      </button>

      {status && <p className="text-sm text-yellow-400 mt-2">{status}</p>}

      {result && !result.error && (
        <div className="mt-6 border border-gray-700 rounded p-4 max-w-md text-sm space-y-3">
          <div className="font-medium">{away} @ {home}</div>
          <div>Home Win Probability: {((result.home_win_probability || 0) * 100).toFixed(1)}%</div>
          <div className="w-full bg-gray-700 rounded h-4">
            <div
              className="bg-blue-500 h-4 rounded"
              style={{ width: `${(result.home_win_probability || 0) * 100}%` }}
            />
          </div>
          {result.average_margin != null && <div>Avg Margin: {result.average_margin}</div>}
          <div className="text-xs text-gray-500">Weather: {weatherOptions.find(w => w.value === weather)?.label}</div>
        </div>
      )}

      {result?.error && <p className="text-red-400 mt-4">{result.error}</p>}
    </div>
  );
}
