"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import { api } from "@/lib/api";

function ResetPasswordForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    setMessage("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      await api("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token: params.get("token"), password }),
      });
      setMessage("Password updated. You can sign in now.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-6">
        <div className="space-y-2">
          <Lock className="text-[#1B91D7]" size={32} />
          <h2 className="text-2xl font-black italic uppercase text-white tracking-tighter">New Password</h2>
        </div>
        {error && <p className="text-xs font-bold text-red-400">{error}</p>}
        {message && <p className="text-xs font-bold text-emerald-400">{message}</p>}
        <div className="space-y-1.5">
          <Label className="text-zinc-400 text-[9px] font-black uppercase">New Password</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-zinc-950 border-zinc-800 h-11 text-white" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-zinc-400 text-[9px] font-black uppercase">Confirm Password</Label>
          <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="bg-zinc-950 border-zinc-800 h-11 text-white" />
        </div>
        <Button onClick={submit} className="w-full bg-[#1B91D7] text-white font-black h-12 rounded-xl uppercase italic tracking-widest">
          Update Credentials
        </Button>
      </div>
    </div>
  );
}

export default function ResetPasswordNew() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
