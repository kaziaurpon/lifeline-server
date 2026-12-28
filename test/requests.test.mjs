import test from "node:test";
import assert from "node:assert/strict";
import { searchSchema } from "../dist/modules/requests/validation.js";
import { contactSchema } from "../dist/modules/contact/validation.js";
import {
  pendingRequests,
  findDonors,
} from "../dist/modules/requests/service.js";
test("search requires a valid blood group and location", () => {
  assert.equal(
    searchSchema.safeParse({
      bloodGroup: "A+",
      district: "Dhaka",
      upazila: "Dhamrai",
    }).success,
    true,
  );
  assert.equal(
    searchSchema.safeParse({ bloodGroup: "unknown", district: "", upazila: "" })
      .success,
    false,
  );
});
test("contact validates email and message length", () => {
  assert.equal(
    contactSchema.safeParse({
      name: "Test Person",
      email: "test@example.com",
      message: "A sample message.",
    }).success,
    true,
  );
  assert.equal(
    contactSchema.safeParse({ name: "T", email: "bad", message: "Hi" }).success,
    false,
  );
});
test("demo request list only contains public fields", async () => {
  const rows = await pendingRequests();
  assert.ok(rows.length > 0);
  for (const r of rows) assert.equal("requesterEmail" in r, false);
});
test("demo search returns matching active donor fields", async () => {
  const rows = await findDonors({
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Dhamrai",
  });
  assert.ok(rows.length > 0);
  for (const r of rows) {
    assert.equal(r.bloodGroup, "A+");
    assert.equal("email" in r, false);
  }
});

import {requestInputSchema} from "../dist/modules/requests/validation.js";
test("request form validates dates, times and blood groups",()=>{
 const request={recipientName:"Demo Recipient",district:"Dhaka",upazila:"Dhamrai",hospital:"Demo Hospital",address:"Demo Road",bloodGroup:"A+",date:"2027-01-15",time:"10:30",message:"Scheduled procedure"};
 assert.equal(requestInputSchema.safeParse(request).success,true);
 assert.equal(requestInputSchema.safeParse({...request,time:"29:30"}).success,false);
 assert.equal(requestInputSchema.safeParse({...request,date:"2027-02-30"}).success,false);
});
