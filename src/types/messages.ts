// 메시지 타입 정의

import { LanguageCode } from "../lang-types";

/**
 * UI와 백엔드 간의 메시지 인터페이스
 */
export interface PluginMessage {
  type: string;
  data?: PluginMessageData;
}

/**
 * 메시지 데이터 유니온 타입
 */
export type PluginMessageData =
  | ConversionData
  | AnalysisData
  | ErrorData
  | SelectionInfo
  | TranslationsLoadedData
  | ConversionResult
  | AnalysisResult;

/**
 * 변환 요청 데이터
 */
export interface ConversionData {
  language: LanguageCode;
  scope: "selection" | "page" | "document";
  translations: Record<string, string>;
}

/**
 * 분석 요청 데이터
 */
export interface AnalysisData {
  scope: "selection" | "current-page" | "all-pages";
}

/**
 * 에러 데이터
 */
export interface ErrorData {
  message: string;
}

/**
 * 선택 정보
 */
export interface SelectionInfo {
  count: number;
  types: string[];
}

/**
 * 번역 로딩 완료 데이터
 */
export interface TranslationsLoadedData {
  translations: Record<string, Record<string, string>>;
}

/**
 * 변환 결과 타입 정의
 */
export interface ConversionResult {
  processed: number;
  skipped?: number;
  skippedByUser?: number;
  warnings: string[];
  errors: string[];
}

/**
 * Typography 텍스트 정보
 */
export interface TypographyTextInfo {
  text: string;
  layerName: string;
  pageName: string;
  x: number;
  y: number;
  styleName: string;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  textLength: number;
  nodeId: string;
}

/**
 * 분석 결과 타입 정의
 */
export interface AnalysisResult {
  texts: TypographyTextInfo[];
  totalFound: number;
  typographyFound: number;
}
