import { SupabaseClient } from "@supabase/supabase-js";
import { get } from "./get.ts";

export async function getOrCreate(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const userIds = params.getAll("userIds");
  const adminUserIds = params.getAll("adminUserIds");

  const { data: chatId, error: chatIdError } = await supabaseClient.rpc(
    "getorcreatechat",
    {
      userids: userIds,
      adminuserids: adminUserIds,
    }
  );

  if (chatIdError) throw chatIdError;

  return get(supabaseClient, chatId);
}
