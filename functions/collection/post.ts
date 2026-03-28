import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function post(
  supabaseClient: SupabaseClient,
  payload: {
    name?: string;
    summary?: string;
    visibility: "visible" | "hidden";
    userId: string;
  }
) {
  if (!payload.name) return json("name missing", { status: 400 });
  if (!payload.userId) return json("userId missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("collections")
    .insert({
      id: crypto.randomUUID(),
      created: new Date(),
      updated: new Date(),
      name: payload.name,
      summary: payload.summary,
      visibility: payload.visibility,
      userId: payload.userId,
    })
    .select("*")
    .single();
  if (error) throw error;

  return json(data);
}
