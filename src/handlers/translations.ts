// 번역 데이터 로딩 핸들러

import { ALL_TRANSLATIONS } from "../lang-types";

// 번역 데이터 로딩
export async function handleLoadTranslations() {
  try {
    // 이미 생성된 번역 데이터를 사용
    const translations = {
      ko: ALL_TRANSLATIONS.ko,
      en: ALL_TRANSLATIONS.en,
      ja: ALL_TRANSLATIONS.ja,
      zh: ALL_TRANSLATIONS.zh,
    };

    figma.ui.postMessage({
      type: "translations-loaded",
      data: { translations },
    });
  } catch (error) {
    console.error("번역 데이터 로딩 실패:", error);
    figma.ui.postMessage({
      type: "error",
      data: { message: "번역 데이터를 로딩하는 중 오류가 발생했습니다." },
    });
  }
}
