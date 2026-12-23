"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Info, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NoticeBoard({ onboarding }: { onboarding?: any }) {
  const ready = Boolean(onboarding?.ready_for_jobs);

  return (
    <div className="space-y-4">
      {!ready && (
        <Card className="border-4 border-red-600 bg-red-50 rounded-none shadow-[6px_6px_0px_0px_rgba(220,38,38,1)]">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-red-600 h-8 w-8" />
              <div>
                <h4 className="font-black uppercase text-xs text-red-600">Onboarding required</h4>
                <p className="text-[10px] font-bold text-slate-700">Verify email, save your services, and wait for SER approval before jobs appear.</p>
              </div>
            </div>
            <Link href="/dashboard/onboarding">
              <Button className="bg-red-600 text-white font-black text-[10px] uppercase h-10 px-4 rounded-none border-2 border-black">
                Continue
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Card className="bg-black text-white rounded-none border-4 border-black">
        <CardHeader className="flex flex-row items-center space-x-2 border-b border-white/20 pb-4">
          <Info className="h-5 w-5 text-yellow-400" />
          <CardTitle className="text-xs font-black uppercase tracking-widest">Notice Board</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 py-4">
          <div className="border-l-2 border-yellow-400 pl-3">
            <h4 className="text-white font-black uppercase text-[10px]">{ready ? "You can accept jobs" : "Verification in progress"}</h4>
            <p className="text-slate-400 text-[10px]">
              {ready
                ? "Open requests that match your services appear on the job board at the menu price."
                : "SER reviews verification after you submit it. Sandbox checks do not count as production approval."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
