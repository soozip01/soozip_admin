// SOOZIP 관리자센터 목업 데이터

export type ProductStatus = 'pending' | 'approved' | 'rejected';
export type OrderStatus = 'payment_complete' | 'preparing' | 'shipping' | 'delivered' | 'cancelled' | 'return_requested' | 'exchange_requested';
export type MemberType = 'admin' | 'partner' | 'general';
export type NoticeTarget = 'all' | 'partner' | 'consumer';

export interface Product {
  id: string;
  brandName: string;
  brandId: string;
  productName: string;
  category: string;
  subCategory: string;
  originalPrice: number;
  salePrice: number;
  discountRate: number;
  stock: number;
  status: ProductStatus;
  imageUrl: string;
  registeredAt: string;
  updatedAt: string;
  views: number;
  rejectReason?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  brandName: string;
  brandId: string;
  customerName: string;
  customerId: string;
  productName: string;
  productImage: string;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  trackingNumber?: string;
  orderedAt: string;
  address: string;
}

export interface Member {
  id: string;
  userId: string;
  name: string;
  nickname: string;
  email: string;
  phone: string;
  type: MemberType;
  status: 'active' | 'blocked' | 'withdrawn';
  joinedAt: string;
  lastLoginAt: string;
  point: number;
  brandName?: string;
  partnerGrade?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  target: NoticeTarget;
  isImportant: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author: string;
  views: number;
}

export interface Settlement {
  id: string;
  brandId: string;
  brandName: string;
  period: string;
  totalSales: number;
  commission: number;
  netAmount: number;
  status: 'pending' | 'processing' | 'completed';
  dueDate: string;
  completedAt?: string;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  position: 'main_top' | 'main_middle' | 'main_bottom';
  isActive: boolean;
  startDate: string;
  endDate: string;
  order: number;
}

// ─── 상품 데이터 ───────────────────────────────────────────────────────────────
export const mockProducts: Product[] = [
  {
    id: 'p001', brandName: '모던리빙', brandId: 'modernliving',
    productName: '북유럽 스타일 패브릭 소파 3인용', category: '가구', subCategory: '소파',
    originalPrice: 890000, salePrice: 712000, discountRate: 20, stock: 15,
    status: 'pending', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop',
    registeredAt: '2026-03-07 14:23', updatedAt: '2026-03-07 14:23', views: 0,
  },
  {
    id: 'p002', brandName: '그린홈', brandId: 'greenhome',
    productName: '공기정화 식물 세트 (몬스테라+스투키)', category: '식물', subCategory: '공기정화',
    originalPrice: 45000, salePrice: 38000, discountRate: 16, stock: 50,
    status: 'pending', imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop',
    registeredAt: '2026-03-07 11:05', updatedAt: '2026-03-07 11:05', views: 0,
  },
  {
    id: 'p003', brandName: '키친아트', brandId: 'kitchenart',
    productName: '스테인리스 냄비 세트 5종', category: '주방', subCategory: '냄비/팬',
    originalPrice: 230000, salePrice: 184000, discountRate: 20, stock: 30,
    status: 'pending', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=200&fit=crop',
    registeredAt: '2026-03-06 16:40', updatedAt: '2026-03-06 16:40', views: 0,
  },
  {
    id: 'p004', brandName: '라이트하우스', brandId: 'lighthouse',
    productName: 'LED 간접조명 스탠드 (3단 밝기조절)', category: '조명', subCategory: '스탠드',
    originalPrice: 89000, salePrice: 71200, discountRate: 20, stock: 25,
    status: 'approved', imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    registeredAt: '2026-03-05 09:15', updatedAt: '2026-03-06 10:30', views: 342,
  },
  {
    id: 'p005', brandName: '텍스처홈', brandId: 'texturehome',
    productName: '린넨 커튼 2장 세트 (암막 기능)', category: '패브릭', subCategory: '커튼',
    originalPrice: 120000, salePrice: 96000, discountRate: 20, stock: 40,
    status: 'approved', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop',
    registeredAt: '2026-03-04 13:22', updatedAt: '2026-03-05 09:00', views: 521,
  },
  {
    id: 'p006', brandName: '모던리빙', brandId: 'modernliving',
    productName: '원목 커피테이블 (월넛)', category: '가구', subCategory: '테이블',
    originalPrice: 350000, salePrice: 280000, discountRate: 20, stock: 8,
    status: 'rejected', imageUrl: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=200&h=200&fit=crop',
    registeredAt: '2026-03-03 10:00', updatedAt: '2026-03-04 11:00', views: 0,
    rejectReason: '상품 이미지 해상도 미달 (최소 800x800px 필요). 상세페이지 내 가격 정보 누락.',
  },
  {
    id: 'p007', brandName: '그린홈', brandId: 'greenhome',
    productName: '다육이 화분 세트 (미니 5종)', category: '식물', subCategory: '다육식물',
    originalPrice: 28000, salePrice: 22400, discountRate: 20, stock: 100,
    status: 'approved', imageUrl: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=200&h=200&fit=crop',
    registeredAt: '2026-03-02 15:30', updatedAt: '2026-03-03 09:00', views: 876,
  },
  {
    id: 'p008', brandName: '키친아트', brandId: 'kitchenart',
    productName: '도마 세트 (대/중/소 3종)', category: '주방', subCategory: '도마',
    originalPrice: 65000, salePrice: 52000, discountRate: 20, stock: 60,
    status: 'pending', imageUrl: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=200&h=200&fit=crop',
    registeredAt: '2026-03-07 08:55', updatedAt: '2026-03-07 08:55', views: 0,
  },
  {
    id: 'p009', brandName: '라이트하우스', brandId: 'lighthouse',
    productName: '무드등 캔들 홀더 세트', category: '조명', subCategory: '캔들/무드등',
    originalPrice: 42000, salePrice: 33600, discountRate: 20, stock: 35,
    status: 'pending', imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=200&h=200&fit=crop',
    registeredAt: '2026-03-06 19:10', updatedAt: '2026-03-06 19:10', views: 0,
  },
  {
    id: 'p010', brandName: '텍스처홈', brandId: 'texturehome',
    productName: '면 침구 세트 (이불+베개커버 4종)', category: '패브릭', subCategory: '침구',
    originalPrice: 185000, salePrice: 148000, discountRate: 20, stock: 20,
    status: 'approved', imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&h=200&fit=crop',
    registeredAt: '2026-03-01 10:00', updatedAt: '2026-03-02 09:00', views: 1203,
  },
];

// ─── 주문 데이터 ───────────────────────────────────────────────────────────────
export const mockOrders: Order[] = [
  {
    id: 'o001', orderNumber: '20260307-18234501', brandName: '모던리빙', brandId: 'modernliving',
    customerName: '김지수', customerId: 'jisoo_k', productName: 'LED 간접조명 스탠드', productImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
    quantity: 1, totalAmount: 71200, status: 'payment_complete', paymentMethod: '신용카드',
    orderedAt: '2026-03-07 18:23', address: '서울 강남구 테헤란로 123',
  },
  {
    id: 'o002', orderNumber: '20260307-15112302', brandName: '그린홈', brandId: 'greenhome',
    customerName: '박민준', customerId: 'minjun_p', productName: '공기정화 식물 세트', productImage: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=80&h=80&fit=crop',
    quantity: 2, totalAmount: 76000, status: 'preparing', paymentMethod: '카카오페이',
    orderedAt: '2026-03-07 15:11', address: '경기 성남시 분당구 판교로 456',
  },
  {
    id: 'o003', orderNumber: '20260306-10334503', brandName: '텍스처홈', brandId: 'texturehome',
    customerName: '이서연', customerId: 'seoyeon_l', productName: '린넨 커튼 2장 세트', productImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=80&h=80&fit=crop',
    quantity: 1, totalAmount: 96000, status: 'shipping', paymentMethod: '네이버페이',
    trackingNumber: '1234567890123', orderedAt: '2026-03-06 10:33', address: '서울 마포구 홍대입구로 78',
  },
  {
    id: 'o004', orderNumber: '20260305-09221504', brandName: '키친아트', brandId: 'kitchenart',
    customerName: '최현우', customerId: 'hyunwoo_c', productName: '스테인리스 냄비 세트 5종', productImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=80&h=80&fit=crop',
    quantity: 1, totalAmount: 184000, status: 'delivered', paymentMethod: '신용카드',
    trackingNumber: '9876543210987', orderedAt: '2026-03-05 09:22', address: '부산 해운대구 센텀로 200',
  },
  {
    id: 'o005', orderNumber: '20260304-14445505', brandName: '라이트하우스', brandId: 'lighthouse',
    customerName: '정유진', customerId: 'yujin_j', productName: '다육이 화분 세트', productImage: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=80&h=80&fit=crop',
    quantity: 3, totalAmount: 67200, status: 'cancelled', paymentMethod: '토스페이',
    orderedAt: '2026-03-04 14:44', address: '인천 연수구 송도대로 300',
  },
  {
    id: 'o006', orderNumber: '20260303-11223306', brandName: '그린홈', brandId: 'greenhome',
    customerName: '한소희', customerId: 'sohee_h', productName: '면 침구 세트', productImage: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=80&h=80&fit=crop',
    quantity: 1, totalAmount: 148000, status: 'return_requested', paymentMethod: '신용카드',
    orderedAt: '2026-03-03 11:22', address: '서울 서초구 강남대로 500',
  },
];

// ─── 회원 데이터 ───────────────────────────────────────────────────────────────
export const mockMembers: Member[] = [
  {
    id: 'm001', userId: 'modernliving', name: '김태호', nickname: '모던리빙', email: 'modernliving@soozip.co.kr',
    phone: '010-1234-5678', type: 'partner', status: 'active', joinedAt: '2025-11-15', lastLoginAt: '2026-03-07',
    point: 0, brandName: '모던리빙', partnerGrade: 'Gold',
  },
  {
    id: 'm002', userId: 'greenhome', name: '이수진', nickname: '그린홈', email: 'greenhome@soozip.co.kr',
    phone: '010-2345-6789', type: 'partner', status: 'active', joinedAt: '2025-10-20', lastLoginAt: '2026-03-06',
    point: 0, brandName: '그린홈', partnerGrade: 'Silver',
  },
  {
    id: 'm003', userId: 'kitchenart', name: '박준혁', nickname: '키친아트', email: 'kitchenart@soozip.co.kr',
    phone: '010-3456-7890', type: 'partner', status: 'active', joinedAt: '2025-12-01', lastLoginAt: '2026-03-05',
    point: 0, brandName: '키친아트', partnerGrade: 'Bronze',
  },
  {
    id: 'm004', userId: 'lighthouse', name: '최민서', nickname: '라이트하우스', email: 'lighthouse@soozip.co.kr',
    phone: '010-4567-8901', type: 'partner', status: 'active', joinedAt: '2026-01-10', lastLoginAt: '2026-03-07',
    point: 0, brandName: '라이트하우스', partnerGrade: 'Bronze',
  },
  {
    id: 'm005', userId: 'texturehome', name: '정다은', nickname: '텍스처홈', email: 'texturehome@soozip.co.kr',
    phone: '010-5678-9012', type: 'partner', status: 'active', joinedAt: '2025-09-05', lastLoginAt: '2026-03-04',
    point: 0, brandName: '텍스처홈', partnerGrade: 'Gold',
  },
  {
    id: 'm006', userId: 'jisoo_k', name: '김지수', nickname: '지수', email: 'jisoo@gmail.com',
    phone: '010-6789-0123', type: 'general', status: 'active', joinedAt: '2026-01-20', lastLoginAt: '2026-03-07',
    point: 1500,
  },
  {
    id: 'm007', userId: 'minjun_p', name: '박민준', nickname: '민준이', email: 'minjun@naver.com',
    phone: '010-7890-1234', type: 'general', status: 'active', joinedAt: '2026-02-05', lastLoginAt: '2026-03-06',
    point: 800,
  },
  {
    id: 'm008', userId: 'seoyeon_l', name: '이서연', nickname: '서연', email: 'seoyeon@kakao.com',
    phone: '010-8901-2345', type: 'general', status: 'active', joinedAt: '2025-12-15', lastLoginAt: '2026-03-05',
    point: 3200,
  },
  {
    id: 'm009', userId: 'blocked_user', name: '차단회원', nickname: '차단됨', email: 'blocked@test.com',
    phone: '010-0000-0000', type: 'general', status: 'blocked', joinedAt: '2026-01-01', lastLoginAt: '2026-02-01',
    point: 0,
  },
];

// ─── 공지사항 데이터 ───────────────────────────────────────────────────────────
export const mockNotices: Notice[] = [
  {
    id: 'n001', title: '2026년 3월 정산 일정 안내', target: 'partner', isImportant: true, isPublished: true,
    content: '안녕하세요, 수집 파트너센터입니다.\n\n2026년 3월 정산 일정을 안내드립니다.\n\n정산 기준일: 2026년 3월 31일\n정산 지급일: 2026년 4월 10일\n\n정산 관련 문의는 파트너센터 1:1 문의를 이용해 주세요.',
    createdAt: '2026-03-05 10:00', updatedAt: '2026-03-05 10:00', author: 'admin', views: 87,
  },
  {
    id: 'n002', title: '배송비 정책 변경 안내 (2026년 3월)', target: 'partner', isImportant: false, isPublished: true,
    content: '2026년 3월 1일부터 배송비 정책이 변경됩니다.\n\n기존: 3만원 이상 무료배송\n변경: 5만원 이상 무료배송\n\n자세한 내용은 공지사항을 확인해 주세요.',
    createdAt: '2026-03-03 14:00', updatedAt: '2026-03-03 14:00', author: 'admin', views: 124,
  },
  {
    id: 'n003', title: '수집 파트너센터 이용 가이드 업데이트', target: 'partner', isImportant: false, isPublished: true,
    content: '파트너센터 이용 가이드가 업데이트되었습니다. 상품 등록 방법, 정산 안내 등 주요 내용이 개선되었으니 확인해 주세요.',
    createdAt: '2026-02-28 09:00', updatedAt: '2026-02-28 09:00', author: 'admin', views: 203,
  },
  {
    id: 'n004', title: '수집 플랫폼 서비스 점검 안내', target: 'all', isImportant: true, isPublished: true,
    content: '2026년 3월 10일 새벽 2시~4시 서비스 점검이 예정되어 있습니다. 해당 시간 동안 서비스 이용이 제한될 수 있습니다.',
    createdAt: '2026-03-07 11:00', updatedAt: '2026-03-07 11:00', author: 'admin', views: 312,
  },
  {
    id: 'n005', title: '봄 시즌 기획전 참여 브랜드 모집', target: 'partner', isImportant: false, isPublished: false,
    content: '2026년 봄 시즌 기획전 참여 브랜드를 모집합니다. 참여를 원하시는 파트너는 3월 15일까지 신청해 주세요.',
    createdAt: '2026-03-07 15:00', updatedAt: '2026-03-07 15:00', author: 'admin', views: 0,
  },
  {
    id: 'n006', title: '수집 앱 출시 기념 이벤트 안내', target: 'consumer', isImportant: false, isPublished: true,
    content: '수집 모바일 앱이 출시되었습니다! 앱 다운로드 후 첫 구매 시 10% 할인 쿠폰을 드립니다.',
    createdAt: '2026-03-01 10:00', updatedAt: '2026-03-01 10:00', author: 'admin', views: 1502,
  },
];

// ─── 정산 데이터 ───────────────────────────────────────────────────────────────
export const mockSettlements: Settlement[] = [
  {
    id: 's001', brandId: 'modernliving', brandName: '모던리빙', period: '2026년 2월',
    totalSales: 4250000, commission: 637500, netAmount: 3612500,
    status: 'completed', dueDate: '2026-03-10', completedAt: '2026-03-10',
  },
  {
    id: 's002', brandId: 'greenhome', brandName: '그린홈', period: '2026년 2월',
    totalSales: 1890000, commission: 283500, netAmount: 1606500,
    status: 'completed', dueDate: '2026-03-10', completedAt: '2026-03-10',
  },
  {
    id: 's003', brandId: 'texturehome', brandName: '텍스처홈', period: '2026년 2월',
    totalSales: 3120000, commission: 468000, netAmount: 2652000,
    status: 'processing', dueDate: '2026-03-10',
  },
  {
    id: 's004', brandId: 'kitchenart', brandName: '키친아트', period: '2026년 2월',
    totalSales: 2340000, commission: 351000, netAmount: 1989000,
    status: 'pending', dueDate: '2026-03-10',
  },
  {
    id: 's005', brandId: 'lighthouse', brandName: '라이트하우스', period: '2026년 2월',
    totalSales: 980000, commission: 147000, netAmount: 833000,
    status: 'pending', dueDate: '2026-03-10',
  },
];

// ─── 배너 데이터 ───────────────────────────────────────────────────────────────
export const mockBanners: Banner[] = [
  {
    id: 'b001', title: '봄 시즌 기획전', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=300&fit=crop',
    linkUrl: '/event/spring', position: 'main_top', isActive: true,
    startDate: '2026-03-01', endDate: '2026-03-31', order: 1,
  },
  {
    id: 'b002', title: '신규 브랜드 입점 안내', imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=300&fit=crop',
    linkUrl: '/brand/new', position: 'main_top', isActive: true,
    startDate: '2026-03-05', endDate: '2026-04-05', order: 2,
  },
  {
    id: 'b003', title: '주방용품 특가전', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=200&fit=crop',
    linkUrl: '/category/kitchen', position: 'main_middle', isActive: true,
    startDate: '2026-03-01', endDate: '2026-03-15', order: 1,
  },
];

// ─── 대시보드 통계 ─────────────────────────────────────────────────────────────
export const dashboardStats = {
  totalSales: 12580000,
  totalOrders: 847,
  pendingProducts: 5,
  activePartners: 5,
  totalMembers: 9,
  newMembersToday: 2,
  pendingSettlement: 4153000,
  monthlyGrowth: 12.4,
};

export const salesChartData = [
  { date: '2/8', amount: 1820000 },
  { date: '2/10', amount: 2100000 },
  { date: '2/12', amount: 1650000 },
  { date: '2/14', amount: 2450000 },
  { date: '2/16', amount: 1980000 },
  { date: '2/18', amount: 2780000 },
  { date: '2/20', amount: 3100000 },
  { date: '2/22', amount: 2650000 },
  { date: '2/24', amount: 2900000 },
  { date: '2/26', amount: 3200000 },
  { date: '2/28', amount: 2800000 },
  { date: '3/1', amount: 3500000 },
  { date: '3/2', amount: 3100000 },
  { date: '3/3', amount: 2900000 },
  { date: '3/4', amount: 3400000 },
  { date: '3/5', amount: 3800000 },
  { date: '3/6', amount: 4100000 },
  { date: '3/7', amount: 3600000 },
];

export const categoryChartData = [
  { name: '가구', value: 35 },
  { name: '패브릭', value: 25 },
  { name: '주방', value: 18 },
  { name: '조명', value: 12 },
  { name: '식물', value: 10 },
];

export const orderStatusData = [
  { status: '결제완료', count: 23, color: '#3B82F6' },
  { status: '배송준비', count: 15, color: '#F59E0B' },
  { status: '배송중', count: 42, color: '#8B5CF6' },
  { status: '배송완료', count: 312, color: '#22C55E' },
  { status: '취소', count: 18, color: '#EF4444' },
];
