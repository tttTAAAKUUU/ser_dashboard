"use client";
import { useEffect, useState } from "react";
import { PastRequestCard } from "@/components/PastRequestCard";
import { api } from "@/lib/api";

export default function PastRequestsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/service-providers/history")
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 min-h-screen">
      <header>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Job History</h1>
        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">Completed jobs from the API</p>
      </header>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      <div className="space-y-3">
        {rows.length === 0 && !error && <p className="text-xs font-bold uppercase text-zinc-500">No completed jobs yet.</p>}
        {rows.map((row) => (
          <PastRequestCard
            key={row.id}
            serviceName={typeof row.serviceName === "string" ? row.serviceName : "Service"}
            clientName={row.clientName}
            rating={row.rating}
            price={row.price}
            date={row.date}
          />
        ))}
      </div>
    </div>
  );
}
