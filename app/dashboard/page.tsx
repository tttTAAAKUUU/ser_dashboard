"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, CheckCircle, CalendarClock, Star } from "lucide-react";
import ScheduleTimeline from "@/components/ScheduleTimeline";
import NoticeBoard from "@/components/NoticeBoard";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [earnings, setEarnings] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [onboarding, setOnboarding] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      api("/api/service-providers/profile"),
      api("/api/service-providers/earnings"),
      api("/api/service-providers/history"),
      api("/api/service-providers/appointments"),
      api("/api/service-providers/onboarding"),
    ])
      .then(([profileData, earningsData, historyData, appointmentData, onboardingData]) => {
        setProfile(profileData);
        setEarnings(earningsData);
        setHistory(Array.isArray(historyData) ? historyData : []);
        setAppointments(Array.isArray(appointmentData) ? appointmentData : []);
        setOnboarding(onboardingData);
      })
      .catch(() => undefined);
  }, []);

  const userName = profile?.data?.profile?.first_name || "there";
  const nextJob = appointments[0];

  const stats = [
    { label: "Total Earnings", value: `R${Number(earnings?.total_earnings || 0).toFixed(0)}`, sub: "Settled payouts", icon: DollarSign, color: "from-cobalt to-pacific-blue", href: "/dashboard/earnings" },
    { label: "Requests Completed", value: String(history.length), sub: "From the job history", icon: CheckCircle, color: "from-sapphire to-dark-turquoise", href: "/dashboard/history" },
    { label: "Upcoming Requests", value: String(appointments.length), sub: nextJob?.dateISO ? `Next: ${new Date(nextJob.dateISO).toLocaleDateString()}` : "No upcoming jobs", icon: CalendarClock, color: "from-pacific-blue to-dark-turquoise", href: "/dashboard/appointments" },
    { label: "Customer Rating", value: `${Number(profile?.data?.profile?.rating || 0).toFixed(1)} ★`, sub: `${profile?.data?.profile?.total_jobs || 0} reviews`, icon: Star, color: "from-medium-purple to-sapphire", href: "/dashboard/profile" },
  ];

  return (
    <div className="space-y-8 font-poppins p-6 bg-zinc-950 min-h-screen">
      <div className="space-y-1">
        <h2 className="text-2xl font-black italic uppercase tracking-tighter text-[#1B91D7]">
          Hi, {userName}
        </h2>
        <p className="text-xs font-black uppercase text-zinc-500">Welcome back to your workspace</p>
        {onboarding && !onboarding.ready_for_jobs && (
          <Link href="/dashboard/onboarding" className="inline-block text-[10px] font-black uppercase text-amber-400">
            Finish email verification and services before jobs appear
          </Link>
        )}
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className={cn("bg-gradient-to-tr border-none transition-transform hover:scale-[1.02] cursor-pointer", stat.color)}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black uppercase text-white/80 tracking-widest">{stat.label}</CardTitle>
                <stat.icon className="h-4 w-4 text-white" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white italic tracking-tighter">{stat.value}</div>
                <p className="text-[9px] font-bold text-white/60 uppercase">{stat.sub}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ScheduleTimeline appointments={appointments} />
        </div>
        <NoticeBoard onboarding={onboarding} />
      </div>
    </div>
  );
}
