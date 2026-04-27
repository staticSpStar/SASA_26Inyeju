'use client';

import { signIn, signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

export default function NavBar() {
  const { data: session } = useSession();

  return (
    <nav className="flex items-center justify-between p-4 sm:px-8 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200/60 shadow-sm shadow-slate-100/50">
      <Link href="/" className="text-xl md:text-2xl font-extrabold tracking-tight text-indigo-600 hover:text-indigo-700 transition-colors">
        🎤 복면가왕(가칭)
      </Link>

      <div className="flex items-center gap-3 md:gap-5">
        {session ? (
          <>
            <span className="text-sm font-medium text-slate-600 hidden sm:inline-block">
              <span className="text-slate-900 font-bold">{session.user?.name}</span> 님
            </span>
            {session.user?.role === 'admin' && (
              <Link href="/admin" className="text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-full text-sm font-bold transition-all">
                관리자
              </Link>
            )}
            <button
              onClick={() => signOut()}
              className="px-4 py-2 text-sm font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 rounded-full transition-all active:scale-95"
            >
              로그아웃
            </button>
          </>
        ) : (
          <button
            onClick={() => signIn('google')}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold shadow-md shadow-indigo-200 transition-all active:scale-95 flex items-center gap-2"
          >
            Google 로그인
          </button>
        )}
      </div>
    </nav>
  );
}
