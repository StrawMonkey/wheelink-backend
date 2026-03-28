import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const userId = params.get("userId");
  const visibility = params.get("visibility");

  if (!userId) return json("userId missing", { status: 400 });

  let query = supabaseClient
    .from("collections")
    .select("*, items:collectionItems(*)");

  if (userId) query = query.eq("userId", userId);
  if (visibility) query = query.eq("visibility", visibility);

  const { data, error } = await query;

  if (error) throw error;

  const placeIds = data?.map((x) => x.items.map((x) => x.placeId)).flat();

  const { data: medias, error: mediasError } = await supabaseClient
    .from("placeMedias")
    .select("*")
    .in("placeId", placeIds);

  if (mediasError) throw mediasError;

  const mediasDistinct = medias.reduce((acc, curr) => {
    if (!acc.some((x) => x.placeId === curr.placeId)) acc.push(curr);

    return acc;
  }, []);

  const dataWithMedias = data?.map((x) => ({
    ...x,
    medias: mediasDistinct?.filter((y) =>
      x.items.some((z) => z.placeId === y.placeId)
    ),
  }));

  return json(dataWithMedias);
}
