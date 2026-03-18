/**
 * SOOZIP 관리자센터 - 회원 관리
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Search, Users, Shield, UserCheck, UserX } from 'lucide-react';
import { mockMembers, type Member, type MemberType } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const typeLabel: Record<MemberType, string> = {
  admin: '관리자',
  partner: '파트너',
  general: '일반회원',
};

const typeColor: Record<MemberType, string> = {
  admin: 'bg-purple-100 text-purple-700',
  partner: 'bg-blue-100 text-blue-700',
  general: 'bg-gray-100 text-gray-600',
};

const statusColor = {
  active: 'bg-green-100 text-green-700',
  blocked: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-500',
};

const statusLabel = {
  active: '정상',
  blocked: '차단',
  withdrawn: '탈퇴',
};

export default function MemberList() {
  const [members, setMembers] = useState(mockMembers);
  const [filterType, setFilterType] = useState<MemberType | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = members.filter(m => {
    const matchType = filterType === 'all' || m.type === filterType;
    const matchSearch = !search ||
      m.name.includes(search) ||
      m.userId.includes(search) ||
      m.nickname.includes(search) ||
      (m.brandName || '').includes(search);
    return matchType && matchSearch;
  });

  const counts = {
    all: members.length,
    admin: members.filter(m => m.type === 'admin').length,
    partner: members.filter(m => m.type === 'partner').length,
    general: members.filter(m => m.type === 'general').length,
  };

  const handleBlock = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: newStatus as any } : m));
    toast.success(newStatus === 'blocked' ? '회원이 차단되었습니다.' : '차단이 해제되었습니다.');
  };

  const tabs = [
    { key: 'all' as const, label: '전체', count: counts.all },
    { key: 'admin' as const, label: '관리자', count: counts.admin },
    { key: 'partner' as const, label: '파트너', count: counts.partner },
    { key: 'general' as const, label: '일반회원', count: counts.general },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">회원 관리</h1>
        <p className="text-sm text-gray-500 mt-0.5">플랫폼 전체 회원을 관리합니다.</p>
      </div>

      {/* 탭 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-4 pb-0 flex-wrap gap-3">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilterType(tab.key)}
                className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-all border-b-2 ${
                  filterType === tab.key
                    ? 'text-gray-900 border-current'
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                }`}
                style={filterType === tab.key ? { color: SOOZIP_RED, borderColor: SOOZIP_RED } : {}}
              >
                {tab.label}
                <span
                  className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold"
                  style={filterType === tab.key
                    ? { background: SOOZIP_RED, color: 'white' }
                    : { background: '#F3F4F6', color: '#6B7280' }}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
          <div className="relative mb-2">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="이름, 아이디, 닉네임 검색"
              className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 w-52"
              style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>회원 정보</th>
                <th>닉네임</th>
                <th>연락처</th>
                <th>유형</th>
                <th>상태</th>
                <th>포인트</th>
                <th>가입일</th>
                <th>최종접속</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(member => (
                <tr key={member.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm shrink-0"
                        style={{ background: member.type === 'partner' ? '#3B82F6' : member.type === 'admin' ? SOOZIP_RED : '#9CA3AF' }}
                      >
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{member.name}</div>
                        <div className="text-xs text-gray-400">{member.userId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm text-gray-700">{member.nickname}</div>
                    {member.brandName && <div className="text-xs text-blue-500">{member.brandName}</div>}
                  </td>
                  <td>
                    <div className="text-sm text-gray-700">{member.phone || '-'}</div>
                    <div className="text-xs text-gray-400 truncate max-w-[140px]">{member.email}</div>
                  </td>
                  <td>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${typeColor[member.type]}`}>
                      {typeLabel[member.type]}
                    </span>
                  </td>
                  <td>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColor[member.status]}`}>
                      {statusLabel[member.status]}
                    </span>
                  </td>
                  <td className="text-sm font-medium text-gray-900">{member.point.toLocaleString()}P</td>
                  <td className="text-xs text-gray-500">{member.joinedAt}</td>
                  <td className="text-xs text-gray-500">{member.lastLoginAt}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {member.type !== 'admin' && member.status !== 'withdrawn' && (
                        <button
                          onClick={() => handleBlock(member.id, member.status)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                            member.status === 'blocked'
                              ? 'bg-green-50 text-green-600 hover:bg-green-100'
                              : 'bg-red-50 text-red-600 hover:bg-red-100'
                          }`}
                        >
                          {member.status === 'blocked' ? '차단해제' : '차단'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-16">
                    <Users size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-400">해당하는 회원이 없습니다.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
