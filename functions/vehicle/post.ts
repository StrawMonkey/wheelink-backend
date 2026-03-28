import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function post(
  supabaseClient: SupabaseClient,
  model: {
    type: string; //car, caravan etc.
    latitude: number;
    longitude: number;
    userId: string;
  }
) {
  if (!model.userId) return json("userId missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("vehicles")
    .insert({
      id: crypto.randomUUID(),
      type: model.type,
      visibility: "private",
      created: new Date(),
      updated: new Date(),
      active: new Date(),
      geography:
        !!model.latitude && model.longitude
          ? `POINT(${model.longitude} ${model.latitude})`
          : null,
    })
    .select("*, medias:vehicleMedias(*)")
    .single();
  if (error) throw error;

  const vehicleId = data.id;

  const { error: userError } = await supabaseClient
    .from("userVehicles")
    .insert({
      userId: model.userId,
      vehicleId,
      role: "admin",
    });
  if (userError) throw userError;

  return json(data);
}
