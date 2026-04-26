import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function PUT(request: Request, context: any) {
  try {
    const params = await context.params;
    const { id } = params;
    
    const body = await request.json();
    const { status } = body;

    const db = await openDb();
    if (!['Accepted', 'Rejected', 'Completed'].includes(status)) {
       return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    await db.run('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}
