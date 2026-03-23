# 파트너센터 스타일링 관리 연동 가이드

> **목적:** 관리자센터와 동일한 Supabase DB를 바라보도록 파트너센터에 스타일링 관리 기능을 연동하는 방법을 안내합니다.

---

## 1. Supabase 프로젝트 정보

| 항목 | 값 |
|---|---|
| **프로젝트명** | soozip |
| **Project URL** | `https://lrozgykdsydvoppqnjdl.supabase.co` |
| **Anon Key** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxyb3pneWtkc3lkdm9wcHFuamRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNDc0MjgsImV4cCI6MjA4NzkyMzQyOH0.tW0xv9j5R1jnsgkGC5VxZvry8j4VGg-BUR13SCOu01I` |
| **Storage Bucket** | `soozip_styling_step` |

> **보안 주의:** Anon Key는 프론트엔드에서 사용 가능하지만, Service Role Key는 절대 프론트엔드에 노출하지 마세요.

---

## 2. 관련 테이블 구조

### `survey_submissions` — 스타일링 설문 신청 목록

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | int8 | 설문 ID (팀 단위 식별자) |
| `name` | text | 신청자 이름 |
| `budget` | text | 예산 |
| `styling_type` | text | `배치솔루션` / `풀스타일링(온라인)` / `풀스타일링(오프라인)` |
| `styling_state` | int4 | 1=NEW, 2=진행 전, 3=진행 중, 4=진행 완료 |
| `styling_approved` | bool | 스타일링 승인 여부 |
| `step1` ~ `step7` | text | 사용자 제출 데이터 (JSON 문자열) |
| `step1_m` ~ `step7_m` | text | 디자이너 관리 데이터 (JSON 문자열) |

### `styling_packages` — 스타일링 패키지

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | uuid | 패키지 ID |
| `survey_id` | text | 연결된 설문 ID (survey_submissions.id) |
| `survey_name` | text | 신청자 이름 |
| `package_name` | text | 패키지명 |
| `styling_type` | text | 스타일링 타입 |
| `designer_name` | text | 담당 디자이너 이름 |
| `memo` | text | 메모 |
| `status` | text | `draft`(준비 중) / `confirmed`(확정) / `delivered`(전달 완료) |
| `created_at` | timestamptz | 생성일 |
| `updated_at` | timestamptz | 수정일 |

### `styling_package_items` — 패키지 내 제품 목록

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `id` | uuid | 아이템 ID |
| `package_id` | uuid | 연결된 패키지 ID |
| `product_id` | text | 제품 ID |
| `product_name` | text | 제품명 |
| `brand_name` | text | 브랜드명 |
| `sale_price` | int4 | 판매가 |
| `original_price` | int4 | 정가 |
| `image_url` | text | 대표 이미지 URL |
| `quantity` | int4 | 수량 |
| `memo` | text | 메모 |
| `sort_order` | int4 | 정렬 순서 |

---

## 3. 파트너센터에 복사할 코드

### 3-1. Supabase 클라이언트 설정

```typescript
// lib/supabase.ts (파트너센터)
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lrozgykdsydvoppqnjdl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxyb3pneWtkc3lkdm9wcHFuamRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNDc0MjgsImV4cCI6MjA4NzkyMzQyOH0.tW0xv9j5R1jnsgkGC5VxZvry8j4VGg-BUR13SCOu01I';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

### 3-2. 타입 정의

```typescript
// types/styling.ts (파트너센터)

export interface SurveySubmission {
  id: number;
  created_at: string;
  name: string | null;
  budget: string;
  housing_type: string | null;
  room_size: string | null;
  styling_type: string | null;
  styling_state: number | null;
  styling_approved: boolean;
  step1: string | null;
  step2: string | null;
  step3: string | null;
  step4: string | null;
  step5: string | null;
  step6: string | null;
  step7: string | null;
  step1_m: string | null;
  step2_m: string | null;
  step3_m: string | null;
  step4_m: string | null;
  step5_m: string | null;
  step6_m: string | null;
  step7_m: string | null;
}

export interface StylingPackage {
  id: string;
  survey_id: string;
  survey_name: string;
  package_name: string;
  styling_type: string;
  designer_name: string;
  memo: string;
  status: 'draft' | 'confirmed' | 'delivered';
  created_at: string;
  updated_at: string;
  styling_package_items?: StylingPackageItem[];
}

export interface StylingPackageItem {
  id: string;
  package_id: string;
  product_id: string;
  product_name: string;
  brand_name: string;
  main_category: string;
  sub_category: string;
  sale_price: number;
  original_price: number;
  image_url: string;
  quantity: number;
  memo: string;
  sort_order: number;
  created_at: string;
}

// styling_state 값 매핑
export const STATE_LABELS: Record<number, string> = {
  1: 'NEW',
  2: '진행 전',
  3: '진행 중',
  4: '진행 완료',
};
```

### 3-3. API 함수 (파트너센터용)

```typescript
// lib/stylingApi.ts (파트너센터)
import { supabase } from './supabase';
import type { SurveySubmission, StylingPackage, StylingPackageItem } from '../types/styling';

// ── 설문 관리 ──────────────────────────────────────────────────────

/** 전체 설문 목록 조회 */
export async function fetchSurveys(state?: number): Promise<SurveySubmission[]> {
  let query = supabase
    .from('survey_submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (state !== undefined) {
    query = query.eq('styling_state', state);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as SurveySubmission[];
}

/** 설문 상세 조회 */
export async function fetchSurveyDetail(surveyId: number): Promise<SurveySubmission | null> {
  const { data, error } = await supabase
    .from('survey_submissions')
    .select('*')
    .eq('id', surveyId)
    .single();
  if (error) throw error;
  return data as SurveySubmission | null;
}

/** 설문 진행 상태 변경 */
export async function updateSurveyState(surveyId: number, state: number): Promise<void> {
  const { error } = await supabase
    .from('survey_submissions')
    .update({ styling_state: state })
    .eq('id', surveyId);
  if (error) throw error;
}

/** 디자이너 Step 내용 저장 */
export async function saveDesignerStep(
  surveyId: number,
  stepNum: number,
  content: string
): Promise<void> {
  const { error } = await supabase
    .from('survey_submissions')
    .update({ [`step${stepNum}_m`]: content })
    .eq('id', surveyId);
  if (error) throw error;
}

// ── 패키지 관리 ──────────────────────────────────────────────────────

/** 특정 팀(survey_id)의 패키지 목록 조회 */
export async function fetchPackagesBySurveyId(surveyId: string): Promise<StylingPackage[]> {
  const { data, error } = await supabase
    .from('styling_packages')
    .select('*, styling_package_items(*)')
    .eq('survey_id', surveyId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as StylingPackage[];
}

/** 전체 패키지 목록 조회 */
export async function fetchAllPackages(): Promise<StylingPackage[]> {
  const { data, error } = await supabase
    .from('styling_packages')
    .select('*, styling_package_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as StylingPackage[];
}

/** 패키지 상태 변경 */
export async function updatePackageStatus(
  packageId: string,
  status: 'draft' | 'confirmed' | 'delivered'
): Promise<void> {
  const { error } = await supabase
    .from('styling_packages')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', packageId);
  if (error) throw error;
}

/** 패키지 삭제 */
export async function deletePackage(packageId: string): Promise<void> {
  const { error } = await supabase
    .from('styling_packages')
    .delete()
    .eq('id', packageId);
  if (error) throw error;
}
```

### 3-4. 파일 업로드 유틸리티

```typescript
// lib/storageUtils.ts (파트너센터)
import { supabase } from './supabase';

const BUCKET_NAME = 'soozip_styling_step';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

/** Step 파일 업로드 */
export async function uploadStepFile(
  file: File,
  surveyId: string | number,
  stepNum: number,
  role: 'user' | 'designer'
): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('파일 크기가 50MB를 초과합니다.');
  }

  const timestamp = Date.now();
  const fileExtension = file.name.split('.').pop();
  const fileName = `${timestamp}.${fileExtension}`;
  const filePath = `${surveyId}/step${stepNum}_${role}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;

  const { data: publicUrl } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path);

  return publicUrl.publicUrl;
}
```

---

## 4. 스타일링 타입별 마지막 Step 번호

| 스타일링 타입 | 마지막 Step (패키지 연결) |
|---|---|
| 배치솔루션 | Step **5** |
| 풀스타일링(온라인) | Step **6** |
| 풀스타일링(오프라인) | Step **6** |

---

## 5. 공유 패키지 링크 규칙

패키지 공유 링크는 다음 URL 패턴을 사용합니다:

```
https://soozipdash-fkbjxip3.manus.space/package/{package_id}
```

파트너센터에서 공유 링크를 생성할 때도 동일한 URL을 사용하면 됩니다. 이 페이지는 로그인 없이 접근 가능하며, 패키지 내 제품 목록과 총 금액이 표시됩니다.

---

## 6. Supabase RLS (Row Level Security) 주의사항

현재 `survey_submissions`, `styling_packages`, `styling_package_items` 테이블의 RLS 정책을 확인하고, 파트너센터에서 읽기/쓰기가 필요한 경우 적절한 정책을 추가해야 합니다.

Supabase 대시보드 → Authentication → Policies에서 확인 가능합니다.

파트너센터에서 특정 디자이너만 자신의 담당 설문만 볼 수 있도록 하려면 `designer_name` 컬럼 기반 RLS 정책을 추가하는 것을 권장합니다.

---

## 7. 연동 체크리스트

- [ ] `@supabase/supabase-js` 패키지 설치: `pnpm add @supabase/supabase-js`
- [ ] 위 Supabase 클라이언트 설정 코드 추가
- [ ] 타입 정의 파일 추가
- [ ] API 함수 파일 추가
- [ ] 파일 업로드 유틸리티 추가
- [ ] 스타일링 관리 페이지 컴포넌트 구현
- [ ] 라우팅 추가 (예: `/styling/surveys`, `/styling/designer`, `/styling/packages`)
- [ ] Supabase RLS 정책 확인 및 필요 시 추가
