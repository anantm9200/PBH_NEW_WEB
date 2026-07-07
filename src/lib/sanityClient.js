import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: '5nzj8z3i',
  dataset: 'production',
  apiVersion: '2024-05-27',
  // Keep false: apicdn.sanity.io (used when true) fails CORS in this project's
  // current Sanity CORS config, breaking every query. Only flip this once
  // apicdn.sanity.io is added as an allowed origin in manage.sanity.io.
  useCdn: false,
});
