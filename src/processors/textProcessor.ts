// 텍스트 처리 관련 로직

import { LanguageCode, ALL_TRANSLATIONS } from "../lang-types";
import { SceneNode, TextNode, FontName } from "../types";
import {
  isNodeVisible,
  isValidTextStyle,
  getAllNodes,
} from "../utils/nodeUtils";
import { filterTextNodes } from "../utils/nodeFilter";
import {
  shouldSkipLayer,
  isServerDataPlaceholder,
  isNumericOnly,
  extractTIDFromLayerName,
  findTIDsByTextInAllLanguages,
} from "../utils/textUtils";

/**
 * 텍스트 처리 결과 인터페이스
 */
export interface ProcessResults {
  processed: number;
  skipped: number;
  skippedByUser: number;
  warnings: string[];
  errors: string[];
}

/**
 * 텍스트 노드들을 처리하여 다국어 변환을 수행합니다.
 * @param nodes 처리할 노드 배열
 * @param targetTranslations 대상 언어의 번역 데이터
 * @param targetLanguage 대상 언어 코드
 * @param allTranslations 모든 언어의 번역 데이터
 * @returns 처리 결과
 */
export async function processTextNodes(
  nodes: readonly SceneNode[],
  targetTranslations: Record<string, string>,
  targetLanguage: LanguageCode,
  allTranslations: typeof ALL_TRANSLATIONS
): Promise<ProcessResults> {
  const results: ProcessResults = {
    processed: 0,
    skipped: 0,
    skippedByUser: 0,
    warnings: [],
    errors: [],
  };

  console.log(`🚀 텍스트 처리 시작: ${nodes.length}개 노드`);

  // 텍스트 노드만 사전 필터링
  const textNodes = filterTextNodes([...nodes]);
  console.log(`📝 텍스트 노드 필터링: ${nodes.length} → ${textNodes.length}개`);

  if (textNodes.length === 0) {
    console.log("처리할 텍스트 노드가 없습니다.");
    return results;
  }

  // 순차 처리
  for (const textNode of textNodes) {
    if (textNode.type === "TEXT") {
      await processTextNode(
        textNode as TextNode,
        targetTranslations,
        targetLanguage,
        allTranslations,
        results
      );
    }
  }

  console.log(
    `✅ 텍스트 처리 완료: ${results.processed}개 변환, ${results.skipped}개 스킵`
  );
  return results;
}

/**
 * 개별 텍스트 노드 처리
 * @param textNode 처리할 텍스트 노드
 * @param targetTranslations 대상 언어의 번역 데이터
 * @param targetLanguage 대상 언어 코드
 * @param allTranslations 모든 언어의 번역 데이터
 * @param results 처리 결과 객체
 */
export async function processTextNode(
  textNode: TextNode,
  targetTranslations: Record<string, string>,
  targetLanguage: LanguageCode,
  allTranslations: typeof ALL_TRANSLATIONS,
  results: ProcessResults
): Promise<void> {
  try {
    console.log(
      `처리 중인 텍스트 노드: "${textNode.characters}" (레이어: ${textNode.name})`
    );

    // 디버깅: 추가 정보 출력
    const nodeAny = textNode as any;
    console.log(`노드 ID: ${nodeAny.id}`);
    console.log(`노드 타입: ${textNode.type}`);
    console.log(`텍스트 길이: ${textNode.characters.length}`);
    if (nodeAny.parent) {
      console.log(`부모 노드: ${nodeAny.parent.type} - ${nodeAny.parent.name}`);
    }

    // 노드 가시성 확인 (안보임 처리된 노드 제외)
    if (!isNodeVisible(textNode)) {
      console.log(
        `가시성 스킵: ${textNode.name} - 노드가 안보임 처리되어 있으므로 스킵`
      );
      results.skippedByUser++;
      return;
    }

    // 사용자 스킵 표시 확인
    if (shouldSkipLayer(textNode.name)) {
      console.log(
        `사용자 스킵: ${textNode.name} - 레이어 이름에 스킵 표시가 있으므로 스킵`
      );
      results.skippedByUser++;
      return;
    }

    // 서버 데이터 플레이스홀더 확인
    if (isServerDataPlaceholder(textNode.characters)) {
      console.log(
        `서버 플레이스홀더 스킵: ${textNode.name} - 텍스트 "${textNode.characters}"는 서버 데이터 플레이스홀더이므로 스킵`
      );
      results.skippedByUser++;
      return;
    }

    // 단순 숫자 텍스트 확인
    if (isNumericOnly(textNode.characters)) {
      console.log(
        `숫자 텍스트 스킵: ${textNode.name} - 텍스트 "${textNode.characters}"는 단순 숫자이므로 스킵`
      );
      results.skippedByUser++;
      return;
    }

    // 텍스트 스타일 확인 (sys/typography/로 시작하는 스타일만 처리)
    if (!isValidTextStyle(textNode)) {
      console.log(
        `스타일 검증 실패: ${textNode.name} - sys/typography/ 스타일이 아니므로 스킵`
      );
      results.skipped++;
      return;
    }

    // 폰트 로드
    await figma.loadFontAsync(textNode.fontName as FontName);

    const currentText = textNode.characters;
    let newText = "";
    let foundTID = "";

    console.log(`현재 텍스트: "${currentText}"`);

    // 레이어 이름에서 TID 추출
    const tidFromLayer = extractTIDFromLayerName(textNode.name);
    console.log(`레이어에서 추출된 TID: ${tidFromLayer}`);

    if (tidFromLayer) {
      // 레이어 이름에 명시된 TID 사용
      newText = targetTranslations[tidFromLayer] || currentText;
      foundTID = tidFromLayer;
      console.log(`레이어 TID 사용: ${foundTID} -> ${newText}`);
    } else {
      // 텍스트로 TID 검색 (모든 언어에서 찾기)
      const matchingTIDs = findTIDsByTextInAllLanguages(
        currentText,
        allTranslations
      );
      console.log(`텍스트로 찾은 TID들: [${matchingTIDs.join(", ")}]`);

      if (matchingTIDs.length === 1) {
        newText = targetTranslations[matchingTIDs[0]] || currentText;
        foundTID = matchingTIDs[0];
        console.log(`단일 TID 매칭: ${foundTID} -> ${newText}`);
      } else if (matchingTIDs.length > 1) {
        console.log(`복수 TID 매칭 - 경고 처리`);
        results.warnings.push(
          `[복수 TID] 다음 텍스트는 복수 TID가 있으나, 레이어 이름에 명시된 TID가 없습니다: ` +
            `텍스트: "${currentText}", 가능한 TID: [${matchingTIDs.join(
              ", "
            )}], 레이어 이름: ${textNode.name}, 노드ID: ${(textNode as any).id}`
        );
        return;
      } else {
        // 매칭되는 TID가 없음
        console.log(`매칭되는 TID 없음: "${currentText}"`);
        results.warnings.push(
          `[TID 없음] 다음 텍스트에 대응하는 TID를 찾을 수 없습니다: ` +
            `텍스트: "${currentText}", 레이어 이름: ${textNode.name}, 노드ID: ${
              (textNode as any).id
            }`
        );
        return;
      }
    }

    // 텍스트 변경
    if (newText && newText !== currentText) {
      textNode.characters = newText;
      results.processed++;
      console.log(
        `텍스트 변경됨: "${currentText}" -> "${newText}" (TID: ${foundTID})`
      );
    }
  } catch (error) {
    console.error(`텍스트 노드 처리 오류:`, error);
    results.errors.push(
      `텍스트 노드 처리 실패: ${textNode.name} - ${
        error instanceof Error ? error.message : "알 수 없는 오류"
      }`
    );
  }
}

// getAllNodes 함수 re-export
export { getAllNodes };
