import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function put(
  supabaseClient: SupabaseClient,
  id: string,
  model: {
    name: string;
    visibility: "visible" | "private" | "hidden";
    type: string; //car, caravan etc.
    pets: string[]; // Dog, cat etc.
    summary?: string;
    interests?: string[]; //Festivals, hike, mtb etc.
    travelersType: string; //Solo, couple etc.
  }
) {
  const { data, error } = await supabaseClient
    .from("vehicles")
    .update({
      created: new Date(),
      updated: new Date(),
      active: new Date(),
      name: model.name,
      visibility: model.visibility,
      type: model.type,
      pets: model.pets,
      summary: model.summary,
      interests: model.interests,
      travelersType: model.travelersType,
    })
    .eq("id", id)
    .select("*, medias:vehicleMedias(*)")
    .single();
  if (error) throw error;

  return json(data);
}
