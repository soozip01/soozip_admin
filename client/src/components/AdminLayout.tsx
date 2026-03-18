/**
 * SOOZIP 관리자센터 - 어드민 레이아웃
 * Design: Dark Command Center
 * - 좌측 고정 사이드바 (#1C1C28 딥 네이비)
 * - 상단 헤더 바 (흰 배경, 알림/관리자 정보)
 * - 우측 콘텐츠 영역 (#F4F5F7 쿨 그레이)
 */
import { useState, ReactNode } from 'react';
import { useLocation, Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Bell,
  Megaphone, CreditCard, Image, Settings, LogOut,
  ChevronDown, ChevronRight, Menu, X, ExternalLink,
  ClipboardCheck, Store, Search, Palette,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  badge?: number;
  children?: { label: string; path: string; badge?: number }[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: '대시보드', icon: LayoutDashboard, path: '/' },
  {
    id: 'products',
    label: '상품관리',
    icon: Package,
    children: [
      { label: '상품 검수', path: '/products/review', badge: 5 },
      { label: '전체 상품', path: '/products/list' },
    ],
  },
  {
    id: 'orders',
    label: '주문관리',
    icon: ShoppingCart,
    children: [
      { label: '전체 주문', path: '/orders/list' },
      { label: '클레임 관리', path: '/orders/claims' },
    ],
  },
  {
    id: 'members',
    label: '회원관리',
    icon: Users,
    children: [
      { label: '전체 회원', path: '/members/list' },
      { label: '파트너 관리', path: '/members/partners' },
    ],
  },
  {
    id: 'notices',
    label: '공지관리',
    icon: Megaphone,
    children: [
      { label: '공지사항', path: '/notices/list' },
      { label: '공지 등록', path: '/notices/create' },
    ],
  },
  {
    id: 'styling',
    label: '스타일링 관리',
    icon: Palette,
    children: [
      { label: '설문관리', path: '/styling/surveys' },
      { label: '홈 스타일링 관리', path: '/styling/designer' },
      { label: '스타일링 패키지 관리', path: '/styling/packages' },
    ],
  },
  {
    id: 'settlement',
    label: '정산관리',
    icon: CreditCard,
    path: '/settlement',
  },
  {
    id: 'banners',
    label: '배너/이벤트',
    icon: Image,
    path: '/banners',
  },
  {
    id: 'settings',
    label: '설정',
    icon: Settings,
    path: '/settings',
  },
];

function SidebarItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(() => {
    if (!item.children) return false;
    return item.children.some(c => location === c.path || location.startsWith(c.path));
  });

  const isActive = item.path
    ? location === item.path
    : item.children?.some(c => location === c.path || location.startsWith(c.path));

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className={`sidebar-nav-item w-full ${isActive ? 'active' : ''}`}
          title={collapsed ? item.label : undefined}
        >
          <item.icon size={18} className="shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </>
          )}
        </button>
        {!collapsed && open && (
          <div className="mt-0.5 space-y-0.5">
            {item.children.map(child => (
              <Link key={child.path} href={child.path}>
                <span
                  className={`sidebar-sub-item block ${location === child.path ? 'active' : ''}`}
                >
                  {child.label}
                  {child.badge !== undefined && child.badge > 0 && (
                    <span
                      className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                      style={{ background: '#E8341C', fontSize: '10px' }}
                    >
                      {child.badge}
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link href={item.path!}>
      <span
        className={`sidebar-nav-item block ${isActive ? 'active' : ''}`}
        title={collapsed ? item.label : undefined}
      >
        <item.icon size={18} className="shrink-0" />
        {!collapsed && <span className="flex-1">{item.label}</span>}
        {!collapsed && item.badge !== undefined && item.badge > 0 && (
          <span
            className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
            style={{ background: '#E8341C', fontSize: '10px' }}
          >
            {item.badge}
          </span>
        )}
      </span>
    </Link>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('로그아웃되었습니다.');
  };

  const sidebarWidth = collapsed ? '72px' : '240px';

  return (
    <div className="min-h-screen flex" style={{ background: '#F4F5F7' }}>
      {/* ── 모바일 오버레이 ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── 사이드바 ── */}
      <aside
        className="fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300"
        style={{
          width: sidebarWidth,
          background: '#1C1C28',
          boxShadow: '4px 0 20px rgba(0,0,0,0.3)',
          transform: mobileOpen ? 'translateX(0)' : undefined,
        }}
      >
        {/* 로고 */}
        <div
          className="flex items-center gap-3 px-4 py-5 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-base shrink-0"
            style={{ background: '#E8341C' }}
          >
            S
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-white font-bold text-base leading-tight tracking-tight">SOOZIP</div>
              <div className="text-xs font-semibold tracking-widest" style={{ color: '#E8341C', fontSize: '9px' }}>
                ADMIN CENTER
              </div>
            </div>
          )}
        </div>

        {/* 네비게이션 */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
          {navItems.map(item => (
            <SidebarItem key={item.id} item={item} collapsed={collapsed} />
          ))}
        </nav>

        {/* 하단 영역 */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} className="p-2 space-y-1">
          {/* 외부 링크 */}
          {!collapsed && (
            <div className="px-3 py-2 space-y-1">
              <a
                href="https://soozipmall-xb7s4bud.manus.space/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs transition-colors"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                <ExternalLink size={12} />
                <span>쇼핑몰 바로가기</span>
              </a>
              <a
                href="https://soozip-partner-yjiur5m2.manus.space/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs transition-colors"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                <ExternalLink size={12} />
                <span>파트너센터 바로가기</span>
              </a>
            </div>
          )}

          {/* 관리자 정보 */}
          <div
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0"
              style={{ background: '#E8341C' }}
            >
              A
            </div>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <div className="text-white text-xs font-semibold truncate">관리자</div>
                <div className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>admin</div>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-red-400 transition-colors"
                title="로그아웃"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>

          {/* 사이드바 토글 */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex sidebar-nav-item w-full justify-center"
          >
            <Menu size={16} />
            {!collapsed && <span className="flex-1 text-left">메뉴 접기</span>}
          </button>
        </div>
      </aside>

      {/* ── 메인 콘텐츠 ── */}
      <div
        className="flex-1 flex flex-col min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        {/* 헤더 */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between px-6 h-14 shrink-0"
          style={{
            background: 'white',
            borderBottom: '1px solid #E5E7EB',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="relative hidden sm:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="검색..."
                className="pl-9 pr-4 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 w-48"
                style={{ '--tw-ring-color': '#E8341C' } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell size={18} className="text-gray-600" />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: '#E8341C' }}
              />
            </button>
            <div className="flex items-center gap-2 pl-2" style={{ borderLeft: '1px solid #E5E7EB' }}>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs"
                style={{ background: '#E8341C' }}
              >
                A
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-gray-900">관리자</div>
              </div>
            </div>
          </div>
        </header>

        {/* 페이지 콘텐츠 */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
