"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function MenuPage() {
  const [rows, setRows] = useState<{ key: string; name: string; suggested: string; price: string }[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    Promise.all([api("/api/catalogue"), api("/api/service-providers/menu")])
      .then(([catalogue, menu]) => {
        const prices = menu.prices || {};
        const next: { key: string; name: string; suggested: string; price: string }[] = [];
        Object.values(catalogue.cosmetics?.categories || {}).forEach((group: any) => {
          group.forEach((item: any) => next.push({ key: item.key, name: item.name, suggested: item.price, price: prices[item.key] || item.price || "" }));
        });
        setRows(next);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function save() {
    setError("");
    setSaved("");
    const prices: Record<string, string> = {};
    rows.forEach((row) => {
      if (row.price) prices[row.key] = row.price;
    });
    try {
      await api("/api/service-providers/menu", { method: "PUT", body: JSON.stringify({ prices }) });
      setSaved("Menu saved. Matching hair and beauty requests can appear on the job board.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save menu");
    }
  }

  return (
    <div className="p-6 space-y-6 text-white">
      <h1 className="text-3xl font-black uppercase italic tracking-tighter">Your menu</h1>
      <p className="text-xs font-bold uppercase text-zinc-500">Customers see these prices. You accept at this number.</p>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      {saved && <p className="text-sm font-bold text-emerald-400">{saved}</p>}
      <div className="space-y-3">
        {rows.map((row, index) => (
          <div key={row.key} className="grid grid-cols-3 gap-3 items-center border border-zinc-800 p-3">
            <p className="text-xs font-black uppercase">{row.name}</p>
            <p className="text-xs text-zinc-500">SER R{row.suggested}</p>
            <Input
              value={row.price}
              onChange={(e) => setRows((current) => current.map((item, i) => i === index ? { ...item, price: e.target.value } : item))}
              className="bg-zinc-950 border-zinc-800"
            />
          </div>
        ))}
      </div>
      <Button onClick={save} className="bg-[#1B91D7] font-black uppercase text-[10px]">Save menu</Button>
    </div>
  );
}
