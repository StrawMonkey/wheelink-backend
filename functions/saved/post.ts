import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { writeAboutLocation } from "../_shared/ai.ts";

export async function post(
  supabaseClient: SupabaseClient,
  payload: {
    userId: string;
    placeId?: string;
    latitude?: number;
    longitude?: number;
    name?: string;
  }
) {
  const hasLocation = !!payload.latitude && !!payload.longitude;
  if (!payload.placeId && !hasLocation)
    return json("placeId or location missing", { status: 400 });
  if (!payload.userId) return json("userId missing", { status: 400 });

  //If pure coordinate save
  if (!payload.placeId) {
    //Find other coordinates on same location
    const { data, error } = await supabaseClient.rpc(
      "get_places_within_distance",
      {
        latitude: payload.latitude,
        longitude: payload.longitude,
        distance: 5,
      }
    );
    if (error) throw error;

    //Use first found place if there is one
    payload.placeId = data?.[0]?.id;
  }

  //Otherwise we create a new place on these coordinates
  if (!payload.placeId) {
    if (!payload.name) return json("name missing", { status: 400 });

    const summary = await writeAboutLocation(
      payload.name + ` (${payload.latitude}, ${payload.longitude})`,
      25,
      "informative"
    );

    if (typeof summary !== "string") throw summary;

    const { data, error } = await supabaseClient
      .from("places")
      .insert({
        id: crypto.randomUUID(),
        type: "",
        name: payload.name,
        price: 0,
        summary,
        // foreignUrl: payload.foreignUrl,
        created: new Date(),
        updated: new Date(),
        status: "approved",
        geography: `POINT(${payload.longitude} ${payload.latitude})`,
      })
      .select();
    if (error) throw error;

    //Use first found place if there is one
    payload.placeId = data?.[0]?.id;
  }

  const { data, error } = await supabaseClient
    .from("savedPlaces")
    .insert({
      id: crypto.randomUUID(),
      created: new Date(),
      userId: payload.userId,
      placeId: payload.placeId,
    })
    .select("*, places (*)")
    .single();
  if (error) throw error;

  return json(data);
}
