// Figma 플러그인 메인 로직

// 언어 타입 및 번역 데이터 import
import {
  TID,
  LanguageCode,
  createTranslator,
  getTranslation,
  isValidTid,
  ALL_TRANSLATIONS,
} from "./src/lang-types";

// 핸들러 import
import {
  handleTextConversion,
  handleGetSelection,
  handleLoadTranslations,
  handleAnalyzeTypographyTexts,
} from "./src/handlers";

// 타입 import
import { PluginMessage, ConversionData, AnalysisData } from "./src/types";
import { UI_CONFIG } from "./src/constants";

console.log("Multilingual Text Converter 플러그인이 시작되었습니다.");

// UI 사이즈 설정
figma.showUI(__html__, {
  width: UI_CONFIG.WINDOW.WIDTH,
  height: UI_CONFIG.WINDOW.HEIGHT,
  themeColors: UI_CONFIG.THEME.USE_THEME_COLORS,
});

// UI로부터 메시지 처리
figma.ui.onmessage = (message: PluginMessage) => {
  console.log("UI로부터 메시지 수신:", message);

  switch (message.type) {
    case "convert-texts":
      if (message.data) {
        handleTextConversion(message.data as ConversionData);
      }
      break;

    case "get-selection":
      handleGetSelection();
      break;

    case "analyze-typography-texts":
      if (message.data) {
        handleAnalyzeTypographyTexts(message.data as AnalysisData);
      }
      break;

    case "load-translations":
      handleLoadTranslations();
      break;

    case "close-plugin":
      figma.closePlugin();
      break;

    default:
      console.warn("알 수 없는 메시지 타입:", message.type);
  }
};
