import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { notifyUser } from "../_shared/notify.ts";

export async function postMessage(
  supabaseClient: SupabaseClient,
  payload: {
    content: string;
    participantId: string;
  }
) {
  if (!payload.content) return json("content missing", { status: 400 });
  if (!payload.participantId)
    return json("participantId missing", { status: 400 });

  const { data, error } = await supabaseClient
    .from("chatMessages")
    .insert({
      ...payload,
      id: crypto.randomUUID(),
      created: new Date(),
      updated: new Date(),
    })
    .select("*, participant:chatParticipants (*, user:users(*))")
    .single();

  if (error) throw error;

  const active = new Date();

  //Set participant active, get chatId
  const {
    data: { chatId },
    chatIdError,
  } = await supabaseClient
    .from("chatParticipants")
    .update({ active })
    .eq("id", payload.participantId)
    .select("chatId")
    .single();
  if (chatIdError) throw chatIdError;

  //Set chat active
  const { error: chatActiveError } = await supabaseClient
    .from("chats")
    .update({ active })
    .eq("id", chatId);

  if (chatActiveError) throw chatActiveError;

  const { data: otherParticipants, error: otherParticipantsError } =
    await supabaseClient
      .from("chatParticipants")
      .select("userId")
      .eq("chatId", chatId)
      .neq("id", payload.participantId);
  if (otherParticipantsError) throw otherParticipantsError;

  for (const otherParticipant of otherParticipants) {
    await notifyUser(
      supabaseClient,
      {
        title: data.participant.user.name,
        content: payload.content,
      },
      otherParticipant.userId,
      ["push"]
    );
  }

  return json(data);
}
