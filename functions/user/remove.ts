import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function remove(
  supabaseClient: SupabaseClient,
  authId: string,
  { id: userId, reason }: { id: string; reason: string }
) {
  //Get userIds connected to this authId
  const { data: authUsers, error: authError } = await supabaseClient
    .from("authUsers")
    .select("userId")
    .eq("userId", userId)
    .eq("authId", authId);
  if (authError) throw authError;

  if (!authUsers?.length) return json(null, { status: 403 });

  const { error: savedPlacesError } = await supabaseClient
    .from("savedPlaces")
    .delete()
    .eq("userId", userId);
  if (savedPlacesError) throw savedPlacesError;

  const { error: placeReviewsError } = await supabaseClient
    .from("placeReviews")
    .delete()
    .eq("userId", userId);
  if (placeReviewsError) throw placeReviewsError;

  const { error: collectionsError } = await supabaseClient
    .from("collections")
    .delete()
    .eq("userId", userId);
  if (collectionsError) throw collectionsError;

  const { error: followsError } = await supabaseClient
    .from("follows")
    .delete()
    .eq("userId", userId);
  if (followsError) throw followsError;

  const { error: follows2Error } = await supabaseClient
    .from("follows")
    .delete()
    .eq("user2Id", userId);
  if (follows2Error) throw follows2Error;

  const { error: userVehiclesError } = await supabaseClient
    .from("userVehicles")
    .delete()
    .eq("userId", userId);
  if (userVehiclesError) throw userVehiclesError;

  await removeUserMedia(supabaseClient, userId);

  const { error: settingsError } = await supabaseClient
    .from("userSettings")
    .delete()
    .eq("userId", userId);
  if (settingsError) throw settingsError;

  const { error: authUsersError } = await supabaseClient
    .from("authUsers")
    .delete()
    .eq("userId", userId);
  if (authUsersError) throw authUsersError;

  const { data: vehicles, error: vehicleError } = await supabaseClient
    .from("userVehicles")
    .select("vehicleId")
    .eq("userId", userId);
  if (vehicleError) throw vehicleError;

  const vehicleIds = vehicles.map((x) => x.vehicleId);
  for (const vehicleId of vehicleIds) {
    const { error: vehiclesError } = await supabaseClient
      .from("vehicles")
      .delete()
      .eq("id", vehicleId);
    if (vehiclesError) throw vehiclesError;
    await removeVehicleMedia(supabaseClient, vehicleId);
  }

  const { error } = await supabaseClient
    .from("users")
    .delete()
    .eq("id", userId);
  if (error) throw error;

  return json(null, { status: 204 });
}

export async function removeUserMedia(
  supabaseClient: SupabaseClient,
  userId: string
) {
  const { data: datas, error } = await supabaseClient
    .from("userMedias")
    .select("path")
    .eq("userId", userId);
  if (error) throw error;

  for (const data of datas) {
    const { error: fileError } = await supabaseClient.storage
      .from("users")
      .remove([data.path]);
    if (fileError) throw fileError;

    const { error: removeError } = await supabaseClient
      .from("userMedias")
      .delete()
      .eq("id", userId);
    if (removeError) throw removeError;
  }
}
export async function removeVehicleMedia(
  supabaseClient: SupabaseClient,
  vehicleId: string
) {
  const { data: datas, error } = await supabaseClient
    .from("vehicleMedias")
    .select("path")
    .eq("vehicleId", vehicleId);
  if (error) throw error;

  for (const data of datas) {
    const { error: fileError } = await supabaseClient.storage
      .from("vehicles")
      .remove([data.path]);
    if (fileError) throw fileError;

    const { error: removeError } = await supabaseClient
      .from("vehicleMedias")
      .delete()
      .eq("id", vehicleId);
    if (removeError) throw removeError;
  }
}
