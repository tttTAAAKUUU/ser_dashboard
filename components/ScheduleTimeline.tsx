"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Calendar as CalendarIcon } from "lucide-react";

export default function ScheduleTimeline({ appointments = [] }: { appointments?: any[] }) {
  return (
    <Card className="bg-zinc-900 border-zinc-800 text-white shadow-2xl">
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase italic tracking-widest text-[#1B91D7]">Daily Schedule</h3>
          <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-black uppercase bg-zinc-950 px-3 py-1 rounded-full border border-zinc-800">
            <CalendarIcon size={12} className="text-[#1B91D7]" /> Live jobs
          </div>
        </div>

        {appointments.length === 0 ? (
          <p className="text-xs font-bold uppercase text-zinc-500">No accepted jobs yet.</p>
        ) : (
          <div className="relative border-l-2 border-zinc-800 ml-4 space-y-6 pb-4">
            {appointments.map((job) => (
              <div key={job.id} className="relative pl-8">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-4 border-zinc-950 bg-blue-500" />
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
                  <p className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-1.5">
                    <Clock size={12} className="text-[#1B91D7]" /> {job.dateISO ? new Date(job.dateISO).toLocaleString() : "Time TBC"}
                  </p>
                  <h4 className="text-sm font-bold tracking-tight">{typeof job.serviceName === "string" ? job.serviceName : "Service request"}</h4>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-tighter">{job.clientName} · {job.location}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
