"use client";

import { useEffect, useState } from "react";

export default function ValueBets() {
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/report`);
        const data = await res.json();
        const games = data.games || [];
        const oddsList = data.odds || [];

        const results = [];
        for (const g of games) {
          if (!g.home_team || !g.away_team) continue;
          const match = oddsList.find(
            (o: any) =>
              o.home_team?.toLowerCase().includes(g.home_team?.toLowerCase()) ||
              g.home_team?.toLowerCase().includes(o.home_team?.toLowerCase())
          );
          const odds = match?.home_odds || -110;
          try {
            const vRes = await fetch(
              `${apiUrl}/api/value?home_team=${encodeURIComponent(g.home_team)}&away_team=${encodeURIComponent(g.away_team)}&odds=${odds}&year=2026`
            );
            const vData = await vRes.json();
            if (vData.status === "VALUE") {
              results.push({
                matchup: `${g.away_team} @ ${g.home_team}`,
                odds,
                ...vData,
              });
            }
          } catch (e) {}
        }
        setOpportunities(results);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Value Bets</h1>
      {loading ? (
        <p>Analyzing...</p>
      ) : opportunities.length === 0 ? (
        <p className="text-gray-500">No value bets found in the current report.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {opportunities.map((opp: any, i: number) => (
            <div key={i} className="border border-green-600 bg-green-950/20 rounded p-4 text-sm">
              <div className="font-medium">{opp.matchup}</div>
              <div>Odds: {opp.odds > 0 ? "+" : ""}{opp.odds}</div>
              <div className="mt-1">Edge: <span className="text-green-400">{(opp.edge * 100).toFixed(1)}%</span></div>
              <div>Model: {((opp.estimated_probability || 0) * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
