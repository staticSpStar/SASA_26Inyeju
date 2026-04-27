import Image from "next/image";
import MatchList from "./components/MatchList";

export default function Home() {
  return (
    <div className="flex flex-col gap-8 md:gap-12 py-8 md:py-12 px-4 md:px-0">
      <header className="text-center flex flex-col items-center">
        <div className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1 rounded-full text-sm font-extrabold mb-4 shadow-sm">
          🔥 투표 진행 중
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-400 pb-2 drop-shadow-sm">
          복면가왕(가칭) 관객 투표
        </h1>
        <p className="text-base md:text-xl text-slate-200 mt-4 break-keep max-w-xl font-medium">
          학교 계정(sasa.hs.kr)로 로그인 한 후 투표하세요!
        </p>
      </header>

      <section>
        <MatchList />
      </section>
    </div>
  );
}
