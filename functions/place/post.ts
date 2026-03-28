import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { PlaceService, PlaceType } from "../_shared/types.ts";

export async function post(
  supabaseClient: SupabaseClient,
  payload: {
    type: PlaceType;
    name: string;
    summary: string;
    foreignUrl: string;
    latitude?: number;
    longitude?: number;
    capacity?: number;
    price?: number;
    currency?: string;
    services: PlaceService[];
    activities: string[];
    openMonths: number[];
    openHours?: {
      mo?: string;
      tu?: string;
      we?: string;
      th?: string;
      fr?: string;
      sa?: string;
      su?: string;
    };
  }
) {
  const hasLocation = !!payload.latitude && !!payload.longitude;

  if (!payload.type) return json("type missing", { status: 400 });
  if (!hasLocation) return json("location missing", { status: 400 });
  // if (!payload.name) return json("name missing", { status: 400 });
  if (!payload.summary) return json("summary missing", { status: 400 });
  // if (!payload.foreignUrl) return json("foreignUrl missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("places")
    .insert({
      id: crypto.randomUUID(),
      created: new Date(),
      type: payload.type,
      name: payload.name,
      summary: payload.summary,
      foreignUrl: payload.foreignUrl,
      capacity: payload.capacity,
      price: payload.price ?? 0,
      currency: payload.currency,
      services: payload.services,
      activities: payload.activities,
      openMonths: payload.openMonths,
      openHours: payload.openHours,
      updated: new Date(),
      status: "approved",
      geography: `POINT(${payload.longitude} ${payload.latitude})`,
    })
    .select();
  if (error) throw error;

  return json(data[0]);
}
