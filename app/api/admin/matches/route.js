import { NextResponse } from 'next/server';
import { createMatch, getMatches, getVotesByMatchId } from '@/lib/sheets';
import { getSession } from '@/lib/auth';
import { parseKST } from '@/lib/dateUtil';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const matches = await getMatches();
    const now = new Date().getTime();

    const formattedMatches = await Promise.all(matches.map(async (m) => {
      const matchStart = parseKST(m.startAt);
      const matchEnd = parseKST(m.endAt);

      const isOngoing = m.active && now >= matchStart && now <= matchEnd;
      const isEnded = now > matchEnd || !m.active;

      const votes = await getVotesByMatchId(m.id);
      const voteA = votes.filter(v => v.choice === 'A').length;
      const voteB = votes.filter(v => v.choice === 'B').length;

      return {
        ...m,
        isOngoing,
        isEnded,
        parsedStart: matchStart,
        parsedEnd: matchEnd,
        voteA,
        voteB,
        totalVotes: votes.length
      };
    }));

    return NextResponse.json({ matches: formattedMatches.reverse() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch admin matches' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { title, optionA, optionB, startAt, endAt } = body;

    if (!title || !optionA || !optionB || !startAt || !endAt) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const id = Date.now().toString();
    await createMatch({ id, title, optionA, optionB, startAt, endAt });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create match' }, { status: 500 });
  }
}
