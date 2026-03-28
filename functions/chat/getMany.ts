import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const skip = parseInt(params.get("skip") || "0");
  const count = Math.min(parseInt(params.get("count") || "10"), 100);
  const userId = params.get("userId") || undefined;

  let query = supabaseClient
    .from("chats")
    .select(
      "*, participants:chatParticipants (*, user:users(*, medias:userMedias(*)))"
    );

  if (userId) {
    const { data: chatIds, error: chatIdsError } = await supabaseClient
      .from("chatParticipants")
      .select("chatId")
      .filter("userId", "eq", userId)
      .range(skip, count - 1);

    if (chatIdsError) throw chatIdsError;

    query = query.filter(
      "id",
      "in",
      `(${chatIds.map((x) => x.chatId).join(",")})`
    );
  }

  const { data, error } = await query
    .order("active", { ascending: false })
    .range(skip, count - 1);

  if (error) throw error;

  for (const chat of data) {
    const { data: lastMessage } = await supabaseClient
      .from("chatMessages")
      .select("content")
      .filter(
        "participantId",
        "in",
        `(${chat.participants.map((x) => x.id).join(",")})`
      )
      .order("created", { ascending: false })
      .limit(1);

    if (lastMessage.length) chat.lastMessage = lastMessage[0].content;
  }

  return json(data);
}
