/**
 * SOOZIP 관리자센터 - 공지 등록
 */
import { useState } from 'react';
import { useLocation } from 'wouter';
import { toast } from 'sonner';
import { ArrowLeft, Save, Eye } from 'lucide-react';

const SOOZIP_RED = '#E8341C';

export default function NoticeCreate() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({
    title: '',
    content: '',
    target: 'partner' as 'all' | 'partner' | 'consumer',
    isImportant: false,
    isPublished: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('제목을 입력해 주세요.'); return; }
    if (!form.content.trim()) { toast.error('내용을 입력해 주세요.'); return; }
    toast.success('공지가 등록되었습니다.');
    setLocation('/notices/list');
  };

  const targetOptions = [
    { value: 'all', label: '전체 (파트너 + 소비자)', desc: '모든 사용자에게 공지됩니다.' },
    { value: 'partner', label: '파트너 전용', desc: '입점 브랜드 파트너에게만 공지됩니다.' },
    { value: 'consumer', label: '소비자 전용', desc: '쇼핑몰 소비자에게만 공지됩니다.' },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation('/notices/list')}
          className="p-2 rounded-xl hover:bg-gray-200 transition-colors text-gray-600"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">공지 등록</h1>
          <p className="text-sm text-gray-500 mt-0.5">새 공지사항을 작성합니다.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 공지 대상 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-gray-900 mb-3">공지 대상</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {targetOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, target: opt.value as any }))}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  form.target === opt.value
                    ? 'border-current'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={form.target === opt.value ? { borderColor: SOOZIP_RED, background: 'rgba(232,52,28,0.04)' } : {}}
              >
                <div className="text-sm font-semibold text-gray-900">{opt.label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 제목 + 옵션 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">제목 *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="공지 제목을 입력하세요"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">내용 *</label>
            <textarea
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              placeholder="공지 내용을 입력하세요..."
              rows={10}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 resize-none"
              style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isImportant}
                onChange={e => setForm(f => ({ ...f, isImportant: e.target.checked }))}
                className="rounded"
              />
              <span className="text-sm text-gray-700">중요 공지 (상단 고정)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))}
                className="rounded"
              />
              <span className="text-sm text-gray-700">즉시 게시</span>
            </label>
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setLocation('/notices/list')}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
            style={{ background: SOOZIP_RED }}
          >
            <Save size={15} />
            공지 등록
          </button>
        </div>
      </form>
    </div>
  );
}
