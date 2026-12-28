type ImageResponse = { success?: boolean; data?: { url?: string }; status?: number };

export async function uploadAvatar(image: Buffer, fetcher: typeof fetch = fetch): Promise<string> {
  const key = process.env.IMGBB_API_KEY;
  if (!key) throw new Error("Image hosting is not configured.");
  if (!image.length || image.length > 8 * 1024 * 1024) throw new Error("Image size is invalid.");
  const form = new FormData();
  form.set("image", image.toString("base64"));
  const response = await fetcher("https://api.imgbb.com/1/upload?key=" + encodeURIComponent(key), {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json() as ImageResponse;
  if (!response.ok || !result.success || !result.data?.url) throw new Error("Avatar upload failed.");
  return result.data.url;
}
