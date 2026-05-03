"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Zap, BarChart3, Lock, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen gradient-bg">
      {/* NAV */}
      <nav className="px-4 md:px-6 h-14 flex items-center justify-between sticky top-0 z-30 backdrop-blur-xl bg-bg/70 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-white" strokeWidth={3} />
          </div>
          <span className="font-display font-extrabold text-lg">Snip<span className="gradient-text">URL</span></span>
        </div>
        <div className="flex gap-2 items-center">
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-muted" />
          ) : user ? (
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-1.5 bg-accent text-white rounded-lg text-xs font-bold hover:opacity-90"
            >
              Dashboard →
            </button>
          ) : (
            <>
              <button onClick={() => router.push("/login")} className="px-3 py-1.5 text-xs font-bold text-muted-2 hover:text-text">
                Log in
              </button>
              <button
                onClick={() => router.push("/register")}
                className="px-4 py-1.5 bg-accent text-white rounded-lg text-xs font-bold hover:opacity-90"
              >
                Sign up free
              </button>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-16 md:py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/30 rounded-full text-xs font-bold text-accent mb-6">
          <Sparkles className="w-3 h-3" /> 100% FREE · NO CREDIT CARD
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight mb-5">
          Short links.<br />
          <span className="gradient-text">Big stats.</span>
        </h1>
        <p className="text-muted-2 text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed">
          Turn long URLs into short, memorable links. Track clicks, customize slugs, manage all your links from one beautiful dashboard.
        </p>

        <button
          onClick={() => router.push(user ? "/dashboard" : "/register")}
          className="px-8 py-4 bg-accent text-white rounded-xl font-extrabold text-base hover:bg-accent/90 inline-flex items-center gap-2 shadow-2xl shadow-accent/30 hover:scale-105 transition"
        >
          {user ? "Go to Dashboard" : "Start Shortening Free"}
          <ArrowRight className="w-5 h-5" />
        </button>
        {!user && <p className="text-xs text-muted mt-3 font-mono">Takes 30 seconds · No spam · Free forever</p>}
      </div>

      {/* PREVIEW DEMO */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 mb-16">
        <div className="bg-surface border border-border rounded-2xl p-5 md:p-7 shadow-2xl">
          <div className="flex items-center gap-1.5 mb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
            <div className="ml-3 text-[0.65rem] text-muted-2 font-mono">snipurl.app/dashboard</div>
          </div>
          <div className="space-y-3">
            {[
              { url: "https://github.com/kanhaiya772/documind", slug: "docu-ai", clicks: 247 },
              { url: "https://kanhaiya.vercel.app", slug: "me", clicks: 1024 },
              { url: "https://linkedin.com/in/kanhaiya772", slug: "li", clicks: 583 },
            ].map((l) => (
              <div key={l.slug} className="bg-surface2 border border-border rounded-xl p-4 flex items-center gap-3 hover:border-accent/30 transition">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Link2 className="w-4 h-4 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm text-accent font-semibold">snipurl.app/{l.slug}</div>
                  <div className="text-xs text-muted-2 truncate mt-0.5">{l.url}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-mono font-bold text-sm">{l.clicks.toLocaleString()}</div>
                  <div className="text-[0.65rem] text-muted-2 uppercase tracking-wider">clicks</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 md:py-20">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: Zap, title: "Lightning Fast", desc: "Generate short URLs in milliseconds. No waiting, no friction." },
            { icon: BarChart3, title: "Click Tracking", desc: "Know exactly how many people clicked. Analytics built-in." },
            { icon: Lock, title: "Your Account", desc: "Log in to manage all your links in one private dashboard." },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-surface border border-border rounded-2xl p-6 hover:border-accent/30 transition">
                <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-bold text-lg mb-1.5">{f.title}</h3>
                <p className="text-muted-2 text-sm leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="border-t border-border py-6 text-center text-xs text-muted font-mono">
        Built by{" "}
        <a href="https://linkedin.com/in/kanhaiya772" className="text-accent hover:underline">Kanhaiya Chaudhary</a>
        {" "}· GenAI Developer @ PwC
      </footer>
    </div>
  );
}
