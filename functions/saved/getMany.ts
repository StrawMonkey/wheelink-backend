import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const userId = params.get("userId");
  const placeId = params.get("placeId");

  let query = supabaseClient.from("savedPlaces").select("*, places (*)");

  if (userId) query = query.eq("userId", userId);
  if (placeId) query = query.eq("placeId", placeId);

  const { data, error } = await query;

  if (error) throw error;

  return json(data.map((x) => ({ ...x, place: x.places, places: undefined })));
}
