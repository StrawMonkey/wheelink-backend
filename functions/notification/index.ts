// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "std/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "content-type, authorization, x-client-info, apikey",
  "Access-Control-Allow-Methods": "*",
};

type NotificationPostSubscribeModel = {
  endpoint: string; //Required
  expirationTime?: number;
  keys: {
    p256dh?: string;
    auth: string; //Required
  };
  userId: string; //Required
};

async function postSubscribe(
  supabaseClient: SupabaseClient,
  model: NotificationPostSubscribeModel
) {
  const userKeysTable = "userKeys";

  if (!model.endpoint) return json("endpoint missing", { status: 400 });
  if (!model.keys.auth) return json("auth missing", { status: 400 });
  if (!model.userId) return json("userId missing", { status: 400 });

  const expirationDate = model.expirationTime
    ? new Date(model.expirationTime)
    : null;
  const keyType = model.endpoint == "fcmpushsubscribe" ? "fcm" : "webpush";
  const endpoint = keyType == "fcm" ? null : model.endpoint;

  const { data: updateData, error: updateError } = await supabaseClient
    .from(userKeysTable)
    .update({
      expires: expirationDate,
      userId: model.userId,
    })
    .eq("type", keyType)
    .eq("endpoint", endpoint)
    .eq("private", model.keys.auth)
    .eq("public", model.keys.p256dh)
    .select();
  if (updateError) throw updateError;

  //Key exists
  if (updateData.length) return json(updateData[0]);

  const { data: insertData, error: insertError } = await supabaseClient
    .from(userKeysTable)
    .insert({
      id: crypto.randomUUID(),
      type: keyType,
      created: new Date(),
      endpoint: endpoint,
      private: model.keys.auth,
      public: model.keys.p256dh,
      expires: expirationDate,
      userId: model.userId,
    })
    .select();
  if (insertError) throw insertError;

  return json(insertData[0]);
}

type UserNotificationSettings = {
  status: boolean;
  userId: string;
};
async function getSettings(supabaseClient: SupabaseClient, userId?: string) {
  if (!userId) return json("userId missing", { status: 400 });
  const { data, error } = await supabaseClient
    .from("userSettings")
    .select("*")
    .eq("userId", userId);
  if (error) throw error;

  if (!data.length) {
    //Return default settings
    return json({
      status: true,
      userId,
    } as UserNotificationSettings);
  }

  return json({
    status: data[0].notifications,
    userId: data[0].userId,
  } as UserNotificationSettings);
}
async function putSettings(
  supabaseClient: SupabaseClient,
  model: {
    status: boolean;
    userId: string;
  }
) {
  if (model.status === undefined)
    return json("status missing", { status: 400 });
  if (!model.userId) return json("userId missing", { status: 400 });

  const { data: updateData, error: updateError } = await supabaseClient
    .from("userSettings")
    .update({
      notifications: model.status,
    })
    .eq("userId", model.userId)
    .select();
  if (updateError) throw updateError;

  //Key exists
  if (updateData.length)
    return json({
      status: updateData[0].notifications,
      userId: updateData[0].userId,
    } as UserNotificationSettings);

  const { data: insertData, error: insertError } = await supabaseClient
    .from("userSettings")
    .insert({
      id: crypto.randomUUID(),
      created: new Date(),
      notifications: model.status,
      userId: model.userId,
    })
    .select();
  if (insertError) throw insertError;

  return json({
    status: insertData[0].notifications,
    userId: insertData[0].userId,
  } as UserNotificationSettings);
}

serve(async (req) => {
  const { url, method } = req;

  // This is needed if you're planning to invoke your function from a browser.
  if (method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    const {
      data: { user: auth },
    } = await supabaseClient.auth.getUser(
      req.headers.get("Authorization").replace("Bearer ", "")
    );
    const id = (new URLPattern({ pathname: "*/notification/:id" }).exec(url)
      ?.pathname?.groups?.id ||
      new URLPattern({ pathname: "*/notification/:id/*" }).exec(url)?.pathname
        ?.groups?.id) as string | undefined;

    const params = new URL(url).searchParams;
    const payload =
      method === "POST" || method === "PUT" ? await req.json() : undefined;

    // call relevant method based on method and id
    switch (true) {
      case method === "PUT" && url.includes("/settings"):
        return putSettings(supabaseClient, payload);
      case method === "GET" && url.includes("/settings"):
        return getSettings(supabaseClient, params.get("userId") || undefined);

      case id && method === "POST" && url.includes("/pushsubscribe"):
        return postSubscribe(supabaseClient, payload);
      default:
        return json({ error: "not found" }, { status: 404 });
    }
  } catch (error) {
    console.error(error);

    return json({ error: error.message }, { status: 400 });
  }
});
