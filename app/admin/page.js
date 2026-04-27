'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [adminMatches, setAdminMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [isResultRevealed, setIsResultRevealed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const [form, setForm] = useState({
    title: '',
    optionA: '',
    optionB: '',
    startAt: '',
    endAt: '',
  });

  const fetchAdminMatches = async () => {
    try {
      setLoadingMatches(true);
      const res = await fetch('/api/admin/matches');
      const data = await res.json();
      if (res.ok) setAdminMatches(data.matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    if (session?.user?.role === 'admin') {
      fetchAdminMatches();
    }
  }, [session]);

  const setStartToNow = () => {
    // 현재 KST 시간을 YYYY-MM-DDThh:mm 형식으로 구하기
    const now = new Date();
    // 타임존 오프셋을 직접 보정하여 로컬 ISO 문자열 생성
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(now - offset)).toISOString().slice(0, 16);

    setForm(prev => ({ ...prev, startAt: localISOTime }));
  };

  if (status === 'loading') return <div>Loading...</div>;

  if (!session || session.user?.role !== 'admin') {
    return (
      <div className="text-center py-12 text-red-500 font-bold">
        접근 권한이 없습니다. 관리자 계정으로 로그인해주세요.
      </div>
    );
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 입력받은 로컬 시간을 시트에 일관성 있게 저장하기 위해 강제 포맷팅 처리
      // datetime-local 은 'YYYY-MM-DDTHH:mm' 형태이므로 16글자로 유지
      const rawStartAt = String(form.startAt).substring(0, 16);
      const rawEndAt = String(form.endAt).substring(0, 16);

      const res = await fetch('/api/admin/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          // 입력한 로컬 시간 그대로 사용
          startAt: rawStartAt,
          endAt: rawEndAt,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('대결이 성공적으로 생성되었습니다!');
        setForm({ title: '', optionA: '', optionB: '', startAt: '', endAt: '' });
        fetchAdminMatches();
      } else {
        alert(data.error || '생성 실패');
      }
    } catch (error) {
      alert('오류가 발생했습니다.');
    }
  };

  const handleDelete = async (matchId) => {
    if (!confirm('정말로 이 대결을 삭제하시겠습니까? (시트 데이터가 지워집니다)')) return;
    try {
      const res = await fetch(`/api/admin/matches/${matchId}`, { method: 'DELETE' });
      if (res.ok) {
        alert('삭제되었습니다.');
        fetchAdminMatches();
      } else {
        alert('삭제 실패');
      }
    } catch (err) {
      alert('오류 발생');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 md:py-12 px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
          <h1 className="text-xl font-black mb-6 text-slate-800 flex items-center gap-2">
            <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm">✨</span>
            새로운 대결 생성
          </h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">대결 제목</label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full border-2 border-slate-100 p-3 rounded-2xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium text-slate-800 placeholder-slate-400"
                placeholder="예: 1학년 노래 대결 결승전"
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-bold text-blue-600 mb-1.5">1번 이름</label>
                <input
                  type="text"
                  name="optionA"
                  required
                  value={form.optionA}
                  onChange={handleChange}
                  className="w-full border-2 border-blue-50 bg-blue-50/30 p-3 rounded-2xl focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-medium text-slate-800 placeholder-blue-300"
                  placeholder="참가자 A"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-bold text-rose-600 mb-1.5">2번 이름</label>
                <input
                  type="text"
                  name="optionB"
                  required
                  value={form.optionB}
                  onChange={handleChange}
                  className="w-full border-2 border-rose-50 bg-rose-50/30 p-3 rounded-2xl focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none transition-all font-medium text-slate-800 placeholder-rose-300"
                  placeholder="참가자 B"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-sm font-bold text-slate-700">시작 시간</label>
                  <button
                    type="button"
                    onClick={setStartToNow}
                    className="text-xs bg-white text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-50 font-bold border border-indigo-100 shadow-sm transition-all"
                  >
                    ⚡ 지금부터 시작
                  </button>
                </div>
                <input
                  type="datetime-local"
                  name="startAt"
                  required
                  value={form.startAt}
                  onChange={handleChange}
                  className="w-full border-2 border-white bg-white p-2.5 rounded-xl outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all font-medium text-sm text-slate-700"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">종료 시간</label>
                <input
                  type="datetime-local"
                  name="endAt"
                  required
                  value={form.endAt}
                  onChange={handleChange}
                  className="w-full border-2 border-white bg-white p-2.5 rounded-xl outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all font-medium text-sm text-slate-700"
                />
              </div>
            </div>

            <button type="submit" className="mt-2 bg-slate-800 text-white font-extrabold py-3.5 rounded-2xl hover:bg-slate-900 active:scale-95 transition-all shadow-md">
              대결 생성하기
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <span className="bg-rose-100 text-rose-600 w-8 h-8 rounded-full flex items-center justify-center text-sm">📊</span>
            대결 관리 및 결과
          </h1>
          <button
            onClick={fetchAdminMatches}
            className="text-sm font-bold text-slate-500 bg-white border border-slate-200 px-4 py-1.5 rounded-full hover:bg-slate-50 active:scale-95 transition-all shadow-sm"
          >
            새로고침 ↻
          </button>
        </div>

        {loadingMatches ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm gap-4">
             <div className="w-10 h-10 border-4 border-slate-100 border-t-slate-400 rounded-full animate-spin"></div>
             <div className="text-slate-400 font-bold">목록을 불러오는 중입니다...</div>
          </div>
        ) : adminMatches.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm text-slate-400 font-medium">생성된 대결이 없습니다.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[800px] overflow-y-auto px-1 pb-4">
            {adminMatches.map((m) => {
              return (
                <div
                  key={m.id}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer relative group overflow-hidden"
                  onClick={() => {
                    setSelectedMatch(m);
                    setIsResultRevealed(false);
                    setIsAnimating(false);
                  }}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-50/50 transition-colors"></div>

                  <div className="flex justify-between items-start relative z-10 mb-4">
                    <div className="pr-12 w-full">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          m.isEnded ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {m.isEnded ? 'END' : m.isOngoing ? 'ON AIR' : 'WAIT'}
                        </span>
                      </div>
                      <h2 className="font-extrabold text-lg text-slate-800 truncate">{m.title}</h2>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(m.id);
                      }}
                      className="absolute top-0 right-0 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 w-8 h-8 flex items-center justify-center rounded-full transition-all"
                      title="삭제하기"
                    >
                      🗑️
                    </button>
                  </div>

                  <div className="flex justify-between items-center text-sm font-black text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-100/80 relative z-10 group-hover:bg-indigo-50/30 transition-colors">
                    <span className="text-blue-600 w-[40%] truncate">{m.optionA}</span>
                    <span className="mx-2 text-slate-300 w-[20%] text-center text-xs italic">vs</span>
                    <span className="text-rose-600 w-[40%] text-right truncate">{m.optionB}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black transition-all duration-300"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="w-full max-w-2xl p-6 sm:p-10 relative transform transition-all cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (!isResultRevealed && !isAnimating) {
                setIsAnimating(true);
                // 약 1초 동안 긴장감 애니메이션 동작 후 결과 공개
                setTimeout(() => {
                  setIsAnimating(false);
                  setIsResultRevealed(true);
                }, 2500);
              }
            }}
          >
            <button
              className="absolute top-0 right-0 text-slate-400 hover:text-slate-800 text-3xl font-bold w-12 h-12 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedMatch(null);
              }}
            >
              &times;
            </button>

            <div className="text-center mb-12 pt-4">
              {/*<div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold mb-6 border ${*/}
              {/*  selectedMatch.isEnded ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-rose-50 text-rose-600 border-rose-100'*/}
              {/*}`}>*/}
                {/*<span className={`w-1.5 h-1.5 rounded-full ${selectedMatch.isEnded ? 'bg-slate-400' : 'bg-rose-500 animate-pulse'}`}></span>*/}
                {/*{selectedMatch.isEnded ? '투표 종료됨' : selectedMatch.isOngoing ? '실시간 투표 진행 중' : '시작 대기 중'}*/}
              {/*</div>*/}
              <h2 className="text-2xl sm:text-4xl font-black text-slate-200 tracking-tight leading-tight px-4">{selectedMatch.title}</h2>
              <div className="mt-4 text-sm font-bold text-indigo-600 bg-indigo-50 w-fit mx-auto px-4 py-1.5 rounded-full fade-in">
                총 투표 참여 : {selectedMatch.totalVotes}명
              </div>
            </div>

            <div className="flex justify-between items-center text-xl sm:text-2xl font-black mb-8 px-2 sm:px-6">
              <span className="text-blue-600 w-2/5 text-center bg-white rounded-2xl truncate">{selectedMatch.optionA}</span>
              <span className="text-slate-200 w-1/5 text-center italic text-lg sm:text-xl">VS</span>
              <span className="text-rose-600 w-2/5 text-center bg-white rounded-2xl truncate">{selectedMatch.optionB}</span>
            </div>

            <div className="relative h-24 sm:h-28 bg-slate-50 rounded-[2rem] overflow-hidden flex justify-between shadow-[inset_0_2px_8px_rgb(0,0,0,0.04)] border border-slate-100 group">
              {!isResultRevealed && !isAnimating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 text-white z-20 transition-colors hover:bg-slate-700">
                  <span className="text-3xl mb-2 opacity-50"></span>
                  <span className="font-bold text-sm sm:text-lg tracking-wide bg-gradient-to-r from-slate-200 to-white bg-clip-text text-transparent">결과 확인하기</span>
                </div>
              ) : null}

              {(() => {
                const pctA = selectedMatch.totalVotes > 0 ? Math.round((selectedMatch.voteA / selectedMatch.totalVotes) * 100) : 50;
                const pctB = selectedMatch.totalVotes > 0 ? Math.round((selectedMatch.voteB / selectedMatch.totalVotes) * 100) : 50;

                // 애니메이션 동작 시 inline style의 width를 직접 무시하게 하고, 커스텀 css animation 클래스(`animate-[...]`)를 적용합니다.
                const widthStyleA = isAnimating ? {} : { width: isResultRevealed ? `${pctA}%` : '0%' };
                const widthStyleB = isAnimating ? {} : { width: isResultRevealed ? `${pctB}%` : '0%' };

                return (
                  <>
                    {/* A팀 바 (왼쪽에서 시작) */}
                    <div
                        style={{
                          ...widthStyleA,
                          '--final-width': `${pctA}%`,
                        }}
                        className={`bg-gradient-to-br from-blue-500 to-blue-600 h-full flex flex-col items-center justify-center text-white relative z-10 transition-all ease-out ${
                            isAnimating
                                ? 'animate-[bounce-width_2.5s_ease-in-out_infinite]'
                                : 'duration-[3000ms]'
                        }`}
                    >
                      <div className="absolute inset-0 bg-white/10 w-1/2 skew-x-12 -translate-x-full animate-[shimmer_2s_infinite]"></div>
                      {isResultRevealed && pctA > 0 && (
                         <div className="text-center px-1 z-10 drop-shadow-md fade-in">
                           <div className="font-black text-2xl sm:text-3xl">{pctA}%</div>
                           <div className="text-xs sm:text-sm font-bold opacity-90">{selectedMatch.voteA}표</div>
                         </div>
                      )}
                    </div>

                    {/* 중앙 선이나 막음 처리용 (시각적 구분) - 애니메이션 시 더욱 역동적 */}
                    {/*{isAnimating && (*/}
                    {/*  <div className="absolute left-1/2 top-0 bottom-0 w-2 bg-white z-10 -translate-x-1/2 animate-[pulse_0.4s_infinite]"></div>*/}
                    {/*)}*/}

                    {/* B팀 바 (오른쪽에서 시작) */}
                    <div
                        style={{
                          ...widthStyleB,
                          '--final-width': `${pctB}%`,
                        }}
                        className={`bg-gradient-to-bl from-rose-500 to-rose-600 h-full flex flex-col items-center justify-center text-white relative z-10 transition-all ease-out ${
                            isAnimating
                                ? 'animate-[bounce-width-reverse_2.5s_ease-in-out_infinite]'
                                : 'duration-[3000ms]'
                        }`}
                    >
                       <div className="absolute inset-0 bg-white/10 w-1/2 -skew-x-12 translate-x-[200%] animate-[shimmer_2s_infinite_0.5s]"></div>
                      {isResultRevealed && pctB > 0 && (
                         <div className="text-center px-1 z-10 drop-shadow-md fade-in">
                           <div className="font-black text-2xl sm:text-3xl">{pctB}%</div>
                           <div className="text-xs sm:text-sm font-bold opacity-90">{selectedMatch.voteB}표</div>
                         </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>

            {!isResultRevealed && !isAnimating && (
              <div className="text-center text-slate-400 font-medium text-xs mt-6">
                👆 클릭하면 결과가 집계됩니다
              </div>
            )}
            {isAnimating && (
              <div className="text-center text-indigo-500 font-extrabold text-sm mt-6 animate-[bounce_3s_infinite]">
                집계 중...
              </div>
            )}
            {!isAnimating && (
                <div className="text-center text-indigo-500 font-extrabold text-sm mt-6 animate-[bounce_3s_infinite]">
                  투표 결과
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
