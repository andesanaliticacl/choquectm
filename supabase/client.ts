import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/config/data";

let client: SupabaseClient | undefined;
/** Una sola instancia: dos clientes pelearían por la misma sesión. */
export const getSupabase = () => (client ??= createClient(SUPABASE_URL, SUPABASE_KEY));
