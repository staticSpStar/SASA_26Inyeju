import { NextResponse } from 'next/server';
import { deleteMatch } from '@/lib/sheets';
import { getSession } from '@/lib/auth';

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Next.js 15+ 에서는 params가 Promise이므로 await 필요
    const { id: matchId } = await params;

    if (!matchId) {
      return NextResponse.json({ error: 'Match ID is required' }, { status: 400 });
    }

    await deleteMatch(matchId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to delete match' }, { status: 500 });
  }
}
