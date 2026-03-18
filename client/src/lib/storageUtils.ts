/**
 * Supabase Storage 파일 업로드 유틸리티
 */

import { stylingSupabase as supabase } from "./supabase";

const BUCKET_NAME = "soozip_styling_step";
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

/**
 * 파일을 Supabase Storage에 업로드
 * @param file 업로드할 파일
 * @param surveyId 설문 ID
 * @param stepNum Step 번호
 * @param role 역할 (user 또는 designer)
 * @returns 업로드된 파일의 공개 URL
 */
export async function uploadStepFile(
  file: File,
  surveyId: string | number,
  stepNum: number,
  role: "user" | "designer"
): Promise<string> {
  // 파일 크기 검증
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("파일 크기가 50MB를 초과합니다.");
  }

  // 파일 경로 생성: soozip_styling_step/{surveyId}/step{stepNum}_{role}/{filename}
  const timestamp = Date.now();
  const fileExtension = file.name.split(".").pop();
  const fileName = `${timestamp}.${fileExtension}`;
  const filePath = `${surveyId}/step${stepNum}_${role}/${fileName}`;

  try {
    // 파일 업로드
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw error;
    }

    // 공개 URL 생성
    const { data: publicUrl } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return publicUrl.publicUrl;
  } catch (error) {
    console.error("File upload error:", error);
    throw new Error("파일 업로드에 실패했습니다.");
  }
}

/**
 * 여러 파일을 업로드하고 URL 배열 반환
 */
export async function uploadMultipleFiles(
  files: File[],
  surveyId: string | number,
  stepNum: number,
  role: "user" | "designer"
): Promise<string[]> {
  const uploadPromises = files.map((file) =>
    uploadStepFile(file, surveyId, stepNum, role)
  );

  return Promise.all(uploadPromises);
}

/**
 * Storage에서 파일 삭제
 */
export async function deleteStorageFile(fileUrl: string): Promise<void> {
  try {
    // URL에서 파일 경로 추출
    const urlParts = fileUrl.split("/");
    const filePath = urlParts.slice(-3).join("/"); // 마지막 3개 부분 (surveyId/stepX_role/filename)

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error("File deletion error:", error);
    throw new Error("파일 삭제에 실패했습니다.");
  }
}

/**
 * 파일 URL이 유효한지 확인
 */
export function isValidFileUrl(url: string): boolean {
  try {
    new URL(url);
    return url.includes(BUCKET_NAME) || url.includes("supabase");
  } catch {
    return false;
  }
}

/**
 * 파일 이름 추출
 */
export function getFileNameFromUrl(url: string): string {
  try {
    return url.split("/").pop() || "파일";
  } catch {
    return "파일";
  }
}

/**
 * 파일 타입 검증
 */
export function isAllowedFileType(file: File): boolean {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
  ];

  return allowedTypes.includes(file.type);
}
