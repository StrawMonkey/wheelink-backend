import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("collections")
    .select("*, items:collectionItems(*), user:users(*, medias:userMedias(*))")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  return json(data);
}
