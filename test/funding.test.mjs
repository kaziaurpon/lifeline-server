import test from "node:test";
import assert from "node:assert/strict";
import {fundingFromSession} from "../dist/modules/funding/service.js";
const session = {
  id:"cs_test_example", livemode:false, mode:"payment", payment_status:"paid",
  amount_total:1250, currency:"bdt", client_reference_id:"demo-user",
  metadata:{contributorName:"Demo Donor"}, created:1700000000
};
test("paid test checkout becomes a funding record",()=>{
  const record=fundingFromSession(session);
  assert.equal(record._id,session.id);
  assert.equal(record.amountMinor,1250);
  assert.equal(record.contributorName,"Demo Donor");
});
test("unpaid, live, and incomplete sessions are excluded",()=>{
  for(const patch of [{payment_status:"unpaid"},{livemode:true},{mode:"setup"},{amount_total:null},{currency:"eur"},{client_reference_id:null}])
    assert.equal(fundingFromSession({...session,...patch}),null);
});
