import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function openDb() {
  if (!db) {
    db = await open({
      filename: path.join(process.cwd(), 'database.sqlite'),
      driver: sqlite3.Database
    });
  }
  return db;
}

export async function initDb() {
  const db = await openDb();
  
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT CHECK(role IN ('customer', 'provider')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      price DECIMAL NOT NULL,
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY (provider_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      status TEXT CHECK(status IN ('Requested', 'Accepted', 'Rejected', 'Completed')) DEFAULT 'Requested',
      FOREIGN KEY (customer_id) REFERENCES users(id),
      FOREIGN KEY (service_id) REFERENCES services(id),
      FOREIGN KEY (provider_id) REFERENCES users(id)
    );
  `);

  const existingUsers = await db.all('SELECT * FROM users');
  if (existingUsers.length === 0) {
    await db.run('INSERT INTO users (name, email, role) VALUES (?, ?, ?)', ['Alice Customer', 'alice@example.com', 'customer']);
    await db.run('INSERT INTO users (name, email, role) VALUES (?, ?, ?)', ['Bob Provider', 'bob@example.com', 'provider']);
    
    // Insert Mock Services for Bob (id: 2)
    await db.run('INSERT INTO services (provider_id, type, price) VALUES (?, ?, ?)', [2, 'Plumbing Repair', 50.0]);
    await db.run('INSERT INTO services (provider_id, type, price) VALUES (?, ?, ?)', [2, 'Electrician - Wiring', 75.50]);
    await db.run('INSERT INTO services (provider_id, type, price) VALUES (?, ?, ?)', [2, 'Home Cleaning', 100.0]);
  }
}
