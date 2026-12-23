"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProductRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/products");
  }, [router]);
  return <p className="p-6 text-sm font-bold text-zinc-400">Opening your menu…</p>;
}
