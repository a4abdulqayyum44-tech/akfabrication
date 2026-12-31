import mysql from 'mysql2/promise';
import { dbConfig, dbName } from './config.js';

export const pool = mysql.createPool({ ...dbConfig, database: dbName, connectionLimit: 10 });

export async function query(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

export async function transaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// Content is stored as JSON text, because older MariaDB (XAMPP) has no JSON type.
export const parseJson = (value) => JSON.parse(value);
