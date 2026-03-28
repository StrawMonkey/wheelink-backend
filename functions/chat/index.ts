import { serve } from "std/server";
import { createClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { corsHeaders } from "../_shared/cors.ts";

import { get } from "./get.ts";
import { getOrCreate } from "./getOrCreate.ts";
import { getMany } from "./getMany.ts";
import { getMessages } from "./getMessages.ts";
import { postMessage } from "./postMessage.ts";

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
      req.headers.get("Authorization")?.replace("Bearer ", "")
    );

    const params = new URL(url).searchParams;
    const payload =
      method === "POST" || method === "PUT" ? await req.json() : undefined;

    if (url.includes("/message")) {
      const id = (new URLPattern({ pathname: "*/message/:id" }).exec(url)
        ?.pathname?.groups?.id ||
        new URLPattern({ pathname: "*/message/:id/*" }).exec(url)?.pathname
          ?.groups?.id) as string | undefined;

      // call relevant method based on method and id
      switch (true) {
        case id && method === "GET":
          return getMessage(supabaseClient, id);
        case method === "POST":
          return postMessage(supabaseClient, payload);
        case id && method === "DELETE":
          return removeMessage(supabaseClient, id);
        case method === "GET":
          return getMessages(supabaseClient, params);
        default:
          return json({ error: "not found" }, { status: 404 });
      }
    } else {
      const id = (new URLPattern({ pathname: "*/chat/:id" }).exec(url)?.pathname
        ?.groups?.id ||
        new URLPattern({ pathname: "*/chat/:id/*" }).exec(url)?.pathname?.groups
          ?.id) as string | undefined;

      // call relevant method based on method and id
      switch (true) {
        case method === "GET" && url.includes("/getorcreate"):
          return getOrCreate(supabaseClient, params);

        case id && method === "GET":
          return get(supabaseClient, id!);
        // case id && method === "PUT":
        //   return put(supabaseClient, id, payload);
        // case id && method === "DELETE":
        //   return remove(supabaseClient, id);
        case method === "GET":
          return getMany(supabaseClient, params);
        default:
          return json({ error: "not found" }, { status: 404 });
      }
    }
  } catch (error) {
    console.error(error);

    return json({ error: error.message }, { status: 400 });
  }
});
