import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getAssociated(
  supabaseClient: SupabaseClient,
  userId: string
) {
  //Get vehicleIds connected to this userId
  const { data: authUsers, error } = await supabaseClient
    .from("userVehicles")
    .select("vehicleId")
    .eq("userId", userId);
  if (error) throw error;

  return json(authUsers.map((x) => x.vehicleId));
}
