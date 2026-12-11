import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/** Supabase (service role, server only). Tables: see supabase/schema.sql. */
export const db =
  env.supabaseUrl && env.supabaseKey
    ? createClient(env.supabaseUrl, env.supabaseKey, { auth: { persistSession: false } })
    : null;
