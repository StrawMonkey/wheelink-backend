import { json } from "../_shared/response.ts";
import { SupabaseClient } from "@supabase/supabase-js";

export async function getReview(supabaseClient: SupabaseClient, id: string) {
  const query = supabaseClient
    .from("placeReviews")
    .select("*, user:users(*, medias:userMedias(*))")
    .eq("id", id)
    .maybeSingle();

  const { data, error } = await query;
  if (error) throw error;

  return json(data);
}
