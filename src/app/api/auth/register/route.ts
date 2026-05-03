import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createToken, hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, email, password } = await req.json();

    // Validation
    if (!username || !email || !password) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }
    if (username.length < 3) {
      return NextResponse.json({ error: "Username must be at least 3 characters" }, { status: 400 });
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return NextResponse.json({ error: "Username can only contain letters, numbers, _ and -" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Check duplicates
    const { data: existing } = await supabase
      .from("users")
      .select("id, username, email")
      .or(`username.ilike.${username},email.ilike.${email}`)
      .limit(1);

    if (existing && existing.length > 0) {
      const e = existing[0];
      if (e.username.toLowerCase() === username.toLowerCase()) {
        return NextResponse.json({ error: "Username already taken" }, { status: 409 });
      }
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    // Create user
    const password_hash = await hashPassword(password);
    const { data: user, error } = await supabase
      .from("users")
      .insert({ username, email: email.toLowerCase(), password_hash })
      .select("id, username, email")
      .single();

    if (error || !user) {
      return NextResponse.json({ error: error?.message || "Failed to create user" }, { status: 500 });
    }

    // Auto-login: set session
    const token = await createToken({ userId: user.id, username: user.username, email: user.email });
    await setSessionCookie(token);

    return NextResponse.json({ user });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
