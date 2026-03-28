import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { getParkPlaces } from "./getParkPlaces.ts";
import { getCampendiumPlaces } from "./getCampendiumPlaces.ts";
import { randomDate } from "../_shared/ai.ts";
import { getOutdoorActivityPlaces } from "./getOpenstreemap.ts";
import { Place } from "../_shared/types.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const types = params.getAll("types");
  const featured = params.get("featured") === "true";
  const site = params.get("site") === "true";
  const services = params.getAll("services");
  const activities = params.getAll("activities");
  const search = params.get("search");
  const country = params.get("country");
  const latitude = !params.get("latitude")
    ? undefined
    : parseFloat(params.get("latitude")!);
  const longitude = !params.get("longitude")
    ? undefined
    : parseFloat(params.get("longitude")!);
  const skip = parseInt(params.get("skip") || "0");
  let count = parseInt(params.get("count") || "10");

  //Site can do whatever
  if (!site) count = Math.min(count, 100);

  if (!latitude || !longitude || featured) {
    let query = supabaseClient
      .from("places")
      .select(
        featured
          ? "*, medias:placeMedias!inner(*)"
          : site
          ? "*, medias:placeMedias(*)"
          : "*"
      );

    query = query.eq("status", "approved");

    if (types.length)
      query = query.or(types.map((x) => `type.eq.${x}`).join(","));
    if (search)
      query = query.or(
        `type.ilike.%${search}%,name.ilike.%${search}%,summary.ilike.%${search}%`
      );
    if (country) query = query.eq("address->country", `"${country}"`);

    if (site) {
      query = query.not("summary", "is", null);
      query = query.not("address", "is", null);
      query = query.gt("reviewsCount", 0);
    }

    if (featured) {
      query = query.not("summary", "is", null);
      query = query.not("address", "is", null);
      query = query.gt("rating", 3);
      query = query.gt("reviewsCount", 0);
    }

    if (featured || site) query = query.order("updated", { ascending: false });
    else query = query.order("created", { ascending: false });

    const { data, error } = await query.range(skip, skip + count - 1);
    if (error) throw error;

    const places = (data as any[] as Place[])
      .filter((x) => !types.length || types.includes(x.type))
      .filter(
        (x) =>
          !services.length || x.services.some((y) => services.includes(y.type))
      )
      .filter(
        (x) =>
          !activities.length || x.activities.some((y) => activities.includes(y))
      );

    return json(
      places.map((x) => ({
        ...x,
        services: x.services?.map((x) => ({
          ...x,
          type:
            x.type === "gray-water"
              ? "grey-water"
              : x.type === "internet"
              ? "wifi-connection"
              : x.type,
        })),
        activities: x.activities?.map((x) => (x === "moto" ? "motorcycle" : x)),
        foreignId: undefined,
        summary2: undefined,
      }))
    );
  } else {
    let { data: places2, error } = await supabaseClient.rpc("nearby_places", {
      lat: latitude,
      long: longitude,
      count: 500,
    });

    if (error) throw error;

    let places: Place[] = places2;

    if (!places.length) {
      let parkPlaceType = "park4night";
      let parkPlaces = await getParkPlaces(latitude, longitude);

      if (!parkPlaces.length) {
        parkPlaceType = "campendium";
        parkPlaces = await getCampendiumPlaces(latitude, longitude);
      }

      places = await Promise.all(
        parkPlaces.map(async (place) => {
          const { data, error } = await supabaseClient
            .from("places")
            .select("*")
            .eq("foreignId", parkPlaceType + place.id)
            .maybeSingle();
          if (error) throw error;

          if (data) return data;

          const date = randomDate(new Date(2023, 0, 1), new Date());

          const { data: insertData, error: insertError } = await supabaseClient
            .from("places")
            .insert({
              ...place,
              summary: null,
              summary2: place.summary,
              id: crypto.randomUUID(),
              created: date,
              updated: date,
              status: "approved",
              foreignId: parkPlaceType + place.id,
              geography: `POINT(${place.location.coordinates[0]} ${place.location.coordinates[1]})`,
            })
            .select("*")
            .single();
          if (insertError) throw insertError;

          return insertData;
        })
      );
    }

    places = places
      .filter((x) => !types.length || types.includes(x.type))
      .filter(
        (x) =>
          !services.length || x.services.some((y) => services.includes(y.type))
      )
      .filter(
        (x) =>
          !activities.length || x.activities.some((y) => activities.includes(y))
      )
      .filter(
        (x) =>
          !search ||
          x.services.some((y) => y.type.includes(search.toLowerCase())) ||
          x.activities.some((y) => y.includes(search.toLowerCase()))
      );

    const openstreemapplaces = await getOutdoorActivityPlaces(
      latitude,
      longitude,
      10000
    );

    return json([
      ...openstreemapplaces,
      ...places.map((x) => ({
        ...x,
        foreignId: undefined,
        summary2: undefined,
      })),
    ]);
  }
}
