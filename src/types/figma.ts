// Figma API 노드 타입 정의

export interface BaseNode {
  type: string;
  name: string;
  id: string;
  parent?: SceneNode | PageNode | DocumentNode;
  visible?: boolean;
  opacity?: number;
  children?: readonly SceneNode[];
}

export interface SceneNode extends BaseNode {
  type: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
}

export interface TextNode extends SceneNode {
  type: "TEXT";
  characters: string;
  fontName: FontName | PluginAPI["mixed"];
  fontSize: number | PluginAPI["mixed"];
  textStyleId: string;
  textAlignHorizontal: "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
  textAlignVertical: "TOP" | "CENTER" | "BOTTOM";
  lineHeight: LineHeight | PluginAPI["mixed"];
  letterSpacing: LetterSpacing | PluginAPI["mixed"];
}

export interface FontName {
  family: string;
  style: string;
}

export interface LineHeight {
  value: number;
  unit: "PIXELS" | "PERCENT" | "AUTO";
}

export interface LetterSpacing {
  value: number;
  unit: "PIXELS" | "PERCENT";
}

export interface PageNode extends BaseNode {
  type: "PAGE";
  selection: readonly SceneNode[];
}

export interface DocumentNode extends BaseNode {
  type: "DOCUMENT";
  children: readonly PageNode[];
}

export interface PluginAPI {
  readonly mixed: unique symbol;
}

// 스타일 인터페이스
export interface Style {
  name: string;
  id: string;
  type: string;
}

// Figma API 전역 객체 타입 선언
declare global {
  const figma: {
    root: DocumentNode;
    currentPage: PageNode;
    ui: {
      postMessage: (message: any) => void;
      onmessage: ((message: any) => void) | null;
    };
    closePlugin: () => void;
    getStyleById: (id: string) => Style | null;
    loadFontAsync: (fontName: FontName) => Promise<void>;
    showUI: (html: string, options?: any) => void;
  };
  const __html__: string;
}
