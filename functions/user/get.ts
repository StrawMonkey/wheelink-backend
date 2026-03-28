import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("users")
    .select("*, medias:userMedias(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  if (!data) return json(null, { status: 404 });

  data.geography = undefined;

  return json(data);
}
