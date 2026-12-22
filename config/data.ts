/** Con estas dos variables la app guarda en Supabase. Sin ellas, los datos viven en memoria y se borran al recargar. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const HAS_DATABASE = !!SUPABASE_URL && !!SUPABASE_KEY;
