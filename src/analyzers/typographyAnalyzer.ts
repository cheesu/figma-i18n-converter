// Typography 분석 관련 로직

import { SceneNode, TextNode, TypographyTextInfo } from "../types";
import {
  isNodeVisible,
  isValidTextStyle,
  getNodePosition,
  getTextNodeFontInfo,
  getTextStyleName,
  getCurrentPageName,
} from "../utils/nodeUtils";
import {
  shouldSkipLayer,
  isServerDataPlaceholder,
  isNumericOnly,
} from "../utils/textUtils";

/**
 * Typography 텍스트 분석 함수 (엑셀 내보내기용)
 * @param nodes 분석할 노드 배열
 * @returns 분석 결과
 */
export async function analyzeTypographyTextsForExcel(
  nodes: readonly SceneNode[]
): Promise<{
  texts: TypographyTextInfo[];
  totalFound: number;
  typographyFound: number;
}> {
  const typographyTexts: TypographyTextInfo[] = [];
  let totalTextNodes = 0;

  console.log(`🔍 Typography 텍스트 분석 시작 (${nodes.length}개 노드)`);

  /**
   * 노드를 재귀적으로 처리합니다.
   * @param node 처리할 노드
   * @param pageName 페이지명
   */
  const processNode = (node: SceneNode, pageName?: string): void => {
    if (node.type === "TEXT") {
      const textNode = node as TextNode;
      totalTextNodes++;

      console.log(
        `🔍 엑셀 분석 중: "${textNode.characters}" (레이어: ${textNode.name})`
      );

      // 1. 노드 가시성 확인 (안보임 처리된 노드 제외)
      if (!isNodeVisible(node)) {
        console.log(
          `🚫 가시성 제외: ${node.name} - 노드가 안보임 처리되어 있으므로 제외`
        );
        return;
      }

      // 2. 사용자 스킵 표시 확인
      if (shouldSkipLayer(node.name)) {
        console.log(
          `🚫 사용자 스킵: ${node.name} - 레이어 이름에 스킵 표시가 있으므로 제외`
        );
        return;
      }

      // 3. 서버 데이터 플레이스홀더 확인
      if (isServerDataPlaceholder(textNode.characters)) {
        console.log(
          `🚫 서버 플레이스홀더 스킵: ${textNode.name} - 텍스트 "${textNode.characters}"는 서버 데이터 플레이스홀더이므로 제외`
        );
        return;
      }

      // 4. 단순 숫자 텍스트 확인
      if (isNumericOnly(textNode.characters)) {
        console.log(
          `🚫 숫자 텍스트 스킵: ${textNode.name} - 텍스트 "${textNode.characters}"는 단순 숫자이므로 제외`
        );
        return;
      }

      // 5. sys/typography/ 스타일 검사
      if (isValidTextStyle(textNode)) {
        // 위치 정보 가져오기
        const position = getNodePosition(textNode);

        // 폰트 정보 가져오기
        const fontInfo = getTextNodeFontInfo(textNode);

        // 텍스트 정보 객체 생성 (TypographyTextInfo 인터페이스에 맞춤)
        const textInfo: TypographyTextInfo = {
          text: textNode.characters,
          layerName: textNode.name,
          pageName: pageName || getCurrentPageName(textNode),
          x: Math.round(position.x),
          y: Math.round(position.y),
          styleName: getTextStyleName(textNode),
          fontSize: parseFloat(fontInfo.fontSize) || 0,
          fontFamily: fontInfo.fontFamily,
          fontStyle: fontInfo.fontStyle,
          textLength: textNode.characters.length,
          nodeId: textNode.id || "알 수 없음",
        };

        typographyTexts.push(textInfo);
        console.log(
          `✅ Typography 텍스트 포함: "${textNode.characters}" (${textNode.name})`
        );
      } else {
        console.log(
          `❌ 스타일 제외: ${node.name} - sys/typography/ 스타일이 아니므로 제외`
        );
      }
    }

    // 자식 노드들도 처리
    if ("children" in node && node.children) {
      for (const child of node.children) {
        processNode(child, pageName);
      }
    }
  };

  // 노드들 처리
  for (const node of nodes) {
    if (node.type === "PAGE") {
      // 페이지 노드인 경우 자식들을 해당 페이지명으로 처리
      if ("children" in node && node.children) {
        for (const child of node.children) {
          processNode(child, node.name);
        }
      }
    } else {
      processNode(node);
    }
  }

  console.log(
    `📊 분석 완료: 총 ${totalTextNodes}개 텍스트 중 ${typographyTexts.length}개가 Typography 스타일`
  );

  return {
    texts: typographyTexts,
    totalFound: totalTextNodes,
    typographyFound: typographyTexts.length,
  };
}
