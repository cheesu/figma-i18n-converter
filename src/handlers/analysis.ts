// 분석 관련 핸들러

import { SceneNode, AnalysisData } from "../types";
import { getAllNodes } from "../processors/textProcessor";
import { analyzeTypographyTextsForExcel } from "../analyzers/typographyAnalyzer";

/**
 * Typography 텍스트 분석 처리 (엑셀 내보내기용)
 * @param data 분석 요청 데이터
 */
export async function handleAnalyzeTypographyTexts(
  data: AnalysisData
): Promise<void> {
  const { scope } = data;

  try {
    let targetNodes: SceneNode[] = [];

    // 범위에 따른 노드 수집
    switch (scope) {
      case "selection":
        targetNodes = [...figma.currentPage.selection];
        break;
      case "current-page":
        targetNodes = [...(figma.currentPage.children || [])];
        break;
      case "all-pages":
        targetNodes = getAllNodes(figma.root);
        break;
      default:
        throw new Error(`지원하지 않는 분석 범위입니다: ${scope}`);
    }

    if (targetNodes.length === 0) {
      throw new Error(
        "분석할 노드를 찾을 수 없습니다. 분석할 요소를 선택하거나 페이지에 콘텐츠를 추가해주세요."
      );
    }

    console.log(
      `📊 Typography 분석 범위: ${scope}, 노드 수: ${targetNodes.length}`
    );

    const analysisResult = await analyzeTypographyTextsForExcel(targetNodes);

    figma.ui.postMessage({
      type: "excel-analysis-result",
      data: analysisResult,
    });
  } catch (error) {
    console.error("Typography 분석 오류:", error);
    figma.ui.postMessage({
      type: "error",
      message:
        error instanceof Error
          ? error.message
          : "알 수 없는 오류가 발생했습니다.",
    });
  }
}
