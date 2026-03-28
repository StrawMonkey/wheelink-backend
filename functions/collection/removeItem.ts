import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function removeItem(supabaseClient: SupabaseClient, id: string) {
  const { error } = await supabaseClient
    .from("collectionItems")
    .delete()
    .eq("id", id);
  if (error) throw error;

  return json({});
}
