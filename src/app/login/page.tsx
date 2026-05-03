"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Loader2, User, KeyRound } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      toast.success(`Welcome back, ${data.user.username}!`);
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
          <h1 className="font-display text-3xl font-extrabold mb-2">Welcome back</h1>
          <p className="text-muted-2 text-sm">Log in to manage your short links</p>
        </div>

        <form onSubmit={submit} className="bg-surface border border-border rounded-2xl p-6 md:p-8 space-y-4 shadow-2xl">
          <div>
            <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase mb-1.5">Username or Email</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                placeholder="kanhaiya772 or you@example.com"
                className="w-full bg-surface2 border border-border2 rounded-lg pl-10 pr-3.5 py-3 text-sm outline-none focus:border-accent transition"
                required
                autoFocus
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
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-accent text-white rounded-lg font-bold text-sm hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Logging in..." : "Log In →"}
          </button>

          <p className="text-center text-xs text-muted-2 pt-2">
            Don't have an account?{" "}
            <a href="/register" className="text-accent hover:underline font-bold">Sign up free</a>
          </p>
        </form>
      </div>
    </div>
  );
}
