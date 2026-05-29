// 텍스트 관련 유틸리티 함수들

import { TID, isValidTid } from "../lang-types";
import { REGEX_PATTERNS, LOG_MESSAGES, SKIP_PATTERNS } from "../constants";

/**
 * 텍스트 정규화 함수 (공백 및 보이지 않는 문자 제거)
 * @param text 정규화할 텍스트
 * @returns 정규화된 텍스트
 */
export function normalizeText(text: string): string {
  const normalized = text
    .trim() // 앞뒤 공백 제거
    .replace(REGEX_PATTERNS.UNICODE_CLEANUP, "") // 보이지 않는 문자 제거
    .replace(REGEX_PATTERNS.NON_BREAKING_SPACE, " ") // Non-breaking space를 일반 공백으로 변환
    .trim(); // 다시 한번 trim

  // 디버깅: 정규화 전후가 다른 경우만 로그 출력
  if (text !== normalized) {
    console.log(
      `${LOG_MESSAGES.SUCCESS.TEXT_NORMALIZED}: "${text}" → "${normalized}"`
    );
    console.log(
      `📊 원본 길이: ${text.length}, 정규화 후 길이: ${normalized.length}`
    );
    // 각 문자의 Unicode 코드 표시 (첫 20자만)
    const chars = text
      .slice(0, 20)
      .split("")
      .map((c) => `${c}(U+${c.charCodeAt(0).toString(16).toUpperCase()})`);
    console.log(`🔍 원본 문자들: ${chars.join(" ")}`);
  }

  return normalized;
}

// 텍스트로 TID 찾기 (단일 언어)
export function findTIDsByText(
  text: string,
  translations: Record<string, string>
): TID[] {
  const matchingTIDs: TID[] = [];
  const normalizedText = normalizeText(text);

  for (const [tid, translation] of Object.entries(translations)) {
    const normalizedTranslation = normalizeText(translation);
    if (normalizedTranslation === normalizedText && isValidTid(tid)) {
      matchingTIDs.push(tid as TID);
    }
  }

  return matchingTIDs;
}

// 텍스트로 TID 찾기 (모든 언어에서)
export function findTIDsByTextInAllLanguages(
  text: string,
  allTranslations: Record<string, Record<string, string>>
): string[] {
  const matchingTIDs: string[] = [];
  const normalizedText = normalizeText(text);

  console.log(
    `모든 언어에서 "${text}" (정규화: "${normalizedText}") 검색 중...`
  );

  // 모든 언어를 순회하며 텍스트 매칭
  for (const [langCode, translations] of Object.entries(allTranslations)) {
    console.log(`${langCode} ${LOG_MESSAGES.INFO.SEARCHING_IN_LANGUAGE}...`);
    for (const [tid, translation] of Object.entries(translations)) {
      const normalizedTranslation = normalizeText(translation);
      if (normalizedTranslation === normalizedText) {
        console.log(
          `${LOG_MESSAGES.INFO.FOUND_TID}: ${langCode}.${tid} = "${translation}" (정규화: "${normalizedTranslation}")`
        );
        if (!matchingTIDs.includes(tid)) {
          matchingTIDs.push(tid);
        }
      }
    }
  }

  return matchingTIDs;
}

/**
 * 레이어 이름에서 TID 추출 ([TID_00001] 형식)
 * @param layerName 레이어 이름
 * @returns 추출된 TID 또는 null
 */
export function extractTIDFromLayerName(layerName: string): TID | null {
  const match = layerName.match(REGEX_PATTERNS.TID_EXTRACTION);
  if (match) {
    const tidString = match[0].slice(1, -1); // 대괄호 제거
    return isValidTid(tidString) ? tidString : null;
  }
  return null;
}

/**
 * 레이어 이름에서 스킵 표시 확인
 * @param layerName 레이어 이름
 * @returns 스킵해야 하는지 여부
 */
export function shouldSkipLayer(layerName: string): boolean {
  return SKIP_PATTERNS.USER_MARKERS.some((marker) =>
    layerName.includes(marker)
  );
}

/**
 * 텍스트 내용이 서버 데이터 플레이스홀더인지 확인
 * @param text 확인할 텍스트
 * @returns 서버 데이터 플레이스홀더인지 여부
 */
export function isServerDataPlaceholder(text: string): boolean {
  const trimmedText = text.trim();
  // {xxx} 형식의 플레이스홀더 패턴 (중괄호로 시작하고 끝남)
  return SKIP_PATTERNS.SERVER_PLACEHOLDER_PATTERN.test(trimmedText);
}

/**
 * 텍스트가 단순 숫자인지 확인
 * @param text 확인할 텍스트
 * @returns 순수 숫자인지 여부
 */
export function isNumericOnly(text: string): boolean {
  const trimmedText = text.trim();
  // 빈 문자열이면 false
  if (trimmedText === "") return false;
  // 숫자, 쉼표, 점, 공백만 포함하는지 확인
  return SKIP_PATTERNS.NUMERIC_PATTERN.test(trimmedText);
}
