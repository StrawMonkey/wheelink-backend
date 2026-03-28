import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function removeMedia(
  supabaseClient: SupabaseClient,
  id: string,
) {
  const { data, error } = await supabaseClient
    .from("vehicleMedias")
    .select("path")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;

  if (!data) return json({ error: "not found" }, { status: 404 });

  const { error: fileError } = await supabaseClient.storage
    .from("vehicles")
    .remove([data.path]);
  if (fileError) throw fileError;

  const { error: removeError } = await supabaseClient.from("vehicleMedias")
    .delete()
    .eq("id", id);
  if (removeError) throw removeError;

  return json(data.path, { status: 200 });
}
