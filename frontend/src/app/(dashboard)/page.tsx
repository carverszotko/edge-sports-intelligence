"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [report, setReport] = useState<any>(null);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [performance, setPerformance] = useState<any>(null);
  const [loggedGames, setLoggedGames] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  const findOdds = (game: any, oddsList: any[]) => {
    if (!oddsList || !Array.isArray(oddsList)) return -110;
    const match = oddsList.find(
      (o: any) =>
        o.home_team?.toLowerCase().includes(game.home_team?.toLowerCase()) ||
        game.home_team?.toLowerCase().includes(o.home_team?.toLowerCase())
    );
    return match?.home_odds || -110;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const betsRes = await fetch(`${apiUrl}/api/paper-bets`);
      const bets = await betsRes.json();
      const logged = new Set<string>();
      if (Array.isArray(bets)) {
        bets.forEach((b: any) => {
          if (b.game) logged.add(b.game);
        });
      }
      setLoggedGames(logged);
    } catch (e) {}

    let gameList: any[] = [];
    let oddsList: any[] = [];
    try {
      const reportRes = await fetch(`${apiUrl}/api/report`);
      const reportData = await reportRes.json();
      setReport(reportData);
      gameList = reportData.games || [];
      oddsList = reportData.odds || [];
    } catch (e) {}

    const results = [];
    for (const g of gameList) {
      if (!g.home_team || !g.away_team) continue;
      const odds = findOdds(g, oddsList);
      try {
        const res = await fetch(
          `${apiUrl}/api/value?home_team=${encodeURIComponent(g.home_team)}&away_team=${encodeURIComponent(g.away_team)}&odds=${odds}&year=2026`
        );
        const data = await res.json();
        const gameName = `${g.away_team} @ ${g.home_team}`;
        results.push({
          gameName,
          matchup: gameName,
          bet: `${g.home_team} Moneyline`,
          odds,
          home_team: g.home_team,
          away_team: g.away_team,
          home_score: g.home_score,
          away_score: g.away_score,
          status: g.status,
          quarter: g.quarter,
          isValue: data.status === "VALUE",
          ...data,
        });
      } catch (e) {}
    }
    setAnalyses(results);

    try {
      const perf = await fetch(`${apiUrl}/api/performance`);
      setPerformance(await perf.json());
    } catch (e) {}

    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const logPaperBet = async (opp: any) => {
    try {
      const res = await fetch(`${apiUrl}/api/paper-bets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          home_team: opp.home_team,
          away_team: opp.away_team,
          bet_type: "moneyline",
          selection: opp.home_team,
          odds: opp.odds,
          stake: 20,
          estimated_probability: opp.estimated_probability,
          edge: opp.edge,
        }),
      });
      if (res.ok) {
        setMessage(`Logged: ${opp.matchup}`);
        loadData();
      } else {
        setMessage("Failed to log bet");
      }
    } catch (e) {
      setMessage("Error logging bet");
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">EDGE Sports Intelligence</h1>
        <p className="text-sm text-gray-400">Live & Upcoming Games</p>
      </div>

      {message && <div className="text-sm text-green-400">{message}</div>}

      {report?.content && (
        <div className="text-sm border border-gray-700 rounded p-3">
          <div className="text-xs text-gray-500 mb-1">Latest Report</div>
          <div>{report.content}</div>
          {report.updated && (
            <div className="text-xs text-gray-500 mt-1">Updated: {report.updated}</div>
          )}
        </div>
      )}

      <section>
        <h2 className="text-lg font-semibold mb-3">Current Games</h2>
        {loading ? (
          <p>Loading games...</p>
        ) : analyses.length === 0 ? (
          <p className="text-gray-500">No current games from the scanner yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {analyses.map((opp: any) => {
              const isLogged = loggedGames.has(opp.gameName);
              return (
                <div
                  key={opp.gameName}
                  className={`border rounded p-4 ${
                    opp.isValue
                      ? "border-green-600 bg-green-950/20"
                      : "border-gray-700"
                  }`}
                >
                  <div className="font-semibold">{opp.matchup}</div>
                  <div className="text-xs text-gray-400">
                    {opp.status || "—"} {opp.quarter ? `• ${opp.quarter}` : ""}
                  </div>
                  {(opp.home_score != null || opp.away_score != null) && (
                    <div className="text-sm mt-1">
                      Score: {opp.away_score ?? "—"} - {opp.home_score ?? "—"}
                    </div>
                  )}
                  <div className="text-sm mt-1">
                    {opp.bet} ({opp.odds > 0 ? "+" : ""}{opp.odds})
                  </div>
                  <div className="text-sm mt-2">
                    Edge:{" "}
                    <span className={opp.isValue ? "text-green-400" : "text-red-400"}>
                      {(opp.edge * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-sm">
                    Model: {((opp.estimated_probability || 0) * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs mt-1 text-gray-400">
                    {opp.isValue ? "VALUE" : "NO VALUE"}
                  </div>
                  <button
                    onClick={() => logPaperBet(opp)}
                    disabled={isLogged}
                    className={`mt-3 text-sm px-3 py-1 rounded ${
                      isLogged
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {isLogged ? "Logged" : "Log as Paper Bet"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Paper Trading Performance</h2>
        {performance ? (
          <div className="border border-gray-700 rounded p-4 text-sm">
            <div>Total Bets: {performance.total_bets || 0}</div>
            <div>Win Rate: {performance.win_rate ? (performance.win_rate * 100).toFixed(1) + "%" : "—"}</div>
            <div>ROI: {performance.roi ? (performance.roi * 100).toFixed(1) + "%" : "—"}</div>
            <div className="text-xs text-gray-500 mt-2">{performance.notes}</div>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No paper bets logged yet.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Labs</h2>
        <div className="grid gap-3 md:grid-cols-3 text-sm">
          <div className="border border-gray-700 rounded p-4">
            <div className="font-medium">Parlay Lab</div>
            <div className="text-gray-400 text-xs mt-1">Build and evaluate parlays</div>
          </div>
          <div className="border border-gray-700 rounded p-4">
            <div className="font-medium">Simulation Lab</div>
            <div className="text-gray-400 text-xs mt-1">Run Monte Carlo simulations</div>
          </div>
          <div className="border border-gray-700 rounded p-4">
            <div className="font-medium">Agent Center</div>
            <div className="text-gray-400 text-xs mt-1">View all agents</div>
          </div>
        </div>
      </section>

      <p className="text-xs text-gray-500">
        Games and scores from Live Games Scanner. Odds from Odds Monitor when available.
      </p>
    </div>
  );
}
