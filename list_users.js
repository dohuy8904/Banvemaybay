import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.join(process.cwd(), 'airpass.db'));
const users = db.prepare('SELECT id, email, name, role FROM users').all();
console.log('Current Users:', JSON.stringify(users, null, 2));
