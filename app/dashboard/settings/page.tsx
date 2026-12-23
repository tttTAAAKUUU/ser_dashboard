"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const [serviceArea, setServiceArea] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/service-providers/profile")
      .then((data) => setServiceArea(data.data?.profile?.service_area || ""))
      .catch((err) => setError(err.message));
  }, []);

  async function save() {
    setError("");
    setMessage("");
    try {
      await api("/api/service-providers/profile", {
        method: "PUT",
        body: JSON.stringify({ service_area: serviceArea }),
      });
      setMessage("Service area saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings");
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-10 min-h-screen pb-20 text-white">
      <header>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Settings</h1>
        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">Where you take SER jobs</p>
      </header>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      {message && <p className="text-sm font-bold text-emerald-400">{message}</p>}
      <Card className="bg-[#0B101A] border-zinc-800 p-6 space-y-6">
        <div className="space-y-2">
          <Label className="text-zinc-400 text-[10px] font-black uppercase">Operating Base</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
            <Input value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} className="bg-zinc-950 border-zinc-800 pl-10 text-white font-bold h-11" />
          </div>
        </div>
        <Button onClick={save} className="bg-[#1B91D7] text-white font-black uppercase tracking-widest px-8 h-11">
          <Save size={16} className="mr-2" /> Save
        </Button>
      </Card>
    </div>
  );
}
