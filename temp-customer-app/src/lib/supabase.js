import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("Supabase URL loaded:", Boolean(url));
console.log("Supabase key loaded:", Boolean(key));

export const supabase =
  url && key ? createClient(url, key) : null;