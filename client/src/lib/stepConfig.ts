/**
 * styling_type별 step 구조 정의
 * 각 step별로 사용자/디자이너가 입력 가능한 필드와 타입을 정의
 */

export type StepFieldType = 'file-text' | 'text-only' | 'none';
export type StylingType = '배치솔루션' | '풀스타일링(온라인)' | '풀스타일링(오프라인)';

export interface StepConfig {
  user: StepFieldType;
  designer: StepFieldType;
}

export interface StepStructure {
  [key: string]: StepConfig;
}

const STEP_STRUCTURES: Record<StylingType, StepStructure> = {
  '배치솔루션': {
    step1: { user: 'file-text', designer: 'file-text' },
    step2: { user: 'file-text', designer: 'none' },
    step3: { user: 'text-only', designer: 'file-text' },
    step4: { user: 'file-text', designer: 'file-text' },
    step5: { user: 'none', designer: 'file-text' },
    step6: { user: 'none', designer: 'none' },
    step7: { user: 'none', designer: 'none' },
  },
  '풀스타일링(온라인)': {
    step1: { user: 'file-text', designer: 'file-text' },
    step2: { user: 'file-text', designer: 'none' },
    step3: { user: 'text-only', designer: 'file-text' },
    step4: { user: 'none', designer: 'file-text' },
    step5: { user: 'file-text', designer: 'file-text' },
    step6: { user: 'none', designer: 'file-text' },
    step7: { user: 'none', designer: 'none' },
  },
  '풀스타일링(오프라인)': {
    step1: { user: 'text-only', designer: 'file-text' },
    step2: { user: 'file-text', designer: 'none' },
    step3: { user: 'text-only', designer: 'file-text' },
    step4: { user: 'none', designer: 'file-text' },
    step5: { user: 'file-text', designer: 'file-text' },
    step6: { user: 'none', designer: 'file-text' },
    step7: { user: 'file-text', designer: 'file-text' },
  },
};

/**
 * styling_type에 따른 step 구조 조회
 */
export function getStepStructure(stylingType: StylingType): StepStructure {
  return STEP_STRUCTURES[stylingType] || STEP_STRUCTURES['배치솔루션'];
}

/**
 * 특정 step의 설정 조회
 */
export function getStepConfig(
  stylingType: StylingType,
  stepNumber: number
): StepConfig | null {
  const structure = getStepStructure(stylingType);
  const stepKey = `step${stepNumber}`;
  return structure[stepKey] || null;
}

/**
 * 사용자가 입력 가능한지 확인
 */
export function canUserInput(
  stylingType: StylingType,
  stepNumber: number
): boolean {
  const config = getStepConfig(stylingType, stepNumber);
  return config ? config.user !== 'none' : false;
}

/**
 * 디자이너가 입력 가능한지 확인
 */
export function canDesignerInput(
  stylingType: StylingType,
  stepNumber: number
): boolean {
  const config = getStepConfig(stylingType, stepNumber);
  return config ? config.designer !== 'none' : false;
}

/**
 * 파일 업로드 가능 여부 확인
 */
export function canUploadFile(
  stylingType: StylingType,
  stepNumber: number,
  role: 'user' | 'designer'
): boolean {
  const config = getStepConfig(stylingType, stepNumber);
  if (!config) return false;
  const fieldType = role === 'user' ? config.user : config.designer;
  return fieldType === 'file-text';
}
