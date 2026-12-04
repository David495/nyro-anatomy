import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#101B2D] px-6 text-center text-white">
      <div>
        <p className="text-sm font-bold tracking-[0.2em] text-[#55D6D0]">NYRO ANATOMY</p>
        <h1 className="mt-5 text-7xl font-black tracking-tighter">404</h1>
        <p className="mt-4 text-slate-300">This page is not part of the map yet.</p>
        <Link href="/" className="button-primary mt-8">Back to home</Link>
      </div>
    </main>
  );
}
