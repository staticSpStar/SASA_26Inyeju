'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function MatchList() {
  const { data: session } = useSession();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    try {
      const res = await fetch('/api/matches');
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (error) {
      console.error('Failed to fetch matches', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleVote = async (matchId, choice) => {
    if (!session) {
      alert('로그인이 필요합니다!');
      return;
    }

    // 투표 재차 묻는 확인 알림 제거

    try {
      const res = await fetch(`/api/matches/${matchId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice })
      });
      const data = await res.json();

      if (res.ok) {
        alert('투표가 완료되었습니다!');
        fetchMatches(); // 상태 갱신
      } else {
        alert(data.error || '투표에 실패했습니다.');
      }
    } catch (error) {
      alert('오류가 발생했습니다.');
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <div className="text-slate-500 font-bold animate-pulse">대기열 불러오는 중...</div>
    </div>
  );
  if (matches.length === 0) return (
    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
      <span className="text-6xl mb-4 opacity-70">🎧</span>
      <h3 className="text-xl md:text-2xl font-bold text-slate-700">진행 중인 투표가 없습니다.</h3>
      <p className="text-slate-400 mt-2 font-medium"></p>
    </div>
  );

  return (
    <div className="flex flex-col gap-10">
      {matches.map(m => {
        // 서버에서 이미 한국시간 기준으로 넘겨준 epoch timestamp 사용
        const startStr = m.parsedStart ? m.parsedStart : m.startAt;
        const endStr = m.parsedEnd ? m.parsedEnd : m.endAt;

        // --- 디버깅용 콘솔 출력 ---
        const now = Date.now();
        console.log(`[Debug] 대결 제목: ${m.title} (ID: ${m.id})`);
        console.log(` - 현재 클라이언트 시간: ${new Date(now).toLocaleString()} (Timestamp: ${now})`);
        console.log(` - 대결 시작 시간: ${new Date(startStr).toLocaleString()} (Timestamp: ${startStr})`);
        console.log(` - 대결 종료 시간: ${new Date(endStr).toLocaleString()} (Timestamp: ${endStr})`);
        console.log(` - 서버 판정 (isOngoing): ${m.isOngoing}, (isEnded): ${m.isEnded}`);
        console.log(` - 클라이언트 단순 비교 (시작<=현재<=종료): ${now >= startStr && now <= endStr}`);
        console.log(`--------------------------------------------------`);

        return (
        <div key={m.id} className="border border-slate-100 rounded-[2rem] p-6 md:p-10 shadow-lg shadow-slate-200/40 bg-white ring-1 ring-slate-900/5 relative overflow-hidden">
          {/* Ongoing Badge */}
          {m.isOngoing && (
            <div className="absolute top-4 left-4 md:top-6 md:left-6 flex items-center gap-2 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-100 text-rose-600 font-bold text-xs shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              ON AIR
            </div>
          )}

          <h2 className="text-2xl md:text-3xl font-black text-center mb-3 tracking-tight text-slate-800 pt-6 md:pt-2">{m.title}</h2>
          <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-slate-500 font-medium mb-10 bg-slate-50 w-fit mx-auto px-4 py-2 rounded-full border border-slate-100">
            <span className="opacity-70">🕒</span>
            <span>{new Date(startStr).toLocaleString()}</span>
            <span className="text-slate-300">~</span>
            <span>{new Date(endStr).toLocaleString()}</span>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-stretch md:items-center gap-4 md:gap-8 max-w-3xl mx-auto">
            <div className="flex flex-col items-center justify-between gap-6 p-6 md:p-8 rounded-3xl w-full md:w-5/12 bg-gradient-to-b from-blue-50/50 to-blue-100/30 border border-blue-100/50 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-all duration-300 hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 blur-3xl rounded-full opacity-20 -translate-y-1/2 translate-x-1/2 group-hover:opacity-40 transition-opacity"></div>
              <span className="text-xl md:text-2xl font-black truncate w-full text-center px-2 text-slate-800 drop-shadow-sm z-10">{m.optionA}</span>
              <button
                onClick={() => handleVote(m.id, 'A')}
                disabled={!m.isOngoing || m.hasVoted}
                className={`w-full px-8 py-3.5 rounded-full font-extrabold text-lg md:text-xl transition-all z-10 outline-none focus:ring-4 focus:ring-blue-200 ${
                  m.votedChoice === 'A' 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-200 scale-105 ring-2 ring-blue-400 ring-offset-2 ring-offset-white' 
                    : m.hasVoted || !m.isOngoing
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                      : 'bg-white text-blue-600 hover:bg-blue-600 hover:text-white border-2 border-blue-500 shadow-md hover:shadow-blue-200 active:scale-95'
                }`}
              >
                {m.votedChoice === 'A' ? '💙 투표 완료' : 'A 투표하기'}
              </button>
            </div>

            <div className="flex items-center justify-center text-4xl md:text-5xl font-black text-slate-200 py-2 md:py-0 w-full md:w-2/12 tracking-tighter italic">
              VS
            </div>

            <div className="flex flex-col items-center justify-between gap-6 p-6 md:p-8 rounded-3xl w-full md:w-5/12 bg-gradient-to-b from-rose-50/50 to-rose-100/30 border border-rose-100/50 shadow-sm relative overflow-hidden group hover:border-rose-200 transition-all duration-300 hover:-translate-y-1">
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-200 blur-3xl rounded-full opacity-20 translate-y-1/2 -translate-x-1/2 group-hover:opacity-40 transition-opacity"></div>
              <span className="text-xl md:text-2xl font-black truncate w-full text-center px-2 text-slate-800 drop-shadow-sm z-10">{m.optionB}</span>
              <button
                onClick={() => handleVote(m.id, 'B')}
                disabled={!m.isOngoing || m.hasVoted}
                className={`w-full px-8 py-3.5 rounded-full font-extrabold text-lg md:text-xl transition-all z-10 outline-none focus:ring-4 focus:ring-rose-200 ${
                  m.votedChoice === 'B' 
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-xl shadow-rose-200 scale-105 ring-2 ring-rose-400 ring-offset-2 ring-offset-white' 
                    : m.hasVoted || !m.isOngoing
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                      : 'bg-white text-rose-600 hover:bg-rose-600 hover:text-white border-2 border-rose-500 shadow-md hover:shadow-rose-200 active:scale-95'
                }`}
              >
                {m.votedChoice === 'B' ? '❤️ 투표 완료' : 'B 투표하기'}
              </button>
            </div>
          </div>

          {!m.isOngoing && (
            <p className={`text-center mt-8 font-bold py-3 rounded-2xl break-keep w-fit mx-auto px-6 border ${
              m.isEnded ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-amber-50 text-amber-600 border-amber-200'
            }`}>
              {m.isEnded ? '🔒 이미 종료된 투표입니다.' : '⛔ 아직 투표 시간이 아닙니다.'}
            </p>
          )}
        </div>
      )})}
    </div>
  );
}
