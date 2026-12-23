import Link from "next/link";

const points = [
  { title: "Jobs that match your menu", copy: "You only see requests for work you already said you do. No random bid pile." },
  { title: "The price is already set", copy: "The client saw it. You accept it. You get paid for the skill, not for haggling." },
  { title: "Less admin, more jobs", copy: "One board, your appointments, your earnings. We keep the paperwork from eating the day." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 font-poppins text-white">
      <header className="flex items-center justify-between border-b-4 border-zinc-800 px-6 py-5">
        <p className="text-xl font-black uppercase tracking-tighter text-[#1B91D7]">SER fleet</p>
        <div className="flex gap-2">
          <Link href="/auth/login" className="flex h-10 items-center border-2 border-zinc-700 px-4 text-[10px] font-black uppercase">Sign in</Link>
          <Link href="/auth/register" className="flex h-10 items-center bg-[#1B91D7] px-4 text-[10px] font-black uppercase">Join the fleet</Link>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500">For people who do the work</p>
        <h1 className="mt-3 max-w-3xl text-5xl font-black uppercase italic leading-[0.95] tracking-tighter text-[#1B91D7] md:text-6xl">
          Get paid for the skill. We make the rest easy.
        </h1>
        <p className="mt-6 max-w-xl text-sm font-bold uppercase tracking-wide text-zinc-400">
          A trustworthy board for cleaners, detailers, and beauty pros. Accept a request at the menu price and move. No bidding circus.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/auth/register" className="bg-[#1B91D7] px-6 py-4 text-xs font-black uppercase">Create your provider account</Link>
          <Link href="/auth/login" className="border-2 border-zinc-700 px-6 py-4 text-xs font-black uppercase">I already work here</Link>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {points.map((point) => (
            <article key={point.title} className="border-2 border-zinc-800 bg-black p-5">
              <h2 className="text-sm font-black uppercase text-white">{point.title}</h2>
              <p className="mt-2 text-xs font-bold text-zinc-400">{point.copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
