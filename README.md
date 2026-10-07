# PBH Web

This is the main web application for PurpleBlue House.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Environment Variables

Create a `.env.local` file in the root directory based on `.env.example` (if available) and include the following:

- `SANITY_TOKEN`: Your Sanity API token.
- `RESEND_API_KEY`: API key for sending emails.
- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for backend operations).

## Linting

ESLint has been added to the project. To check for issues, run:
```bash
npx eslint .
```

## Testing

Playwright and Puppeteer are included in the devDependencies for end-to-end testing. You can create a `tests/` directory to write and run your test suites.
