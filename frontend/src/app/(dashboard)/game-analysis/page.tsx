"use client";

import { useEffect, useState } from "react";

export default function GameAnalysis() {
  const [games, setGames] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/report`);
        const data = await res.json();
        setGames(data.games || []);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  const analyzeGame = async (game: any) => {
    setSelected(game);
    setAnalysis(null);
    try {
      const res = await fetch(
        `${apiUrl}/api/analyze?home_team=${encodeURIComponent(game.home_team)}&away_team=${encodeURIComponent(game.away_team)}&year=2026`
      );
      setAnalysis(await res.json());
    } catch (e) {
      setAnalysis({ error: "Analysis failed" });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Game Analysis</h1>
      {loading ? (
        <p>Loading...</p>
      ) : games.length === 0 ? (
        <p className="text-gray-500">No games in the latest report.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            {games.map((g: any, i: number) => (
              <button
                key={i}
                onClick={() => analyzeGame(g)}
                className="w-full text-left border border-gray-700 rounded p-3 hover:bg-gray-800 text-sm"
              >
                <div className="font-medium">{g.away_team} @ {g.home_team}</div>
                <div className="text-xs text-gray-400">{g.status} {g.quarter || ""}</div>
                {(g.home_score != null || g.away_score != null) && (
                  <div className="text-xs mt-1">{g.away_score ?? "—"} - {g.home_score ?? "—"}</div>
                )}
              </button>
            ))}
          </div>
          <div>
            {selected && (
              <div className="border border-gray-700 rounded p-4 text-sm">
                <div className="font-medium mb-2">{selected.away_team} @ {selected.home_team}</div>
                {analysis ? (
                  analysis.error ? (
                    <p className="text-red-400">{analysis.error}</p>
                  ) : (
                    <div className="space-y-1">
                      <div>Status: {analysis.status || "—"}</div>
                      {analysis.home_win_probability != null && (
                        <div>Home Win Prob: {(analysis.home_win_probability * 100).toFixed(1)}%</div>
                      )}
                      {analysis.notes && <div className="text-xs text-gray-400 mt-2">{analysis.notes}</div>}
                    </div>
                  )
                ) : (
                  <p className="text-gray-500">Click a game to analyze</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
