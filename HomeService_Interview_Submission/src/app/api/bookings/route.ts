import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');

    if (!userId || !role) {
      return NextResponse.json({ error: 'Missing userId or role' }, { status: 400 });
    }

    const db = await openDb();
    const query = role === 'customer' 
      ? `SELECT b.*, s.type as service_type, s.price, u.name as provider_name 
         FROM bookings b
         JOIN services s ON b.service_id = s.id
         JOIN users u ON b.provider_id = u.id
         WHERE b.customer_id = ?
         ORDER BY b.start_time DESC`
      : `SELECT b.*, s.type as service_type, u.name as customer_name
         FROM bookings b
         JOIN services s ON b.service_id = s.id
         JOIN users u ON b.customer_id = u.id
         WHERE b.provider_id = ?
         ORDER BY b.start_time DESC`;

    const bookings = await db.all(query, [userId]);
    return NextResponse.json(bookings);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let db;
  try {
    const body = await request.json();
    const { customer_id, service_id, provider_id, start_time, end_time } = body;

    db = await openDb();
    
    // Begin transaction for safety against double-bookings
    await db.run('BEGIN TRANSACTION');

    const overlapQuery = `
      SELECT 1 FROM bookings 
      WHERE provider_id = ? 
      AND status IN ('Requested', 'Accepted')
      AND start_time < ? 
      AND end_time > ?
    `;
    const conflicts = await db.all(overlapQuery, [provider_id, end_time, start_time]);

    if (conflicts.length > 0) {
      await db.run('ROLLBACK');
      return NextResponse.json({ error: 'Time slot is already booked or requested for this provider.' }, { status: 409 });
    }

    const result = await db.run(
      `INSERT INTO bookings (customer_id, service_id, provider_id, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, 'Requested')`,
      [customer_id, service_id, provider_id, start_time, end_time]
    );

    await db.run('COMMIT');

    return NextResponse.json({ success: true, bookingId: result.lastID });
  } catch (error) {
    console.error(error);
    if (db) {
      try { await db.run('ROLLBACK'); } catch(e) {}
    }
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
