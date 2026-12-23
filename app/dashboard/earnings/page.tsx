"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Wallet } from "lucide-react";
import { api } from "@/lib/api";

export default function EarningsPage() {
  const [earnings, setEarnings] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/service-providers/earnings")
      .then(setEarnings)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="p-6 space-y-8 bg-zinc-950 min-h-screen text-white font-poppins">
      <div>
        <h1 className="text-3xl font-black italic uppercase tracking-tighter text-[#1B91D7]">Earnings Report</h1>
        <p className="text-xs font-black uppercase text-zinc-500">Settled payouts and amounts still held</p>
      </div>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-6">
            <Wallet className="text-[#1B91D7] mb-4" size={24} />
            <p className="text-[10px] font-black uppercase text-zinc-500">Available for Payout</p>
            <h2 className="text-3xl font-black italic tracking-tighter mt-1 text-white">R{Number(earnings?.available_payout || 0).toFixed(2)}</h2>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-6">
            <TrendingUp className="text-emerald-500 mb-4" size={24} />
            <p className="text-[10px] font-black uppercase text-zinc-500">Held in escrow</p>
            <h2 className="text-3xl font-black italic tracking-tighter mt-1 text-white">R{Number(earnings?.pending_escrow || 0).toFixed(2)}</h2>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-6">
            <p className="text-[10px] font-black uppercase text-zinc-500">Completed payouts</p>
            <h2 className="text-3xl font-black italic tracking-tighter mt-1 text-white">{earnings?.total_jobs || 0}</h2>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
