import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function put(
  supabaseClient: SupabaseClient,
  id: string,
  payload: {
    name?: string;
    summary?: string;
    visibility: "visible" | "hidden";
  }
) {
  if (!payload.name) return json("name missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("collections")
    .update({
      updated: new Date(),
      name: payload.name,
      summary: payload.summary,
      visibility: payload.visibility,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;

  return json(data);
}
