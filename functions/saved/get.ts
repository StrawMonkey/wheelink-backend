import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("savedPlaces")
    .select("*, places (*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  return json({ ...data, place: data.places, places: undefined });
}
