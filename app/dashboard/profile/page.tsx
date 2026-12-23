"use client";
import React, { useEffect, useState } from "react";
import { User, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [bio, setBio] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function load() {
    const data = await api("/api/service-providers/profile");
    setProfile(data.data);
    setBio(data.data?.profile?.bio || "");
    setServiceArea(data.data?.profile?.service_area || "");
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function save() {
    setError("");
    setSaved("");
    try {
      await api("/api/service-providers/profile", {
        method: "PUT",
        body: JSON.stringify({ bio, service_area: serviceArea }),
      });
      setSaved("Profile saved.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto min-h-screen text-white space-y-6">
      <h1 className="text-3xl font-black uppercase italic tracking-tighter">Public Profile</h1>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      {saved && <p className="text-sm font-bold text-emerald-400">{saved}</p>}
      <Card className="bg-[#0B101A] border-zinc-800 p-8 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
            <User size={28} className="text-zinc-700" />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase">{profile?.name || "Provider"}</h2>
            <p className="text-xs font-bold text-zinc-400">{profile?.email}</p>
            <div className="flex items-center gap-4 mt-2 text-xs font-bold text-zinc-400">
              <span className="flex items-center gap-1"><MapPin size={14} /> {serviceArea || "No area saved"}</span>
              <span className="flex items-center gap-1 text-yellow-500"><Star size={14} /> {Number(profile?.profile?.rating || 0).toFixed(1)}</span>
            </div>
          </div>
        </div>
        <Input value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} className="bg-zinc-950 border-zinc-800" placeholder="Service area" />
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} className="bg-zinc-950 border-zinc-800 min-h-[120px]" placeholder="Professional bio" />
        <Button onClick={save} className="bg-[#1B91D7] font-black uppercase text-[10px]">Save profile</Button>
      </Card>
    </div>
  );
}
