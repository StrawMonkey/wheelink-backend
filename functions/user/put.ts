import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function put(
  supabaseClient: SupabaseClient,
  id: string,
  model: {
    name?: string;
    summary?: string;
    locationVisibility: "visible" | "private";
    visibility: "visible" | "private"; // Profile visibility
    birthday: Date;
    interests?: string[]; //Festivals, hike, mtb etc.
  }
) {
  const { data, error } = await supabaseClient
    .from("users")
    .update({
      name: model.name,
      summary: model.summary,
      birthday: model.birthday,
      locationVisibility: model.locationVisibility,
      visibility: model.visibility,
      interests: model.interests,
      updated: new Date(),
    })
    .eq("id", id)
    .select();
  if (error) throw error;

  return json(data[0]);
}
