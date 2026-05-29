// 선택 관련 핸들러

import { SceneNode } from "../types";

/**
 * 현재 선택된 요소들의 정보를 가져와서 UI에 전송합니다.
 */
export function handleGetSelection(): void {
  const selection: readonly SceneNode[] = figma.currentPage.selection;
  const selectionInfo = {
    count: selection.length,
    types: selection.map((node: SceneNode) => node.type),
  };

  figma.ui.postMessage({
    type: "selection-info",
    data: selectionInfo,
  });
}
