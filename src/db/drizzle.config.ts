import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config({ override: false });

const host = process.env['SQL_HOST'] || '127.0.0.1';
const port = Number(process.env['SQL_PORT'] || 3306);
const database = process.env['SQL_DB_NAME'] || 'civictrack';
const user = process.env['SQL_ADMIN_USER'] || process.env['SQL_USER'] || 'root';
const password = process.env['SQL_ADMIN_PASSWORD'] ?? process.env['SQL_PASSWORD'] ?? '';

const auth = password
  ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
  : encodeURIComponent(user);

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    url: `mysql://${auth}@${host}:${port}/${database}`,
  },
  verbose: true,
});
