import { NextResponse } from 'next/server';
import { getMatches, getVotesByMatchId } from '@/lib/sheets';
import { getSession } from '@/lib/auth';
import { parseKST } from '@/lib/dateUtil';

export async function GET() {
  try {
    const session = await getSession();
    const matches = await getMatches();

    // 현재 시간과 대결 기간 비교

    // 서버 현재 로컬 타임 계산
    // 서버가 다른 타임존(예: UTC)에 있을 수 있으므로 KST 기준의 타임스탬프를 얻는 것은 new Date().getTime() 로 충분합니다.
    // (Date.getTime()은 타임존 무관하게 절대적인 epoch 시간을 반환)
    const now = new Date().getTime();

    const formattedMatches = await Promise.all(matches.map(async (m) => {
      // 로컬 시간 문자열(YYYY-MM-DDThh:mm 등)을 KST 기준으로 파싱
      const matchStart = parseKST(m.startAt);
      const matchEnd = parseKST(m.endAt);

      const isOngoing = m.active && now >= matchStart && now <= matchEnd;
      const isEnded = now > matchEnd || !m.active;

      let hasVoted = false;
      let votedChoice = null;

      if (session?.user?.email) {
        const votes = await getVotesByMatchId(m.id);
        const myVote = votes.find(v => v.userEmail === session.user.email);
        if (myVote) {
          hasVoted = true;
          votedChoice = myVote.choice;
        }
      }

      return { ...m, isOngoing, isEnded, hasVoted, votedChoice, parsedStart: matchStart, parsedEnd: matchEnd };
    }));

    // 종료되지 않은 투표(진행 중이거나 대기 중)만 필터링하여 반환
    const activeMatches = formattedMatches.filter(m => !m.isEnded);

    return NextResponse.json({ matches: activeMatches });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }
}
