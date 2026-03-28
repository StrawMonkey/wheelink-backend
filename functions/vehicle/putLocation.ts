import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function putLocation(
  supabaseClient: SupabaseClient,
  id: string,
  latitude: number,
  longitude: number
) {
  const { data, error } = await supabaseClient
    .from("vehicles")
    .update({
      geography: `POINT(${longitude} ${latitude})`,
      active: new Date(),
    })
    .eq("id", id)
    .select();
  if (error) throw error;

  return json(data[0]);
}
