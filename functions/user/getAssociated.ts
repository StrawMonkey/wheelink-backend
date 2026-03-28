import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getAssociated(
  supabaseClient: SupabaseClient,
  authId: string
) {
  //Get userIds connected to this authId
  const { data: authUsers, error: authError } = await supabaseClient
    .from("authUsers")
    .select("userId")
    .eq("authId", authId);
  if (authError) throw authError;

  //Auth has no user
  if (!authUsers.length) {
    //Create a new user
    const { data, error: userError } = await supabaseClient
      .from("users")
      .insert({
        id: crypto.randomUUID(),
        created: new Date(),
        updated: new Date(),
        active: new Date(),
        status: "active",
        onboarding: "name",
        locationVisibility: "visible",
        visibility: "visible",
        isSpam: false,
      })
      .select("id");
    if (userError) throw userError;

    const userId = data[0].id;

    //Associate it with auth
    const { error: authError2 } = await supabaseClient
      .from("authUsers")
      .insert({
        authId: authId,
        userId: userId,
      });
    if (authError2) throw authError2;

    return json([userId]);
  }

  return json(authUsers.map((x) => x.userId));
}
