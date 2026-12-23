"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Mail, MapPin } from "lucide-react";
import { api, authToken, saveSession } from "@/lib/api";

const DOMAINS = [
  { id: "cosmetics", label: "Personal Care & Wellness" },
  { id: "domestic", label: "Domestic & Laundry" },
  { id: "car", label: "Mobile Car Wash" },
  { id: "training", label: "Fitness & Training" },
];

export default function ProviderSignup() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailStatus, setEmailStatus] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    serviceArea: "",
    serviceType: "",
    bio: "",
    consent: false,
  });

  const patch = (next: Partial<typeof formData>) => setFormData((current) => ({ ...current, ...next }));

  async function createAccount() {
    if (authToken()) return;
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      throw new Error("Add your name, email and phone.");
    }
    if (formData.password.length < 8) throw new Error("Password must be at least 8 characters.");
    if (formData.password !== formData.confirmPassword) throw new Error("Passwords do not match.");
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        role: "PROVIDER",
        email: formData.email,
        password: formData.password,
        password_confirm: formData.confirmPassword,
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone: formData.phone,
        bio: formData.bio,
      }),
    });
    saveSession(data.access_token, data.user, data.refresh_token);
    setEmailStatus(data.email_status || "");
    setVerifyUrl(data.verify_url || "");
  }

  async function saveOnboarding() {
    await api("/api/service-providers/onboarding", {
      method: "PUT",
      body: JSON.stringify({
        domains: [formData.serviceType],
        service_area: formData.serviceArea,
        bio: formData.bio,
        phone: formData.phone,
      }),
    });
  }

  async function submitKyc() {
    if (!formData.consent) throw new Error("POPIA consent is required before verification.");
    const me = await api("/auth/me");
    if (!me.email_verified) {
      throw new Error("Verify your email from the link SER sent, then submit verification.");
    }
    await api("/kyc/start", {
      method: "POST",
      body: JSON.stringify({ consent: true }),
    });
  }

  async function nextStep() {
    setError("");
    setBusy(true);
    try {
      if (step === 1) {
        await createAccount();
        setStep(2);
        return;
      }
      if (step === 2) {
        setStep(3);
        return;
      }
      if (step === 3) {
        if (!formData.serviceType) throw new Error("Choose the work you do.");
        setStep(4);
        return;
      }
      if (step === 4) {
        await saveOnboarding();
        setStep(5);
        return;
      }
      if (step === 5) {
        try {
          await submitKyc();
        } catch (err) {
          const message = err instanceof Error ? err.message : "";
          if (!/verify your email/i.test(message)) throw err;
        }
        setStep(6);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not continue");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      const data = await api("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: formData.email }),
      });
      setEmailStatus(data.email_status || emailStatus);
      if (data.verify_url) setVerifyUrl(data.verify_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the email");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white py-12 px-4">
      <div className="max-w-xl mx-auto space-y-8">
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 font-black text-xs transition-all
                ${step === s ? `border-[#1B91D7] bg-[#1B91D7] shadow-[0_0_15px_rgba(27,145,215,0.4)]` :
                  step > s ? "border-green-500 bg-green-500" : "border-zinc-800 text-zinc-600"}`}>
                {step > s ? "✓" : s}
              </div>
              {s !== 6 && <div className={`h-[1px] w-4 ${step > s ? "bg-green-500" : "bg-zinc-800"}`} />}
            </div>
          ))}
        </div>

        <Card className="bg-zinc-900 border-zinc-800 rounded-2xl shadow-2xl">
          <CardContent className="p-8">
            {error && <p className="mb-4 text-xs font-bold text-red-400">{error}</p>}

            {step === 1 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl font-black italic uppercase tracking-tighter text-[#1B91D7]">Account Setup</h3>
                  <p className="text-zinc-500 text-[9px] font-black uppercase">Create your SER provider account</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Legal Name</Label>
                    <Input value={formData.firstName} onChange={(e) => patch({ firstName: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" placeholder="First Name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Surname</Label>
                    <Input value={formData.lastName} onChange={(e) => patch({ lastName: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" placeholder="Last Name" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Email Address</Label>
                    <Input type="email" value={formData.email} onChange={(e) => patch({ email: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" placeholder="name@example.com" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Mobile Number</Label>
                    <Input type="tel" value={formData.phone} onChange={(e) => patch({ phone: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" placeholder="+27" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Password</Label>
                    <Input type="password" value={formData.password} onChange={(e) => patch({ password: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-[9px] uppercase font-black">Confirm</Label>
                    <Input type="password" value={formData.confirmPassword} onChange={(e) => patch({ confirmPassword: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-400 text-[9px] uppercase font-black">Primary Service Area</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-zinc-600" size={16} />
                    <Input value={formData.serviceArea} onChange={(e) => patch({ serviceArea: e.target.value })} className="bg-zinc-950 border-zinc-800 h-11 pl-10" placeholder="e.g. Bryanston, Sandton" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-[#1B91D7]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Mail className="text-[#1B91D7]" size={32} />
                </div>
                <h3 className="text-xl font-black italic uppercase tracking-tighter">Verify Email</h3>
                <p className="text-zinc-500 text-[11px] font-bold px-6 leading-relaxed">
                  {emailStatus === "sent"
                    ? `SER sent a verification link to ${formData.email}. Open that email and tap Verify email. There is no PIN.`
                    : `Your account was created, but SER could not send the verification email to ${formData.email}.`}
                </p>
                {verifyUrl && (
                  <a href={verifyUrl} className="block text-[11px] font-bold text-[#1B91D7] underline break-all px-6">
                    Open the local verification link
                  </a>
                )}
                <button type="button" onClick={resend} className="text-[9px] font-black text-[#1B91D7] uppercase tracking-widest hover:underline">
                  Resend verification email
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-xl font-black italic uppercase tracking-tighter text-[#1B91D7]">Select Domain</h3>
                <div className="grid grid-cols-1 gap-3">
                  {DOMAINS.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => patch({ serviceType: type.id })}
                      className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between
                        ${formData.serviceType === type.id ? `border-[#1B91D7] bg-[#1B91D7]/5` : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"}`}
                    >
                      <span className={`font-black uppercase text-[10px] ${formData.serviceType === type.id ? "text-[#1B91D7]" : "text-zinc-400"}`}>{type.label}</span>
                      {formData.serviceType === type.id && <CheckCircle2 size={16} className="text-[#1B91D7]" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black italic uppercase tracking-tighter text-[#1B91D7]">Profile Identity</h3>
                  <p className="text-zinc-500 text-[9px] font-black uppercase">How customers will see you</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-400 text-[9px] uppercase font-black">Professional Bio</Label>
                  <Textarea
                    className="bg-zinc-950 border-zinc-800 min-h-[100px] text-xs font-bold"
                    placeholder="Tell clients about your experience and specialty..."
                    value={formData.bio}
                    onChange={(e) => patch({ bio: e.target.value })}
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <h3 className="text-xl font-black italic uppercase tracking-tighter">Identity review</h3>
                <p className="text-zinc-500 text-[11px] font-bold leading-relaxed">
                  SER reviews providers before they can accept jobs. This does not store ID photos on SER. Sandbox checks do not count as production verification.
                </p>
                <label className="flex items-start gap-3 text-xs font-bold text-zinc-300">
                  <input type="checkbox" checked={formData.consent} onChange={(e) => patch({ consent: e.target.checked })} className="mt-1" />
                  I consent to SER reviewing my identity for marketplace verification.
                </label>
              </div>
            )}

            {step === 6 && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-[#1B91D7]/20 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="text-[#1B91D7]" size={40} />
                </div>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">Onboarding submitted</h3>
                <p className="text-zinc-500 text-[11px] font-bold px-6 leading-relaxed">
                  Verify your email if you have not already. SER still has to approve verification before hair and other requests appear on your job board.
                </p>
                <Button className="w-full bg-[#1B91D7] text-white font-black h-12 rounded-xl uppercase italic tracking-widest" onClick={() => { window.location.href = "/dashboard"; }}>
                  Go to Dashboard
                </Button>
              </div>
            )}

            {step < 6 && (
              <div className="flex gap-4 mt-10 pt-6 border-t border-zinc-800/50">
                {step > 1 && (
                  <Button variant="ghost" onClick={() => setStep((prev) => prev - 1)} className="flex-1 text-zinc-500 hover:text-white font-black uppercase text-[10px] h-12">
                    Back
                  </Button>
                )}
                <Button
                  onClick={nextStep}
                  disabled={busy || (step === 3 && !formData.serviceType)}
                  className="flex-1 bg-[#1B91D7] hover:bg-[#1B91D7]/90 text-white font-black h-12 rounded-xl uppercase italic tracking-widest"
                >
                  {busy ? "Saving..." : step === 2 ? "I have the email" : step === 5 ? "Submit for review" : "Continue"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
