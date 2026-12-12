import { defineConfig } from 'drizzle-kit'

// `npm run db:generate --workspace api` compares schema.ts with the last migration
// and writes the SQL for whatever changed.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './migrations',
})
