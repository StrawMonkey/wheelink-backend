import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const skip = parseInt(params.get("skip") || "0");
  const count = Math.min(parseInt(params.get("count") || "10"), 100);
  const search = params.get("search");
  const latitude = !params.get("latitude")
    ? undefined
    : parseFloat(params.get("latitude")!);
  const longitude = !params.get("longitude")
    ? undefined
    : parseFloat(params.get("longitude")!);

  const vehicleId = params.get("vehicleId");
  //You cant query this anonymously
  if (!vehicleId) return json("vehicleId missing", { status: 400 });

  const { data: vehicle } = await supabaseClient
    .from("vehicles")
    .select("*")
    .eq("id", vehicleId)
    .single();

  //If you are not visible you can not see others
  if (vehicle.visibility !== "visible") return json([]);

  let query = supabaseClient
    .from("vehicles")
    .select("*, medias:vehicleMedias(*)");

  if (search) query = query.ilike("name", `%${search}%`);

  const { data, error } = await query.range(skip, skip + count - 1);
  if (error) throw error;

  return json(
    data.map((x) => ({
      ...x,
      location: x.visibility === "private" ? undefined : x.location,
      geography: undefined,
    }))
  );
}
