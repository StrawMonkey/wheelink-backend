import { corsHeaders } from "./cors.ts";

export const json = (value?: any, options?: any) =>
  new Response(!value ? undefined : JSON.stringify(value), {
    headers: {
      ...corsHeaders,
      "Content-Type": !value ? undefined : "application/json",
    },
    status: 200,
    ...options,
  });

export const browserFetch = (url: string, options?: any) =>
  fetch(url, {
    "signal": AbortSignal.timeout(3000),
    "headers": {
      "accept": "application/json, text/plain, */*",
      "accept-language": "en-US,en;q=0.9,sv;q=0.8",
      "axios-ajax": "true",
    },
    "referrerPolicy": "strict-origin-when-cross-origin",
    "body": null,
    "method": "GET",
    "mode": "cors",
    "credentials": "include",
    ...options,
  });
