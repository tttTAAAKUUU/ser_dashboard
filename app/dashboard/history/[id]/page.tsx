"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function HistoryDetailPage() {
  const params = useParams();
  const [row, setRow] = useState<any>(null);

  useEffect(() => {
    api("/api/service-providers/history").then((data) => {
      const match = (Array.isArray(data) ? data : []).find((item: any) => String(item.id) === String(params.id));
      setRow(match || null);
    });
  }, [params.id]);

  if (!row) {
    return <p className="p-6 text-sm font-bold text-zinc-400">Job not found in your history.</p>;
  }

  return (
    <div className="p-6 text-white space-y-2">
      <h1 className="text-3xl font-black uppercase">{typeof row.serviceName === "string" ? row.serviceName : "Job"}</h1>
      <p className="text-sm font-bold">{row.clientName}</p>
      <p className="text-sm">R{row.price}</p>
      <p className="text-xs text-zinc-500">{row.date}</p>
    </div>
  );
}
