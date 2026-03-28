import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { PlaceType, PlaceService } from "../_shared/types.ts";

export async function put(
  supabaseClient: SupabaseClient,
  id: string,
  payload: {
    type: PlaceType;
    name: string;
    summary: string;
    foreignUrl: string;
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
    // latitude?: number;
    // longitude?: number;
  }
) {
  // if (!payload.type) return json("type missing", { status: 400 });
  // if (!payload.name) return json("name missing", { status: 400 });
  if (!payload.summary) return json("summary missing", { status: 400 });
  // if (!payload.foreignUrl) return json("foreignUrl missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("places")
    .update({
      type: payload.type,
      name: payload.name,
      summary: payload.summary,
      foreignUrl: payload.foreignUrl,
      capacity: payload.capacity,
      price: payload.price,
      currency: payload.currency,
      services: payload.services,
      activities: payload.activities,
      openMonths: payload.openMonths,
      openHours: payload.openHours,
      updated: new Date(),
    })
    .eq("id", id)
    .select();
  if (error) throw error;

  return json({ ...data[0], foreignId: undefined, summary2: undefined });
}
