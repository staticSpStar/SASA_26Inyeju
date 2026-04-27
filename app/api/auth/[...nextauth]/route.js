import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const allowedDomain = process.env.SCHOOL_DOMAIN;
      if (allowedDomain && allowedDomain.trim() !== '') {
        if (!profile?.email?.endsWith(`@${allowedDomain}`)) {
          return false; // 허용되지 않은 도메인 로그인 차단
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = 'user';
        const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim());
        if (adminEmails.includes(user.email)) {
          token.role = 'admin';
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login', // 선택: 로그인 페이지를 커스텀한다면 추가
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
