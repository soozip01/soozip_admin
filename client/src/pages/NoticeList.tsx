/**
 * SOOZIP 관리자센터 - 공지 관리
 */
import { useState } from 'react';
import { Link } from 'wouter';
import { toast } from 'sonner';
import { Megaphone, Plus, Eye, Edit, Trash2, Pin, Globe, Users, ShoppingBag } from 'lucide-react';
import { mockNotices, type Notice, type NoticeTarget } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const targetLabel: Record<NoticeTarget, string> = {
  all: '전체',
  partner: '파트너',
  consumer: '소비자',
};

const targetColor: Record<NoticeTarget, string> = {
  all: 'bg-purple-100 text-purple-700',
  partner: 'bg-blue-100 text-blue-700',
  consumer: 'bg-green-100 text-green-700',
};

const targetIcon: Record<NoticeTarget, React.ElementType> = {
  all: Globe,
  partner: Users,
  consumer: ShoppingBag,
};

export default function NoticeList() {
  const [notices, setNotices] = useState(mockNotices);
  const [filterTarget, setFilterTarget] = useState<NoticeTarget | 'all'>('all');

  const filtered = notices.filter(n =>
    filterTarget === 'all' || n.target === filterTarget
  );

  const handleTogglePublish = (id: string) => {
    setNotices(prev => prev.map(n =>
      n.id === id ? { ...n, isPublished: !n.isPublished } : n
    ));
    const notice = notices.find(n => n.id === id);
    toast.success(notice?.isPublished ? '공지가 비공개 처리되었습니다.' : '공지가 게시되었습니다.');
  };

  const handleDelete = (id: string) => {
    setNotices(prev => prev.filter(n => n.id !== id));
    toast.success('공지가 삭제되었습니다.');
  };

  const tabs = [
    { key: 'all' as const, label: '전체', count: notices.length },
    { key: 'all' as NoticeTarget, label: '전체 공지', count: notices.filter(n => n.target === 'all').length },
    { key: 'partner' as const, label: '파트너 공지', count: notices.filter(n => n.target === 'partner').length },
    { key: 'consumer' as const, label: '소비자 공지', count: notices.filter(n => n.target === 'consumer').length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">공지 관리</h1>
          <p className="text-sm text-gray-500 mt-0.5">파트너 및 소비자 대상 공지를 관리합니다.</p>
        </div>
        <Link href="/notices/create">
          <span
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
            style={{ background: SOOZIP_RED }}
          >
            <Plus size={15} />
            공지 등록
          </span>
        </Link>
      </div>

      {/* 대상별 현황 카드 */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Globe, label: '전체 공지', count: notices.filter(n => n.target === 'all').length, color: '#8B5CF6' },
          { icon: Users, label: '파트너 공지', count: notices.filter(n => n.target === 'partner').length, color: '#3B82F6' },
          { icon: ShoppingBag, label: '소비자 공지', count: notices.filter(n => n.target === 'consumer').length, color: '#22C55E' },
        ].map(item => (
          <div key={item.label} className="stat-card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${item.color}15` }}>
              <item.icon size={20} style={{ color: item.color }} />
            </div>
            <div>
              <div className="text-xs text-gray-500">{item.label}</div>
              <div className="text-2xl font-bold text-gray-900">{item.count}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 공지 목록 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex gap-2">
            {[
              { key: 'all', label: '전체' },
              { key: 'all' as NoticeTarget, label: '전체공지' },
              { key: 'partner' as NoticeTarget, label: '파트너' },
              { key: 'consumer' as NoticeTarget, label: '소비자' },
            ].map((tab, i) => (
              <button
                key={i}
                onClick={() => setFilterTarget(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterTarget === tab.key
                    ? 'text-white'
                    : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                }`}
                style={filterTarget === tab.key ? { background: SOOZIP_RED } : {}}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="text-sm text-gray-500">총 {filtered.length}건</div>
        </div>

        <div className="divide-y divide-gray-50">
          {filtered.map(notice => {
            const TargetIcon = targetIcon[notice.target];
            return (
              <div key={notice.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-2 shrink-0 mt-0.5">
                  {notice.isImportant && (
                    <Pin size={14} style={{ color: SOOZIP_RED }} className="shrink-0" />
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${targetColor[notice.target]}`}>
                    {targetLabel[notice.target]}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-gray-900 truncate">{notice.title}</span>
                    {!notice.isPublished && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 shrink-0">비공개</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">
                    {notice.author} · {notice.createdAt} · 조회 {notice.views.toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleTogglePublish(notice.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      notice.isPublished
                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {notice.isPublished ? '비공개' : '게시'}
                  </button>
                  <button
                    onClick={() => toast.info('공지 수정 페이지로 이동합니다.')}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(notice.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Megaphone size={40} className="mb-3 text-gray-300" />
              <p className="text-sm">등록된 공지가 없습니다.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
