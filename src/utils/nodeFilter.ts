/**
 * 노드 필터링 유틸리티
 */

import { SceneNode } from "../types";

/**
 * 텍스트 노드만 효율적으로 필터링합니다
 * @param nodes 필터링할 노드 배열
 * @returns 텍스트 노드만 포함된 배열
 */
export function filterTextNodes(nodes: SceneNode[]): SceneNode[] {
  const textNodes: SceneNode[] = [];

  for (const node of nodes) {
    collectTextNodesRecursively(node, textNodes);
  }

  return textNodes;
}

/**
 * 재귀적으로 텍스트 노드를 수집합니다
 * @param node 시작 노드
 * @param textNodes 수집된 텍스트 노드 배열
 */
function collectTextNodesRecursively(
  node: SceneNode,
  textNodes: SceneNode[]
): void {
  if (node.type === "TEXT") {
    textNodes.push(node);
  }

  if ("children" in node && node.children) {
    for (const child of node.children) {
      collectTextNodesRecursively(child, textNodes);
    }
  }
}
