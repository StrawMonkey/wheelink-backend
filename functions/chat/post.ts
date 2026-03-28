import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function post(
  supabaseClient: SupabaseClient,
  {
    userId,
    user2Id,
  }: {
    userId: string;
    user2Id: string;
  }
) {
  if (!user2Id) return json("user2Id missing", { status: 400 });
  if (!userId) return json("userId missing", { status: 400 });
  const { data, error } = await supabaseClient
    .from("chats")
    .insert({
      id: crypto.randomUUID(),
      created: new Date(),
      userId: userId,
      user2Id: user2Id,
    })
    .select("*, user:userId(*), user2:user2Id(*)")
    .single();
  if (error) throw error;

  await setChatsCount(supabaseClient, userId);
  await setChatersCount(supabaseClient, user2Id);

  if (error) throw error;

  return json(data);
}
