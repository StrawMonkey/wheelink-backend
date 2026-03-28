import { Image } from "https://deno.land/x/imagescript/mod.ts";

const maxWidth = 2000;
const maxHeight = 2000;

export const allowedMediaExtensions = ["webp", "avif", "jpg"];

export const getExtension = (mimeType: string) => {
  let extension = mimeType.split("/")[1];
  if (extension === "jpeg") extension = "jpg";

  return extension;
};

const getNewDimensions = (width: number, height: number) => {
  let newWidth, newHeight;

  if (width > maxWidth || height > maxHeight) {
    const widthRatio = maxWidth / width;
    const heightRatio = maxHeight / height;
    const minRatio = Math.min(widthRatio, heightRatio);

    newWidth = Math.floor(width * minRatio);
    newHeight = Math.floor(height * minRatio);
  } else {
    newWidth = width;
    newHeight = height;
  }

  return { width: newWidth, height: newHeight };
};

export const resize = async (
  input: Uint8Array,
  format: "image/avif" | "image/webp"
) => {
  try {
    // Decode the input image
    const image = await Image.decode(input);

    // Get new dimensions based on your resizing logic
    const { width, height } = getNewDimensions(image.width, image.height);

    // Resize the image
    const resizedImage = image.resize(width, height);

    // Encode the resized image to the desired format (WebP or AVIF)
    let output: Uint8Array;

    if (format === "image/webp") {
      output = await resizedImage.encodeWEBP(80); // 80% quality for WebP
    } else if (format === "image/avif") {
      output = await resizedImage.encodeAVIF(80); // 80% quality for AVIF
    } else {
      throw new Error("Unsupported format");
    }

    return {
      data: output,
      mimeType: format,
      width,
      height,
    };
  } catch (e) {
    return { error: e.message };
  }
};
