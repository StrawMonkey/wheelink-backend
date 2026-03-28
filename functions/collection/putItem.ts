import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function putItem(
  supabaseClient: SupabaseClient,
  id: string,
  payload: {
    name?: string;
    summary?: string;
    placeId: string;
    collectionId: string;
  }
) {
  if (!payload.placeId) return json("placeId missing", { status: 400 });
  if (!payload.collectionId)
    return json("collectionId missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("collectionItems")
    .update({
      updated: new Date(),
      name: payload.name,
      summary: payload.summary,
      placeId: payload.placeId,
      collectionId: payload.collectionId,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;

  await supabaseClient
    .from("collections")
    .update({
      updated: new Date(),
    })
    .eq("id", payload.placeId)
    .single();

  return json(data);
}
