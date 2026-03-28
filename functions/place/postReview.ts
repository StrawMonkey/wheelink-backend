import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { notifyUser } from "../_shared/notify.ts";
import { PlaceReview, Media } from "../_shared/types.ts";

async function setPlaceRating(supabaseClient: SupabaseClient, placeId: string) {
  const { data, error } = await supabaseClient
    .from("placeReviews")
    .select("*")
    .eq("placeId", placeId)
    //10 latest
    .order("created", { ascending: false })
    .range(0, 9);

  if (error) throw error;

  const reviews = data as PlaceReview[];

  const reviewsCount = reviews.length;
  const ratingSum = reviews.map((x) => x.value).reduce((a, b) => a + b, 0);
  const rating = Math.round(ratingSum / reviews.length);

  await supabaseClient
    .from("places")
    .update({ rating, reviewsCount, updated: new Date() })
    .eq("id", placeId);
}

export const postReview = async (
  supabaseClient: SupabaseClient,
  payload: {
    value: number;
    content: string;
    placeId: string;
    created?: Date;
    userId: string;
    medias?: (Media & { order: number })[];
  }
) => {
  if (!payload.content) return json("content missing", { status: 400 });
  if (!payload.value) return json("value(rating) missing", { status: 400 });
  if (!payload.userId) return json("userId missing", { status: 400 });
  if (!payload.placeId) return json("placeId missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("placeReviews")
    .insert({
      value: payload.value,
      content: payload.content,
      placeId: payload.placeId,
      userId: payload.userId,
      id: crypto.randomUUID(),
      status: "approved",
      created: payload.created || new Date(),
      updated: new Date(),
      media: payload.medias,
    } as PlaceReview)
    .select();

  if (error) throw error;

  await setPlaceRating(supabaseClient, data[0].placeId);

  return json(data[0]);
};
