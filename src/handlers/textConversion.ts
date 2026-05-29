// 텍스트 변환 관련 핸들러

import { SceneNode, ConversionData } from "../types";
import { getAllNodes } from "../processors/textProcessor";
import { processTextNodes } from "../processors/textProcessor";
import { ALL_TRANSLATIONS } from "../lang-types";

/**
 * 텍스트 변환 처리
 * @param data 변환 요청 데이터
 */
export async function handleTextConversion(
  data: ConversionData
): Promise<void> {
  const { language, scope } = data;

  try {
    let targetNodes: SceneNode[] = [];

    // 범위에 따른 노드 수집
    switch (scope) {
      case "selection":
        targetNodes = [...figma.currentPage.selection];
        break;
      case "page":
        targetNodes = [...(figma.currentPage.children || [])];
        break;
      case "document":
        targetNodes = getAllNodes(figma.root);
        break;
      default:
        throw new Error(`지원하지 않는 변환 범위입니다: ${scope}`);
    }

    if (targetNodes.length === 0) {
      throw new Error(
        "변환할 노드를 찾을 수 없습니다. 변환할 요소를 선택하거나 페이지에 콘텐츠를 추가해주세요."
      );
    }

    console.log(
      `📝 텍스트 변환 범위: ${scope}, 노드 수: ${targetNodes.length}`
    );

    // 대상 언어 번역 가져오기
    const targetTranslations = ALL_TRANSLATIONS[language];
    if (!targetTranslations) {
      throw new Error(`지원하지 않는 언어입니다: ${language}`);
    }

    // 텍스트 처리 실행
    const results = await processTextNodes(
      targetNodes,
      targetTranslations,
      language,
      ALL_TRANSLATIONS
    );

    // 결과 UI로 전송
    figma.ui.postMessage({
      type: "conversion-result",
      data: results,
    });
  } catch (error) {
    console.error("텍스트 변환 오류:", error);
    figma.ui.postMessage({
      type: "error",
      message:
        error instanceof Error
          ? error.message
          : "알 수 없는 오류가 발생했습니다.",
    });
  }
}
