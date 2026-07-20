import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Faltan VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copia .env.local.example a .env.local y rellena los valores de tu proyecto de Supabase (Project Settings > Data API).",
  );
}

export const supabase = createClient(url, anonKey);
