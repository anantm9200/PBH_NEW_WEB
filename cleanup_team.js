import { getCliClient } from 'sanity/cli'

const client = getCliClient()

async function cleanup() {
  console.log("Starting cleanup...");
  
  // 1. Delete the duplicate Founder (id: 7a9758cf-2551-4bc1-ba97-1d4924331a32)
  console.log("Deleting duplicate Founder...");
  await client.delete("7a9758cf-2551-4bc1-ba97-1d4924331a32").catch(e => console.log("Already deleted or not found"));
  
  // 2. Delete the duplicate Creative Director (id: 86593c2c-e0e6-4b78-a6d8-4225cf8279ad)
  console.log("Deleting duplicate Creative Director...");
  await client.delete("86593c2c-e0e6-4b78-a6d8-4225cf8279ad").catch(e => console.log("Already deleted or not found"));

  // 3. Set all remaining team members with category == null to 'coreTeam'
  console.log("Patching remaining team members to have category: 'coreTeam'...");
  
  const docsToPatch = await client.fetch(`*[_type == "teamMember" && category == null] { _id }`);
  
  for (const doc of docsToPatch) {
    console.log(`Patching ${doc._id}...`);
    await client.patch(doc._id).set({ category: 'coreTeam' }).commit();
  }
  
  console.log("Cleanup complete!");
}

cleanup().catch(console.error);
