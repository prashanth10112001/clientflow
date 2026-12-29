import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';

const db_url = process.env.DATABASE_URL;

if(!db_url){
    throw new Error("DATABASE URL is missing!!!");
}

export const db = drizzle(db_url);
