import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("vehicles")
    .select("*, medias:vehicleMedias(*)")
    .eq("id", id);
  if (error) throw error;

  return json(data[0]);
}
