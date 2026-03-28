import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { rewriteText } from "../_shared/ai.ts";
import { getAddress } from "../_shared/geo.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("places")
    .select("*, medias:placeMedias(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  if (!data) return json({ error: "not found" }, { status: 404 });

  if (!data.summary && !!data.summary2) {
    let newSummary = null;
    try {
      newSummary = await rewriteText(data.summary2, 50, ["informative"]);
    } catch (_) {
      // To many requests
    }

    if (newSummary) {
      await supabaseClient
        .from("places")
        .update({ summary: newSummary, summary2: null, updated: new Date() })
        .eq("id", data.id);
      data.summary = newSummary;
    }
  }

  if (!data.address && data.location) {
    const address = await getAddress(
      data.location.coordinates[1],
      data.location.coordinates[0]
    );
    if (address) {
      await supabaseClient
        .from("places")
        .update({
          address,
          updated: new Date(),
        })
        .eq("id", data.id);

      data.address = address;
    }
  }

  // Do we have a mo-su or mo-fr value?
  if (
    !!data.openHours &&
    Object.keys(data.openHours).some((x) => x.includes("-"))
  ) {
    // Split the value into each day and add days in between
    const newOpenHours = Object.keys(data.openHours).reduce((acc, key) => {
      const [start, end] = key.split("-");
      const days = ["mo", "tu", "we", "th", "fr", "sa", "su"];
      const startIndex = days.indexOf(start);
      const endIndex = days.indexOf(end);
      if (startIndex < 0 || endIndex < 0) return acc;

      for (let i = startIndex; i <= endIndex; i++) {
        acc[days[i]] = data.openHours[key];
      }

      return acc;
    }, {});
    data.openHours = newOpenHours;
  }

  return json({
    ...data,
    services: data.services?.map((x) => ({
      ...x,
      type:
        x.type === "gray-water"
          ? "grey-water"
          : x.type === "internet"
          ? "wifi-connection"
          : x.type,
    })),
    activities: data.activities?.map((x) => (x === "moto" ? "motorcycle" : x)),
    foreignId: undefined,
    summary2: undefined,
  });
}
