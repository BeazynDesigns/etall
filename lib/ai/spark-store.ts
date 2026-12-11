import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/server/db";
import type { SparkResult } from "./spark";

/** Saved Brand Spark results are immutable, so they cache forever by id. */
export async function getSpark(id: string): Promise<SparkResult | null> {
  "use cache";
  cacheLife("max");
  cacheTag(`spark:${id}`);
  if (!db || !/^[\w-]{6,16}$/.test(id)) return null;
  const { data } = await db.from("spark_results").select("id, input, result").eq("id", id).maybeSingle();
  if (!data) return null;
  return { id: data.id, input: data.input, directions: data.result.directions };
}
