"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Loader2, AtSign, User, KeyRound } from "lucide-react";
import { toast } from "sonner";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      toast.success(`Welcome, ${data.user.username}!`);
      router.push("/dashboard");
    } catch (e: any) {
      toast.error(e.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <a href="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Link2 className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <span className="font-display font-extrabold text-xl">Snip<span className="gradient-text">URL</span></span>
          </a>
          <h1 className="font-display text-3xl font-extrabold mb-2">Create your account</h1>
          <p className="text-muted-2 text-sm">Free forever · No credit card · Takes 30 seconds</p>
        </div>

        <form onSubmit={submit} className="bg-surface border border-border rounded-2xl p-6 md:p-8 space-y-4 shadow-2xl">
          <div>
            <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase mb-1.5">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="kanhaiya772"
                className="w-full bg-surface2 border border-border2 rounded-lg pl-10 pr-3.5 py-3 text-sm outline-none focus:border-accent transition"
                minLength={3}
                pattern="[a-zA-Z0-9_-]+"
                required
                autoFocus
              />
            </div>
            <p className="text-[0.65rem] text-muted mt-1.5 font-mono">3+ chars · letters, numbers, _ -</p>
          </div>

          <div>
            <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase mb-1.5">Email</label>
            <div className="relative">
              <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full bg-surface2 border border-border2 rounded-lg pl-10 pr-3.5 py-3 text-sm outline-none focus:border-accent transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase mb-1.5">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-surface2 border border-border2 rounded-lg pl-10 pr-3.5 py-3 text-sm outline-none focus:border-accent transition"
                minLength={6}
                required
              />
            </div>
            <p className="text-[0.65rem] text-muted mt-1.5 font-mono">Min 6 characters</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-accent text-white rounded-lg font-bold text-sm hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Creating your account..." : "Create Account →"}
          </button>

          <p className="text-center text-xs text-muted-2 pt-2">
            Already have an account?{" "}
            <a href="/login" className="text-accent hover:underline font-bold">Log in</a>
          </p>
        </form>
      </div>
    </div>
  );
}
