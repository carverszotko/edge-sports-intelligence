"use client";

import { useEffect, useState } from "react";

export default function BetTracker() {
  const [bets, setBets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/paper-bets`);
        const data = await res.json();
        setBets(Array.isArray(data) ? data : []);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Bet Tracker</h1>
      {loading ? (
        <p>Loading...</p>
      ) : bets.length === 0 ? (
        <p className="text-gray-500">No paper bets logged yet.</p>
      ) : (
        <div className="space-y-3">
          {bets.map((bet: any) => (
            <div key={bet.id} className="border border-gray-700 rounded p-4 text-sm">
              <div className="font-medium">{bet.game}</div>
              <div>Selection: {bet.selection}</div>
              <div>Odds: {bet.odds > 0 ? "+" : ""}{bet.odds}</div>
              <div>Stake: ${bet.stake}</div>
              {bet.notes && <div className="text-xs text-gray-400 mt-1">{bet.notes}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
