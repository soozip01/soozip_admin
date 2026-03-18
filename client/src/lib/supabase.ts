/**
 * SOOZIP 관리자센터 - Supabase 클라이언트
 * Anon Key 사용 (프론트엔드 전용)
 * Service Role Key는 절대 프론트엔드에 노출 금지
 */
import { createClient } from '@supabase/supabase-js';

// ── 상품 관리용 Supabase (기존) ──────────────────────────────────────
const SUPABASE_URL = 'https://rrtbkrewrgqobyjhkolw.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJydGJrcmV3cmdxb2J5amhrb2x3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4OTEyMDcsImV4cCI6MjA4ODQ2NzIwN30.l0u_0oV41PpiDgw3eX0loYa4V1_PE43YDCymDK3cQMY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── 스타일링 관리용 Supabase ──────────────────────────────────────
const STYLING_SUPABASE_URL = 'https://lrozgykdsydvoppqnjdl.supabase.co';
const STYLING_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxyb3pneWtkc3lkdm9wcHFuamRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNDc0MjgsImV4cCI6MjA4NzkyMzQyOH0.tW0xv9j5R1jnsgkGC5VxZvry8j4VGg-BUR13SCOu01I';

export const stylingSupabase = createClient(STYLING_SUPABASE_URL, STYLING_SUPABASE_ANON_KEY);

// ── 상품 관리 타입 정의 ──────────────────────────────────────────────

export interface ProductImage {
  id: string;
  product_id: string;
  image_type: 'main' | 'sub';
  image_url: string;
  file_name: string;
  sort_order: number;
  created_at: string;
}

export interface ProductOption {
  id: string;
  product_id: string;
  option_name: string;
  option_values: string[];
}

export interface ProductDetailPage {
  id: string;
  product_id: string;
  detail_type: 'image' | 'html';
  html_content: string | null;
}

export interface ProductDetailImage {
  id: string;
  product_id: string;
  image_url: string;
  sort_order: number;
}

export interface ProductShipping {
  id: string;
  product_id: string;
  shipping_method: string;
  shipping_fee: number;
  island_extra_fee: number;
}

export interface ProductReturnInfo {
  id: string;
  product_id: string;
  return_fee: number;
  exchange_fee: number;
  return_address: string;
}

export interface ProductNotice {
  id: string;
  product_id: string;
  [key: string]: string | number | null;
}

export interface Product {
  id: string;
  brand_name: string;
  product_name: string;
  sku_code: string | null;
  main_category: string;
  sub_category: string;
  tags: string[] | null;
  original_price: number;
  sale_price: number;
  discount_rate: number;
  commission_rate: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  reject_reason: string | null;
  created_at: string;
  updated_at: string;
  // 조인 데이터
  product_images?: ProductImage[];
  product_options?: ProductOption[];
  product_detail_page?: ProductDetailPage[];
  product_detail_images?: ProductDetailImage[];
  product_shipping?: ProductShipping[];
  product_return_info?: ProductReturnInfo[];
  product_notice?: ProductNotice[];
}

// ── 스타일링 관리 타입 정의 ──────────────────────────────────────────

export interface SurveySubmission {
  id: number;
  created_at: string;
  name: string | null;
  budget: string;
  housing_type: string | null;
  room_size: string | null;
  styling_type: string | null;
  activities: string[] | null;
  style_images: number[] | null;
  reference_note: string | null;
  move_in_date: string | null;
  deadline: string | null;
  existing_furniture: string[] | null;
  buy_furniture: string[] | null;
  photo_urls: string[] | null;
  /** 진행 상태: 1=NEW(미확인), 2=진행 전, 3=진행 중, 4=진행 완료 */
  styling_state: number | null;
  /** 스타일링 승인 여부 */
  styling_approved: boolean;
  /** Step 1~7: 사용자 제출 데이터 */
  step1: string | null;
  step2: string | null;
  step3: string | null;
  step4: string | null;
  step5: string | null;
  step6: string | null;
  step7: string | null;
  /** Step 1~7 Manager: 디자이너 관리 데이터 */
  step1_m: string | null;
  step2_m: string | null;
  step3_m: string | null;
  step4_m: string | null;
  step5_m: string | null;
  step6_m: string | null;
  step7_m: string | null;
}

/**
 * styling_state 값 → 토글 단계 매핑
 * DB값: 1=NEW, 2=진행 전, 3=진행 중, 4=진행 완료
 * 토글 단계(0-based): 0=진행 전, 1=진행 중, 2=진행 완료
 */
export const STATE_TO_TOGGLE: Record<number, number> = {
  1: 0, // NEW → 진행 전 표시
  2: 0, // 진행 전
  3: 1, // 진행 중
  4: 2, // 진행 완료
};

export const TOGGLE_TO_STATE: Record<number, number> = {
  0: 2, // 진행 전
  1: 3, // 진행 중
  2: 4, // 진행 완료
};

export const TOGGLE_LABELS = ["진행 전", "진행 중", "진행 완료"];

// ── 상품 관리 API 함수 ──────────────────────────────────────────────

/** 검수 대기(pending) 상품 목록 조회 */
export async function fetchPendingProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images(id, image_url, image_type, sort_order)
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Product[];
}

/** 전체 상품 목록 조회 (상태 필터 가능) */
export async function fetchAllProducts(status?: string): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select(`
      *,
      product_images(id, image_url, image_type, sort_order)
    `)
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Product[];
}

/** 상품 상세 조회 (검수 화면용 전체 JOIN) */
export async function fetchProductDetail(productId: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images(*),
      product_options(*),
      product_detail_page(*),
      product_detail_images(*),
      product_shipping(*),
      product_return_info(*),
      product_notice(*)
    `)
    .eq('id', productId)
    .single();

  if (error) throw error;
  return data as Product | null;
}

/** 상품 승인 처리 */
export async function approveProduct(productId: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({
      status: 'approved',
      updated_at: new Date().toISOString(),
    })
    .eq('id', productId);

  if (error) throw new Error(`승인 처리 실패: ${error.message} (code: ${error.code})`);
}

/** 상품 반려 처리 */
export async function rejectProduct(productId: string, reason: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({
      status: 'rejected',
      updated_at: new Date().toISOString(),
    })
    .eq('id', productId);

  if (error) throw new Error(`반려 처리 실패: ${error.message} (code: ${error.code})`);

  try {
    await supabase
      .from('products')
      .update({ reject_reason: reason })
      .eq('id', productId);
  } catch {
    // 컬럼 없으면 무시
  }
}

/** 상품 대표 이미지 URL 추출 */
export function getMainImageUrl(product: Product): string {
  const images = product.product_images ?? [];
  const main = images
    .filter(img => img.image_type === 'main')
    .sort((a, b) => a.sort_order - b.sort_order)[0];
  return main?.image_url ?? '';
}
