import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { multiParser } from "multiparser";
import { allowedMediaExtensions, getExtension } from "../_shared/resize.ts";

export async function postMedia(supabaseClient: SupabaseClient, req: Request) {
  const payload = await multiParser(req);

  const placeId = payload?.fields["placeId"];
  const reviewId = payload?.fields["reviewId"];
  const width = parseInt(payload?.fields["width"] || "0");
  const height = parseInt(payload?.fields["height"] || "0");

  if (!payload) {
    return json("payload missing", { status: 400 });
  }

  const files = Object.values(payload.files);
  if (files.length !== 1) {
    return json("files missing", { status: 400 });
  }

  const file = files.flat()[0];

  // const format = "image/webp";

  // const { data: resized, error: resizeError } = await resize(
  //   file.content,
  //   format,
  // );
  // if (!resized || resizeError) {
  //   throw resizeError;
  // }

  const extension = getExtension(file.contentType);
  if (!allowedMediaExtensions.includes(extension)) 
    return json("invalid file type", { status: 400 });

  //upload image to Storage
  const fileId = crypto.randomUUID();
  const fileCreated = new Date();
  const { data: upload, error: uploadError } = await supabaseClient.storage
    .from("places")
    .upload(`${fileId}.${extension}`, file.content, {
      contentType: file.contentType,
      cacheControl: "31536000",
      upsert: false,
    });
  if (uploadError) {
    throw uploadError;
  }

  const { data: { publicUrl } } = supabaseClient.storage.from("places")
    .getPublicUrl(
      upload.path,
    );

  // insert record to messages table
  const { data, error } = await supabaseClient
    .from("placeMedias")
    .insert({
      id: fileId,
      created: fileCreated,
      path: upload.path,
      url: publicUrl,
      width: width,
      height: height,
      placeId,
      reviewId,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return json(data, { status: 201 });
}

// import { createClient } from "@supabase/supabase-js";
// import { resize } from "../_shared/resize.ts";

// const MB = 1024 * 1024;

// app.use(async (ctx) => {
//   const body = ctx.request.body({ type: "form-data" });
//   const formData = await body.value.read({
//     // Need to set the maxSize so files will be stored in memory.
//     // This is necessary as Edge Functions don't have disk write access.
//     // We are setting the max size as 10MB (an Edge Function has a max memory limit of 150MB)
//     // For more config options, check: https://deno.land/x/oak@v11.1.0/mod.ts?s=FormDataReadOptions
//     maxSize: 10 * MB,
//   });
//   if (!formData.files || !formData.files.length) {
//     ctx.response.status = 400;
//     ctx.response.body = "missing file";
//     return;
//   }

//   const supabaseClient = createClient(
//     // Supabase API URL - env var exported by default.
//     Deno.env.get("SUPABASE_URL")!,
//     // Supabase API ANON KEY - env var exported by default.
//     Deno.env.get("SUPABASE_ANON_KEY")!,
//   );

//   //upload image to Storage
//   const file = formData.files[0];
//   const timestamp = +new Date();
//   const uploadName = `${file.name}-${timestamp}`;
//   const { data: upload, error: uploadError } = await supabaseClient.storage
//     .from("images")
//     .upload(uploadName, file.content!.buffer, {
//       contentType: file.contentType,
//       cacheControl: "3600",
//       upsert: false,
//     });
//   if (uploadError) {
//     console.error(uploadError);
//     ctx.response.status = 500;
//     ctx.response.body = "Failed to upload the file";
//     return;
//   }

//   // insert record to messages table
//   const { error } = await supabaseClient
//     .from("comments")
//     .insert({
//       message: formData.fields!.message || "",
//       image_path: upload.path,
//     });
//   if (error) {
//     console.error(error);
//     ctx.response.status = 500;
//     ctx.response.body = "Fail to add the record";
//     return;
//   }

//   ctx.response.status = 201;
//   ctx.response.body = "Success!";
// });

// await app.listen({ port: 8000 });
