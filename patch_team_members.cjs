const sanityClient = require('@sanity/client');
const client = sanityClient.createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
  token: process.env.SANITY_API_TOKEN // We need to run this from PBH_WEB so it uses the right token or we can just fetch it from the legacy_site / API if we have access. Wait, the MCP tool has the token!
});
