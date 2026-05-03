import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
export const supabase = createClient(url, anon);

export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

export interface Link {
  id: string;
  user_id: string;
  slug: string;
  original_url: string;
  title: string;
  clicks: number;
  created_at: string;
}
