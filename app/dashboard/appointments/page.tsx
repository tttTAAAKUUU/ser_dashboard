"use client";
import React, { useEffect, useMemo, useState } from "react";
import AppointmentCard from "@/components/AppointmentCard";
import { api } from "@/lib/api";

const NEXT: Record<string, string> = {
  ACCEPTED_BY_PROVIDER: "ON_MY_WAY",
  CUSTOMER_SELECTED: "ON_MY_WAY",
  ON_MY_WAY: "AT_LOCATION",
  AT_LOCATION: "IN_PROGRESS",
};

export default function ProviderAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const data = await api("/api/service-providers/appointments");
    setAppointments(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    load()
      .catch((err) => {
        setError(err.message);
        return new Promise((resolve) => window.setTimeout(resolve, 1500)).then(() =>
          load().then(() => setError(""))
        );
      })
      .catch((retryErr) => setError(retryErr.message))
      .finally(() => setLoading(false));
  }, []);

  const handleProgress = async (appt: any) => {
    const nextStatus = NEXT[appt.status];
    if (!nextStatus) return;
    await api(`/bookings/${appt.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ new_status: nextStatus }),
    });
    await load();
  };

  const { upcoming, past } = useMemo(() => ({
    upcoming: appointments.filter((a) => !["COMPLETED", "CANCELLED"].includes(a.status)),
    past: appointments.filter((a) => ["COMPLETED", "CANCELLED"].includes(a.status)),
  }), [appointments]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 min-h-screen">
      <header>
        <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Daily Schedule</h1>
        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">Active and previous jobs</p>
      </header>
      {error && <p className="text-sm font-bold text-red-400">{error}</p>}
      {loading && <p className="text-xs font-bold uppercase text-zinc-500">Loading appointments…</p>}
      {!loading && upcoming.length === 0 && <p className="text-xs font-bold uppercase text-zinc-500">No active jobs. Accept a request from the job board.</p>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((appt) => (
          <AppointmentCard
            key={appt.id}
            appointment={appt}
            onProgress={() => handleProgress(appt)}
          />
        ))}
      </div>
      {past.length > 0 && (
        <section className="pt-8 border-t border-zinc-800">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-4">Shift History</h2>
          <div className="grid gap-4 md:grid-cols-3 opacity-60 grayscale">
            {past.map((appt) => <AppointmentCard key={appt.id} appointment={appt} readOnly />)}
          </div>
        </section>
      )}
    </div>
  );
}
