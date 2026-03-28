import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function remove(supabaseClient: SupabaseClient, id: string) {
  const { error } = await supabaseClient
    .from("savedPlaces")
    .delete()
    .eq("id", id);
  if (error) throw error;

  return json({});
}
