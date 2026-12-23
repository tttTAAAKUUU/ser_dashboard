"use client";

import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AddressSearch from "@/components/AddressSearch";

const DOMAINS = [
  { id: "cosmetics", label: "Personal Care & Wellness" },
  { id: "domestic", label: "Domestic & Laundry" },
  { id: "car", label: "Mobile Car Wash" },
  { id: "training", label: "Fitness & Training" },
];

export default function OnboardingPage() {
  const [status, setStatus] = useState<any>(null);
  const [domain, setDomain] = useState("cosmetics");
  const [serviceArea, setServiceArea] = useState("");
  const [bio, setBio] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const data = await api("/api/service-providers/onboarding");
    setStatus(data);
    setServiceArea(data.service_area || "");
    setBio(data.bio || "");
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function save() {
    setError("");
    setMessage("");
    try {
      await api("/api/service-providers/onboarding", {
        method: "PUT",
        body: JSON.stringify({ domains: [domain], service_area: serviceArea, bio }),
      });
      await load();
      setMessage("Services saved. Hair and other matching requests can now reach your board after verification.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save onboarding");
    }
  }

  async function submitKyc() {
    setError("");
    try {
      if (!consent) throw new Error("POPIA consent is required.");
      await api("/kyc/start", { method: "POST", body: JSON.stringify({ consent: true }) });
      await load();
      setMessage("Verification submitted for SER review.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit verification");
    }
  }

  async function resend() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const data = await api("/auth/resend-verification", { method: "POST", body: JSON.stringify({ email: user.email }) });
    if (data.email_status === "sent") {
      setMessage("Verification email sent again. Open the link in that email.");
      return;
    }
    setMessage(data.verify_url
      ? `SER could not send the email. Open this local verification link: ${data.verify_url}`
      : "SER could not send the verification email. Outbound email is not configured.");
  }

  return (
    <div className="space-y-6 text-white">
      <h1 className="text-3xl font-black uppercase italic tracking-tighter">Finish onboarding</h1>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      {message && <p className="text-sm font-bold text-emerald-400">{message}</p>}
      {status && (
        <div className="grid gap-3 md:grid-cols-2">
          <p className="border border-zinc-800 p-4 text-xs font-bold uppercase">Email: {status.email_verified ? "Verified" : "Waiting for the email link"}</p>
          <p className="border border-zinc-800 p-4 text-xs font-bold uppercase">KYC: {status.kyc_status}</p>
          <p className="border border-zinc-800 p-4 text-xs font-bold uppercase">Services linked: {status.service_count}</p>
          <p className="border border-zinc-800 p-4 text-xs font-bold uppercase">Ready for jobs: {status.ready_for_jobs ? "Yes" : "Not yet"}</p>
        </div>
      )}
      {!status?.email_verified && (
        <Button onClick={resend} className="bg-white text-black font-black uppercase text-[10px]">Resend verification email</Button>
      )}
      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase text-zinc-500">Work you do</p>
        <div className="grid gap-2 md:grid-cols-2">
          {DOMAINS.map((item) => (
            <button key={item.id} type="button" onClick={() => setDomain(item.id)} className={`border p-3 text-left text-xs font-black uppercase ${domain === item.id ? "border-[#1B91D7] text-[#1B91D7]" : "border-zinc-800"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <AddressSearch value={serviceArea} onChange={setServiceArea} placeholder="Service area" className="w-full bg-zinc-950 border border-zinc-800 p-2" />
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" className="bg-zinc-950 border-zinc-800" />
        <Button onClick={save} className="bg-[#1B91D7] font-black uppercase text-[10px]">Save services</Button>
      </div>
      <div className="space-y-3 border border-zinc-800 p-4">
        <label className="flex gap-2 text-xs font-bold">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I consent to SER identity review.
        </label>
        <Button onClick={submitKyc} className="bg-white text-black font-black uppercase text-[10px]">Submit verification</Button>
      </div>
      <Link href="/dashboard/requests" className="text-[10px] font-black uppercase text-[#1B91D7]">Open job board</Link>
    </div>
  );
}
