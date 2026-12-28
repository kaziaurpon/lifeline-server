import test from "node:test";
import assert from "node:assert/strict";
import { uploadAvatar } from "../dist/modules/images/service.js";
test("avatar service sends an image to the configured host", async () => {
  const previous = process.env.IMGBB_API_KEY;
  process.env.IMGBB_API_KEY = "test-key";
  try {
    const result = await uploadAvatar(Buffer.from("example-image"), async (url, options) => {
      assert.equal(new URL(url).hostname, "api.imgbb.com");
      assert.equal(options.method, "POST");
      assert.equal(options.body.get("image"), Buffer.from("example-image").toString("base64"));
      return Response.json({success:true,data:{url:"https://example.com/avatar.jpg"}});
    });
    assert.equal(result,"https://example.com/avatar.jpg");
  } finally {
    if (previous === undefined) delete process.env.IMGBB_API_KEY;
    else process.env.IMGBB_API_KEY = previous;
  }
});
