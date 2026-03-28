import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMessages(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const skip = parseInt(params.get("skip") || "0");
  const count = Math.min(parseInt(params.get("count") || "10"), 100);
  const chatId = params.get("chatId") || undefined;

  let query = supabaseClient
    .from("chatMessages")
    .select(
      "*, participant:chatParticipants (*, user:users(*, medias:userMedias(*)))"
    );

  if (chatId) {
    //Get all participants for a chat
    const { data: participantIds, error: participantIdsError } =
      await supabaseClient
        .from("chatParticipants")
        .select("id")
        .filter("chatId", "eq", chatId);

    if (participantIdsError) throw participantIdsError;

    query = query.filter(
      "participantId",
      "in",
      `(${participantIds.map((x) => x.id).join(",")})`
    );
  }

  const { data, error } = await query
    .order("created", { ascending: false })
    .range(skip, count - 1);

  if (error) throw error;

  return json(data);
}
