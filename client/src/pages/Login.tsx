/**
 * SOOZIP 관리자센터 - 로그인 페이지
 * Design: Dark Command Center
 * - 좌측: 브랜드 비주얼 패널 (딥 다크 + 레드 포인트)
 * - 우측: 로그인 폼
 */
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock, User, ExternalLink } from 'lucide-react';

const SOOZIP_RED = '#E8341C';

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!id.trim() || !password.trim()) {
      setError('아이디와 비밀번호를 입력해 주세요.');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const ok = login(id, password);
    setLoading(false);
    if (ok) {
      toast.success('관리자센터에 로그인되었습니다.');
      setLocation('/');
    } else {
      setError('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#F4F5F7' }}>
      {/* ── 좌측 브랜드 패널 ── */}
      <div
        className="hidden lg:flex lg:w-[480px] xl:w-[560px] flex-col justify-between p-12 relative overflow-hidden shrink-0"
        style={{ background: '#1C1C28' }}
      >
        {/* 배경 장식 */}
        <div
          className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10"
          style={{ background: SOOZIP_RED, filter: 'blur(80px)', transform: 'translate(30%, -30%)' }}
        />
        <div
          className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-5"
          style={{ background: SOOZIP_RED, filter: 'blur(60px)', transform: 'translate(-30%, 30%)' }}
        />

        {/* 로고 */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white text-xl"
              style={{ background: SOOZIP_RED }}
            >
              S
            </div>
            <div>
              <div className="text-white font-black text-2xl tracking-tight">SOOZIP</div>
              <div className="text-xs font-bold tracking-[0.3em]" style={{ color: SOOZIP_RED }}>
                ADMIN CENTER
              </div>
            </div>
          </div>
        </div>

        {/* 중앙 텍스트 */}
        <div className="relative z-10 space-y-6">
          <div>
            <h2 className="text-4xl font-black text-white leading-tight mb-3">
              수집 플랫폼<br />
              <span style={{ color: SOOZIP_RED }}>관리자센터</span>
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
              입점 브랜드 상품 검수, 주문 관리, 정산, 공지 등<br />
              플랫폼 전반을 통합 관리합니다.
            </p>
          </div>

          {/* 기능 목록 */}
          <div className="space-y-3">
            {[
              '상품 검수 승인/불가 처리',
              '파트너 브랜드 관리',
              '주문 및 클레임 처리',
              '정산 관리',
              '공지사항 발송',
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: SOOZIP_RED }} />
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 링크 */}
        <div className="relative z-10 flex gap-4">
          <a
            href="https://soozipmall-xb7s4bud.manus.space/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: 'rgba(255,255,255,0.35)' }}
          >
            <ExternalLink size={11} />
            쇼핑몰
          </a>
          <a
            href="https://soozip-partner-yjiur5m2.manus.space/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: 'rgba(255,255,255,0.35)' }}
          >
            <ExternalLink size={11} />
            파트너센터
          </a>
        </div>
      </div>

      {/* ── 우측 로그인 폼 ── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* 모바일 로고 */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-lg"
              style={{ background: SOOZIP_RED }}
            >
              S
            </div>
            <div>
              <div className="font-black text-xl text-gray-900">SOOZIP</div>
              <div className="text-xs font-bold tracking-widest" style={{ color: SOOZIP_RED }}>ADMIN CENTER</div>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-black text-gray-900">관리자 로그인</h1>
            <p className="text-sm text-gray-500 mt-1">관리자 계정으로 로그인하세요.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 아이디 */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                관리자 ID
              </label>
              <div className="relative">
                <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={id}
                  onChange={e => setId(e.target.value)}
                  placeholder="아이디 입력"
                  autoComplete="username"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 transition-all"
                  style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
                />
              </div>
            </div>

            {/* 비밀번호 */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                비밀번호
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="비밀번호 입력"
                  autoComplete="current-password"
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 transition-all"
                  style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="text-xs text-red-500 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {/* 로그인 버튼 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60 mt-2"
              style={{ background: SOOZIP_RED }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  로그인 중...
                </span>
              ) : '로그인'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2026 SOOZIP. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
