import test from "node:test";
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {MongoMemoryServer} from "mongodb-memory-server-core";
import {database,closeDatabase} from "../dist/lib/database.js";
import {saveContact} from "../dist/modules/contact/service.js";
import {createRequest,acceptRequest,finishRequest,listRequests,updateRequest,deleteRequest,updateVolunteerStatus} from "../dist/modules/requests/workflow.js";
import {findDonors,pendingRequests} from "../dist/modules/requests/service.js";
import {listFunding} from "../dist/modules/funding/service.js";

test("MongoDB persistence and concurrent request workflow", {timeout:600000}, async () => {
  const mongo = await MongoMemoryServer.create({
    binary: {version:"8.0.12", downloadDir:resolve(".cache/mongodb")},
    instance: {ip:"127.0.0.1"},
  });
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = "lifeline_integration";
  try {
    const db = await database();
    const requester={name:"Demo Requester",email:"requester@example.com"};
    const input={recipientName:"Demo Recipient",district:"Dhaka",upazila:"Dhamrai",hospital:"Demo Hospital",address:"Demo Road",bloodGroup:"A+",date:new Date(Date.now()+86400000).toISOString().slice(0,10),time:"10:30",message:"Scheduled procedure"};
    const created=await createRequest(input,requester);
    assert.equal(created.status,"pending");
    assert.equal((await pendingRequests()).length,1);
    await updateRequest(created.id,{...input,hospital:"Updated Hospital"});
    assert.equal(await acceptRequest(created.id,requester),null);
    const attempts=await Promise.all([
      acceptRequest(created.id,{name:"Donor One",email:"one@example.com"}),
      acceptRequest(created.id,{name:"Donor Two",email:"two@example.com"}),
    ]);
    assert.equal(attempts.filter(Boolean).length,1);
    assert.equal((await pendingRequests()).length,0);
    assert.equal((await finishRequest(created.id,"done")).status,"done");
    assert.equal((await listRequests(1,10,"done")).total,1);
    const reset=await updateVolunteerStatus(created.id,"pending");
    assert.equal(reset.status,"pending");
    assert.equal("donorName" in reset,false);
    assert.equal("donorEmail" in reset,false);
    const manualInProgress=await updateVolunteerStatus(created.id,"inprogress");
    assert.equal(manualInProgress.status,"inprogress");
    assert.equal("donorName" in manualInProgress,false);
    assert.equal("donorEmail" in manualInProgress,false);
    assert.equal((await updateVolunteerStatus(created.id,"done")).status,"done");
    assert.equal((await updateVolunteerStatus(created.id,"canceled")).status,"canceled");
    assert.equal((await deleteRequest(created.id)).deletedCount,1);
    await saveContact({name:"Demo Tester",email:"test@example.com",message:"Example message",createdAt:new Date()});
    assert.equal(await db.collection("contacts").countDocuments(),1);
    await db.collection("users").insertOne({name:"Demo Donor",role:"donor",status:"active",bloodGroup:"A+",district:"Dhaka",upazila:"Dhamrai"});
    assert.equal((await findDonors({bloodGroup:"A+",district:"Dhaka",upazila:"Dhamrai"})).length,1);
    await db.collection("funding").insertOne({_id:"cs_test_fixture",contributorId:"demo",contributorName:"Demo",amountMinor:100,currency:"bdt",date:new Date()});
    assert.equal((await listFunding(1)).total,1);
  } finally {
    await closeDatabase();
    await mongo.stop();
  }
});
