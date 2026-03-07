/**
 * SOOZIP 관리자센터 - 배너/이벤트 관리
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { Image, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { mockBanners, type Banner } from '@/lib/mockData';

const SOOZIP_RED = '#E8341C';

const positionLabel: Record<Banner['position'], string> = {
  main_top: '메인 상단',
  main_middle: '메인 중단',
  main_bottom: '메인 하단',
};

export default function Banners() {
  const [banners, setBanners] = useState(mockBanners);

  const handleToggle = (id: string) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b));
    const banner = banners.find(b => b.id === id);
    toast.success(banner?.isActive ? '배너가 비활성화되었습니다.' : '배너가 활성화되었습니다.');
  };

  const handleDelete = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
    toast.success('배너가 삭제되었습니다.');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">배너/이벤트 관리</h1>
          <p className="text-sm text-gray-500 mt-0.5">쇼핑몰 배너 및 이벤트를 관리합니다.</p>
        </div>
        <button
          onClick={() => toast.info('배너 등록 기능은 준비 중입니다.')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
          style={{ background: SOOZIP_RED }}
        >
          <Plus size={15} />
          배너 등록
        </button>
      </div>

      {/* 배너 카드 */}
      <div className="space-y-4">
        {['main_top', 'main_middle', 'main_bottom'].map(pos => {
          const posBanners = banners.filter(b => b.position === pos);
          return (
            <div key={pos} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">{positionLabel[pos as Banner['position']]}</h3>
                <span className="text-xs text-gray-400">{posBanners.length}개</span>
              </div>
              {posBanners.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                  <Image size={32} className="mb-2 text-gray-300" />
                  <p className="text-sm">등록된 배너가 없습니다.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {posBanners.map(banner => (
                    <div key={banner.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        className="w-24 h-14 rounded-xl object-cover shrink-0 border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-900">{banner.title}</div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {banner.startDate} ~ {banner.endDate}
                        </div>
                        <div className="text-xs text-gray-400 truncate">{banner.linkUrl}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                          banner.isActive ? 'badge-approved' : 'badge-inactive'
                        }`}>
                          {banner.isActive ? '활성' : '비활성'}
                        </span>
                        <button
                          onClick={() => handleToggle(banner.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                        >
                          {banner.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button
                          onClick={() => toast.info('배너 수정 기능은 준비 중입니다.')}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(banner.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
