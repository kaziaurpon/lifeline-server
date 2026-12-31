import test from "node:test";
import assert from "node:assert/strict";
import { searchSchema } from "../dist/modules/requests/validation.js";
import { contactSchema } from "../dist/modules/contact/validation.js";
import {
  pendingRequests,
  findDonors,
} from "../dist/modules/requests/service.js";
import { canEditOrDeleteRequest } from "../dist/modules/requests/private.js";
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
test("volunteers cannot edit or delete requests, including their own", () => {
  const row = { requesterEmail: "volunteer@example.com" };
  assert.equal(canEditOrDeleteRequest({ email: "volunteer@example.com", role: "volunteer" }, row), false);
  assert.equal(canEditOrDeleteRequest({ email: "donor@example.com", role: "donor" }, row), false);
  assert.equal(canEditOrDeleteRequest({ email: "volunteer@example.com", role: "donor" }, row), true);
  assert.equal(canEditOrDeleteRequest({ email: "admin@example.com", role: "admin" }, row), true);
});
test("request list selects pending requests and returns public fields", async () => {
  const db = { collection(name) {
    assert.equal(name, "donationRequests");
    return { find(filter) {
      assert.deepEqual(filter, { status: "pending" });
      return { toArray: async () => [{ id: "1", recipientName: "Sample", district: "Dhaka", upazila: "Dhamrai", bloodGroup: "A+", date: "2027-01-15", time: "10:30", requesterEmail: "private" }] };
    }};
  }};
  const rows = await pendingRequests(db);
  assert.equal(rows.length, 1);
  assert.equal("requesterEmail" in rows[0], false);
});
test("search queries active donors with a public projection", async () => {
  const filter = {
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Dhamrai",
  };
  const db = { collection(name) {
    assert.equal(name, "users");
    return { find(query, options) {
      assert.deepEqual(query, { ...filter, status: "active", role: "donor" });
      assert.deepEqual(options.projection, { _id: 0, name: 1, bloodGroup: 1, district: 1, upazila: 1 });
      return { toArray: async () => [{ name: "Sample", ...filter }] };
    }};
  }};
  const rows = await findDonors(filter, db);
  assert.ok(rows.length > 0);
  for (const r of rows) {
    assert.equal(r.bloodGroup, "A+");
    assert.equal("email" in r, false);
  }
});

import {requestInputSchema, todayInBangladesh} from "../dist/modules/requests/validation.js";
test("request form validates dates, times and blood groups",()=>{
 const request={recipientName:"Demo Recipient",district:"Dhaka",upazila:"Dhamrai",hospital:"Demo Hospital",address:"Demo Road",bloodGroup:"A+",date:todayInBangladesh(),time:"10:30",message:"Scheduled procedure"};
 assert.equal(requestInputSchema.safeParse(request).success,true);
 assert.equal(requestInputSchema.safeParse({...request,time:"29:30"}).success,false);
 assert.equal(requestInputSchema.safeParse({...request,date:"2027-02-30"}).success,false);
});

test("request date and district/upazila pair must be valid", () => {
 const request={recipientName:"Demo Recipient",district:"Dhaka",upazila:"Dhamrai",hospital:"Demo Hospital",address:"Demo Road",bloodGroup:"A+",date:todayInBangladesh(),time:"10:30",message:"Scheduled procedure"};
 assert.equal(requestInputSchema.safeParse(request).success,true);
 assert.equal(requestInputSchema.safeParse({...request,date:"2000-01-01"}).success,false);
 assert.equal(requestInputSchema.safeParse({...request,upazila:"Not a real upazila"}).success,false);
 assert.equal(requestInputSchema.safeParse({...request,district:"Not a real district"}).success,false);
});
