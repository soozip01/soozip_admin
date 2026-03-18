/**
 * SOOZIP 관리자센터 - 설정
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Settings as SettingsIcon, Save, Globe, CreditCard, Bell, Shield } from 'lucide-react';

const SOOZIP_RED = '#E8341C';

export default function Settings() {
  const [form, setForm] = useState({
    siteName: '수집 (SOOZIP)',
    siteUrl: 'https://soozipmall-xb7s4bud.manus.space',
    partnerUrl: 'https://soozip-partner-yjiur5m2.manus.space',
    commissionRate: 15,
    minSettlementAmount: 50000,
    freeShippingThreshold: 50000,
    defaultShippingFee: 3000,
    newProductNotify: true,
    orderNotify: true,
    claimNotify: true,
  });

  const handleSave = () => {
    toast.success('설정이 저장되었습니다.');
  };

  const sections = [
    {
      icon: Globe,
      title: '기본 설정',
      fields: [
        { label: '쇼핑몰 이름', key: 'siteName', type: 'text' },
        { label: '쇼핑몰 URL', key: 'siteUrl', type: 'text' },
        { label: '파트너센터 URL', key: 'partnerUrl', type: 'text' },
      ],
    },
    {
      icon: CreditCard,
      title: '정산/배송 설정',
      fields: [
        { label: '수수료율 (%)', key: 'commissionRate', type: 'number' },
        { label: '최소 정산 금액 (원)', key: 'minSettlementAmount', type: 'number' },
        { label: '무료배송 기준금액 (원)', key: 'freeShippingThreshold', type: 'number' },
        { label: '기본 배송비 (원)', key: 'defaultShippingFee', type: 'number' },
      ],
    },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">설정</h1>
        <p className="text-sm text-gray-500 mt-0.5">플랫폼 기본 설정을 관리합니다.</p>
      </div>

      {sections.map(section => (
        <div key={section.title} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <section.icon size={16} style={{ color: SOOZIP_RED }} />
            <h3 className="text-sm font-bold text-gray-900">{section.title}</h3>
          </div>
          <div className="space-y-3">
            {section.fields.map(field => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{field.label}</label>
                <input
                  type={field.type}
                  value={(form as any)[field.key]}
                  onChange={e => setForm(f => ({ ...f, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': SOOZIP_RED } as React.CSSProperties}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* 알림 설정 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={16} style={{ color: SOOZIP_RED }} />
          <h3 className="text-sm font-bold text-gray-900">알림 설정</h3>
        </div>
        <div className="space-y-3">
          {[
            { label: '신규 상품 등록 알림', key: 'newProductNotify' },
            { label: '신규 주문 알림', key: 'orderNotify' },
            { label: '클레임 발생 알림', key: 'claimNotify' },
          ].map(item => (
            <label key={item.key} className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700">{item.label}</span>
              <div
                onClick={() => setForm(f => ({ ...f, [item.key]: !(f as any)[item.key] }))}
                className={`relative w-11 h-6 rounded-full transition-all ${(form as any)[item.key] ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${(form as any)[item.key] ? 'left-6' : 'left-1'}`}
                />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* 관리자 계정 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={16} style={{ color: SOOZIP_RED }} />
          <h3 className="text-sm font-bold text-gray-900">관리자 계정</h3>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">현재 비밀번호</label>
            <input type="password" placeholder="현재 비밀번호 입력" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">새 비밀번호</label>
            <input type="password" placeholder="새 비밀번호 입력" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none" />
          </div>
          <button
            onClick={() => toast.info('비밀번호 변경 기능은 준비 중입니다.')}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: SOOZIP_RED }}
          >
            비밀번호 변경
          </button>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all"
        style={{ background: SOOZIP_RED }}
      >
        <Save size={15} />
        설정 저장
      </button>
    </div>
  );
}
