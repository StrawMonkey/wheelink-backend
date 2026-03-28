import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getItem(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("collectionItems")
    .select("*, place:places(*, medias:placeMedias(*))")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  return json(data);
}
