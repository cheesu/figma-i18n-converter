/**
 * 애플리케이션 전체에서 사용되는 상수들
 */

/**
 * Typography 관련 상수
 */
export const TYPOGRAPHY = {
  /** sys/typography/ 스타일 프리픽스 */
  STYLE_PREFIX: "sys/typography/",

  /** 기본 폰트 크기 */
  DEFAULT_FONT_SIZE: 0,

  /** 기본 텍스트 */
  DEFAULT_TEXT: "알 수 없음",

  /** 혼합 폰트 텍스트 */
  MIXED_FONT_TEXT: "혼합 폰트",

  /** 혼합 스타일 텍스트 */
  MIXED_STYLE_TEXT: "혼합 스타일",

  /** 스타일 없음 텍스트 */
  NO_STYLE_TEXT: "스타일 없음",
} as const;

/**
 * 스킵 패턴 관련 상수
 */
export const SKIP_PATTERNS = {
  /** 사용자 스킵 마커들 */
  USER_MARKERS: [
    "[SKIP]",
    "[DUMMY]",
    "[EXAMPLE]",
    "[예시]",
    "[더미]",
    "[샘플]",
  ],

  /** 서버 데이터 플레이스홀더 패턴 */
  SERVER_PLACEHOLDER_PATTERN: /^{.+}$/,

  /** 순수 숫자 패턴 */
  NUMERIC_PATTERN: /^[\d\s,.\-+%]+$/,
} as const;

/**
 * 로그 메시지 관련 상수
 */
export const LOG_MESSAGES = {
  /** 성공 메시지 */
  SUCCESS: {
    TEXT_NORMALIZED: "🔧 텍스트 정규화",
    VALID_STYLE: "✅ 유효한 스타일",
    VALID_MIXED_STYLE: "✅ 유효한 스타일 (Mixed)",
    TYPOGRAPHY_INCLUDED: "✅ Typography 텍스트 포함",
    SINGLE_TID_MATCH: "단일 TID 매칭",
    LAYER_TID_USED: "레이어 TID 사용",
  },

  /** 경고 메시지 */
  WARNING: {
    MULTIPLE_TID_MATCH: "복수 TID 매칭 - 경고 처리",
    NO_TID_MATCH: "매칭되는 TID 없음",
  },

  /** 에러 메시지 */
  ERROR: {
    NODE_VISIBLE_FALSE: "❌ 노드 visible=false",
    NODE_OPACITY_ZERO: "❌ 노드 opacity=0",
    PARENT_VISIBLE_FALSE: "❌ 부모 노드 visible=false",
    PARENT_OPACITY_ZERO: "❌ 부모 노드 opacity=0",
    STYLE_NOT_FOUND: "❌ 스타일을 찾을 수 없음",
    MIXED_STYLES_NOT_PROCESSED: "❌ Mixed styles (mixed) - 처리하지 않음",
    INVALID_STYLE_ID: "❌ textStyleId가 없거나 올바른 타입이 아님",
  },

  /** 스킵 메시지 */
  SKIP: {
    VISIBILITY_EXCLUDED: "🚫 가시성 제외",
    USER_SKIP: "🚫 사용자 스킵",
    SERVER_PLACEHOLDER: "🚫 서버 플레이스홀더 스킵",
    NUMERIC_TEXT: "🚫 숫자 텍스트 스킵",
    STYLE_EXCLUDED: "🚫 스타일 제외",
  },

  /** 정보 메시지 */
  INFO: {
    ANALYSIS_START: "🔍 Typography 텍스트 분석 시작",
    EXCEL_ANALYSIS: "🔍 엑셀 분석 중",
    PROCESSING_NODE: "처리 중인 텍스트 노드",
    SEARCHING_IN_LANGUAGE: "언어에서 검색 중",
    FOUND_TID: "발견",
    CURRENT_TEXT: "현재 텍스트",
    LAYER_EXTRACTED_TID: "레이어에서 추출된 TID",
    TEXT_FOUND_TIDS: "텍스트로 찾은 TID들",
  },
} as const;

/**
 * 에러 메시지 관련 상수
 */
export const ERROR_MESSAGES = {
  /** 변환 관련 에러 */
  CONVERSION: {
    PROCESSING_ERROR: "텍스트 변환 중 오류가 발생했습니다.",
    FONT_LOADING_ERROR: "폰트 로딩 중 오류가 발생했습니다.",
  },

  /** 분석 관련 에러 */
  ANALYSIS: {
    PROCESSING_ERROR: "Typography 분석 중 오류가 발생했습니다",
  },

  /** 일반 에러 */
  GENERAL: {
    UNKNOWN_ERROR: "알 수 없는 오류가 발생했습니다.",
  },
} as const;

/**
 * UI 관련 상수
 */
export const UI_CONFIG = {
  /** 플러그인 윈도우 크기 */
  WINDOW: {
    WIDTH: 400,
    HEIGHT: 600,
  },

  /** 테마 설정 */
  THEME: {
    USE_THEME_COLORS: true,
  },
} as const;

/**
 * 정규 표현식 패턴
 */
export const REGEX_PATTERNS = {
  /** TID 추출 패턴 ([TID_00001] 형식) */
  TID_EXTRACTION: /\[TID_\d+\]/,

  /** Unicode 정리 패턴 */
  UNICODE_CLEANUP: /[\u200B-\u200D\u200E-\u200F\u2060\uFEFF]/g,

  /** Non-breaking space 패턴 */
  NON_BREAKING_SPACE: /\u00A0/g,
} as const;
