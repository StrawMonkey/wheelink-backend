import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getItems(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const collectionId = params.get("collectionId");
  const placeId = params.get("placeId");

  if (!collectionId && !placeId)
    return json("collectionId or placeId missing", { status: 400 });

  let query = supabaseClient
    .from("collectionItems")
    .select("*, place:places(*, medias:placeMedias(*))");

  if (collectionId) query = query.eq("collectionId", collectionId);
  if (placeId) query = query.eq("placeId", placeId);

  const { data, error } = await query;

  if (error) throw error;

  return json(data);
}
