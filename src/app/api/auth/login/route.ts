import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createToken, verifyPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { identifier, password } = await req.json();
    if (!identifier || !password) {
      return NextResponse.json({ error: "Username/email and password required" }, { status: 400 });
    }

    // Find user by username OR email
    const { data: user } = await supabase
      .from("users")
      .select("id, username, email, password_hash")
      .or(`username.ilike.${identifier},email.ilike.${identifier}`)
      .limit(1)
      .maybeSingle();

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = await createToken({ userId: user.id, username: user.username, email: user.email });
    await setSessionCookie(token);

    return NextResponse.json({
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
