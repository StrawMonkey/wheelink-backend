import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function post(
  supabaseClient: SupabaseClient,
  model: {
    name: string;
  },
  authId: string
) {
  const { data, error } = await supabaseClient
    .from("users")
    .insert({
      id: crypto.randomUUID(),
      name: model.name,
      created: new Date(),
      updated: new Date(),
      active: new Date(),
      status: "active",
      onboarding: "name",
      locationVisibility: "private",
      visibility: "visible",
      isSpam: false,
    })
    .select();
  if (error) throw error;

  const { error: authError } = await supabaseClient.from("authUsers").insert({
    authId: authId,
    userId: data.id,
  });
  if (authError) throw authError;

  return json(data[0]);
}
