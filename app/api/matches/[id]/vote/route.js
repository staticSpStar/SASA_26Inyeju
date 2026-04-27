import { NextResponse } from 'next/server';
import { getMatches, castVote } from '@/lib/sheets';
import { getSession } from '@/lib/auth';
import { parseKST } from '@/lib/dateUtil';

export async function POST(request, { params }) {
  try {
    const session = await getSession();
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Next.js 15+ 에서는 params가 Promise이므로 await를 해야 합니다.
    const { id: matchId } = await params;

    const body = await request.json();
    const { choice } = body; // 'A' or 'B'

    if (!choice || (choice !== 'A' && choice !== 'B')) {
      return NextResponse.json({ error: 'Invalid choice' }, { status: 400 });
    }

    const matches = await getMatches();
    const match = matches.find(m => String(m.id).trim() === String(matchId).trim());

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    const now = new Date().getTime();

    // 한국 시간대 기준으로 정확히 파싱한 timestamp
    const matchStart = parseKST(match.startAt);
    const matchEnd = parseKST(match.endAt);

    if (!match.active || now < matchStart || now > matchEnd) {
      return NextResponse.json({ error: 'Voting is not active for this match' }, { status: 400 });
    }

    await castVote(matchId, session.user.email, choice);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error.message === 'Already voted') {
      return NextResponse.json({ error: 'You have already voted' }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Failed to cast vote' }, { status: 500 });
  }
}
