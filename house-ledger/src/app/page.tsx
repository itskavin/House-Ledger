import Link from "next/link";
import { HardHat, Users, BarChart3, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardHat className="w-5 h-5 text-amber-500" />
            <span className="font-semibold text-slate-900">House Ledger</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 transition">Sign In</Link>
            <Link href="/signup" className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition">Get Started</Link>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-3 py-1 rounded-full mb-6">
          <HardHat className="w-3 h-3" />
          House Construction Tracker
        </div>
        <h1 className="text-5xl font-bold text-slate-900 max-w-2xl leading-tight mb-4">
          Track every expense,<br />
          <span className="text-amber-500">together.</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-xl mb-10">
          Create a group with your co-contributors, log expenses, and see exactly who is paying what — in real time.
        </p>
        <div className="flex gap-3">
          <Link href="/signup" className="bg-slate-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-slate-700 transition">Create a Group</Link>
          <Link href="/login" className="border border-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium hover:bg-slate-50 transition">Sign In</Link>
        </div>
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full text-left">
          {[
            { icon: <Users className="w-5 h-5 text-blue-500" />, title: "Invite-Only Groups", desc: "Share a unique invite code. Only people you invite can see and add expenses." },
            { icon: <BarChart3 className="w-5 h-5 text-green-500" />, title: "Smart Filtering", desc: "Filter by person, date range, category, amount, or search notes." },
            { icon: <Shield className="w-5 h-5 text-purple-500" />, title: "Settlements", desc: "Auto-calculate who owes whom so you can settle up quickly." },
          ].map((f) => (
            <div key={f.title} className="bg-slate-50 border border-slate-100 rounded-xl p-5">
              <div className="mb-3">{f.icon}</div>
              <h3 className="font-semibold text-slate-800 mb-1">{f.title}</h3>
              <p className="text-slate-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
