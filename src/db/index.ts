import 'dotenv/config';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.ts';

declare global {
  var _mysqlPool: mysql.Pool | undefined;
}

export const createPool = () => {
  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: process.env['SQL_HOST'] || '127.0.0.1',
      port: Number(process.env['SQL_PORT'] || 3306),
      user: process.env['SQL_USER'] || 'root',
      password: process.env['SQL_PASSWORD'] ?? '',
      database: process.env['SQL_DB_NAME'] || 'civictrack',
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 15000,
    });
  }
  return global._mysqlPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema, mode: 'default' });
