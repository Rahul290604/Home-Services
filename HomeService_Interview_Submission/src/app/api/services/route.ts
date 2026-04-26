import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await openDb();
    const services = await db.all(`
      SELECT s.*, u.name as provider_name 
      FROM services s 
      JOIN users u ON s.provider_id = u.id
      WHERE s.is_active = 1
    `);
    return NextResponse.json(services);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}
