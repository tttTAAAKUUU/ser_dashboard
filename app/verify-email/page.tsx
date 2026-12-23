"use client";

import { api, saveSession } from "@/lib/api";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function VerifyEmail() {
  const params = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState(token ? "Verifying…" : "Missing verification token.");

  useEffect(() => {
    if (!token) return;
    api("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((data) => {
        if (data.access_token && data.user) {
          saveSession(data.access_token, data.user, data.refresh_token);
        }
        window.location.href = "/dashboard/onboarding";
      })
      .catch((error) => setMessage(error.message));
  }, [token]);

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <h1 className="text-3xl font-black uppercase">{message}</h1>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950 p-8 text-white"><h1 className="text-3xl font-black uppercase">Verifying…</h1></main>}>
      <VerifyEmail />
    </Suspense>
  );
}
