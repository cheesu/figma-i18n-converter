// 노드 관련 유틸리티 함수들

import { BaseNode, SceneNode, TextNode } from "../types";
import { TYPOGRAPHY, LOG_MESSAGES } from "../constants";

/**
 * 노드의 가시성 확인 (안보임 처리된 노드 감지)
 * @param node 확인할 노드
 * @returns 노드가 보이는지 여부
 */
export function isNodeVisible(node: SceneNode): boolean {
  try {
    // 1. 노드 자체의 visible 속성 확인
    if (node.visible === false) {
      console.log(`${LOG_MESSAGES.ERROR.NODE_VISIBLE_FALSE}: ${node.name}`);
      return false;
    }

    // 2. 노드의 투명도 확인 (0이면 완전히 투명)
    if (typeof node.opacity === "number" && node.opacity === 0) {
      console.log(`${LOG_MESSAGES.ERROR.NODE_OPACITY_ZERO}: ${node.name}`);
      return false;
    }

    // 3. 부모 노드들의 가시성 확인 (재귀적으로)
    let currentNode = node.parent;
    while (
      currentNode &&
      currentNode.type !== "PAGE" &&
      currentNode.type !== "DOCUMENT"
    ) {
      if (currentNode.visible === false) {
        console.log(
          `${LOG_MESSAGES.ERROR.PARENT_VISIBLE_FALSE}: ${currentNode.name} -> ${node.name}`
        );
        return false;
      }
      if (
        typeof currentNode.opacity === "number" &&
        currentNode.opacity === 0
      ) {
        console.log(
          `${LOG_MESSAGES.ERROR.PARENT_OPACITY_ZERO}: ${currentNode.name} -> ${node.name}`
        );
        return false;
      }
      currentNode = currentNode.parent;
    }

    return true;
  } catch (error) {
    console.warn(`가시성 확인 중 오류 (${node.name}):`, error);
    // 오류가 발생하면 안전하게 true 반환 (처리 대상에 포함)
    return true;
  }
}

/**
 * 텍스트 노드의 스타일이 유효한지 확인 (sys/typography/로 시작하는지)
 * @param textNode 확인할 텍스트 노드
 * @returns 유효한 스타일인지 여부
 */
export function isValidTextStyle(textNode: TextNode): boolean {
  const textStyleId = textNode.textStyleId;

  // 단일 스타일 ID인 경우
  if (textStyleId && typeof textStyleId === "string") {
    const textStyle = figma.getStyleById(textStyleId);
    if (textStyle && textStyle.name.startsWith(TYPOGRAPHY.STYLE_PREFIX)) {
      console.log(`${LOG_MESSAGES.SUCCESS.VALID_STYLE}: ${textStyle.name}`);
      return true;
    }
  }

  // mixed나 기타 경우는 간단히 false 처리
  return false;
}

/**
 * 모든 노드 가져오기 (전체 파일 범위용)
 * @param node 시작 노드
 * @returns 수집된 노드 배열
 */
export function getAllNodes(node: BaseNode): SceneNode[] {
  const nodes: SceneNode[] = [];

  if ("children" in node && node.children) {
    for (const child of node.children) {
      if (child.type !== "PAGE") {
        nodes.push(child as SceneNode);
      }
      nodes.push(...getAllNodes(child));
    }
  }

  return nodes;
}

/**
 * 노드의 위치 정보 가져오기
 * @param node 위치를 확인할 노드
 * @returns 노드의 x, y 좌표
 */
export function getNodePosition(node: SceneNode): { x: number; y: number } {
  try {
    return {
      x: node.x || 0,
      y: node.y || 0,
    };
  } catch (error) {
    return { x: 0, y: 0 };
  }
}

/**
 * 텍스트 노드의 폰트 정보 가져오기
 * @param textNode 폰트 정보를 확인할 텍스트 노드
 * @returns 폰트 크기, 패밀리, 스타일 정보
 */
export function getTextNodeFontInfo(textNode: TextNode): {
  fontSize: string;
  fontFamily: string;
  fontStyle: string;
} {
  try {
    const fontName = textNode.fontName;
    const fontSize = textNode.fontSize;

    if (typeof fontName === "object" && fontName !== null) {
      return {
        fontSize:
          typeof fontSize === "number"
            ? `${fontSize}px`
            : TYPOGRAPHY.DEFAULT_TEXT,
        fontFamily: fontName.family || TYPOGRAPHY.DEFAULT_TEXT,
        fontStyle: fontName.style || TYPOGRAPHY.DEFAULT_TEXT,
      };
    } else {
      return {
        fontSize:
          typeof fontSize === "number"
            ? `${fontSize}px`
            : TYPOGRAPHY.DEFAULT_TEXT,
        fontFamily: TYPOGRAPHY.MIXED_FONT_TEXT,
        fontStyle: TYPOGRAPHY.MIXED_STYLE_TEXT,
      };
    }
  } catch (error) {
    return {
      fontSize: TYPOGRAPHY.DEFAULT_TEXT,
      fontFamily: TYPOGRAPHY.DEFAULT_TEXT,
      fontStyle: TYPOGRAPHY.DEFAULT_TEXT,
    };
  }
}

/**
 * 텍스트 스타일명 가져오기
 * @param textNode 스타일을 확인할 텍스트 노드
 * @returns 텍스트 스타일명
 */
export function getTextStyleName(textNode: TextNode): string {
  try {
    const styleId = textNode.textStyleId;
    if (styleId && typeof styleId === "string") {
      const style = figma.getStyleById(styleId);
      if (style) {
        return style.name;
      }
    }
    return TYPOGRAPHY.NO_STYLE_TEXT;
  } catch (error) {
    return TYPOGRAPHY.DEFAULT_TEXT;
  }
}

/**
 * 현재 페이지명 가져오기
 * @param node 페이지를 찾을 노드
 * @returns 페이지명
 */
export function getCurrentPageName(node: SceneNode): string {
  try {
    // 노드가 속한 페이지 찾기
    let currentNode = node;
    while (currentNode && currentNode.parent) {
      currentNode = currentNode.parent;
      if (currentNode.type === "PAGE") {
        return currentNode.name;
      }
    }
    return figma.currentPage?.name || TYPOGRAPHY.DEFAULT_TEXT;
  } catch (error) {
    return TYPOGRAPHY.DEFAULT_TEXT;
  }
}
