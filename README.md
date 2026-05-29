# Multilingual Text Converter - Figma Plugin

Figma에서 다국어 텍스트를 **스마트하고 안전하게** 자동 변환해주는 고급 플러그인입니다.

## 🚀 주요 기능

### 🎯 **스마트 텍스트 필터링**

- **Typography 스타일 필터링**: `sys/typography/`로 시작하는 스타일만 안전하게 변환
- **사용자 정의 스킵**: `[SKIP]`, `[DUMMY]`, `[예시]` 등으로 예시 데이터 보호
- **서버 데이터 플레이스홀더 보호**: `{username}`, `{email}` 등 동적 데이터 자동 스킵
- **고급 텍스트 정규화**: 보이지 않는 Unicode 문자 및 공백 문제 자동 해결

### 🔧 **자동화 시스템**

- **자동 TypeScript 타입 생성**: JSON 번역 파일로부터 완전한 타입 안전성 제공
- **Webpack 번들링**: ES6 import 문제 해결 및 최적화된 단일 파일 생성
- **실시간 파일 감시**: JSON 파일 변경 시 자동으로 TypeScript 파일 재생성
- **모듈화된 아키텍처**: 기능별로 분리된 851줄 → 50-100줄 모듈로 유지보수성 향상

### 📊 **지능형 매칭 & 분석**

- **TID 기반 매핑**: 레이어 이름의 TID나 스마트 텍스트 매칭으로 번역 적용
- **분류별 경고 시스템**: 복수 TID vs TID 없음을 구분하여 정확한 문제 진단
- **확장 가능한 결과 표시**: "더 보기" 버튼으로 모든 경고 메시지 확인 가능

### 🌍 **다국어 지원**

- **4개 언어**: 한국어, 영어, 일본어, 중국어 지원
- **범위별 변환**: 선택 요소, 현재 페이지, 전체 문서 단위로 변환 가능
- **매개변수 지원**: `{0}`, `{1}` 등 동적 텍스트 치환 지원

## 📁 프로젝트 구조

```
figma-plugin/
├── lang/                    # 번역 JSON 파일들 (1,103개 TID)
│   ├── ko.json             # 한국어 번역
│   ├── en.json             # 영어 번역
│   ├── ja.json             # 일본어 번역
│   └── zh.json             # 중국어 번역
├── scripts/                # 자동화 스크립트
│   ├── generate-lang-types.js  # TypeScript 타입 생성 스크립트
│   └── watch-lang.js       # 파일 감시 스크립트 (디바운싱 포함)
├── src/                    # 모듈화된 소스 코드
│   ├── types/              # 타입 정의
│   │   ├── index.ts        # 통합 export
│   │   ├── figma.ts        # Figma API 타입
│   │   └── messages.ts     # 메시지 관련 타입
│   ├── handlers/           # 메시지 핸들러
│   │   ├── index.ts        # 통합 export
│   │   ├── textConversion.ts   # 텍스트 변환 핸들러
│   │   ├── selection.ts    # 선택 관련 핸들러
│   │   ├── translations.ts # 번역 로딩 핸들러
│   │   └── analysis.ts     # 분석 관련 핸들러
│   ├── utils/              # 유틸리티 함수
│   │   ├── index.ts        # 통합 export
│   │   ├── nodeFilter.ts   # 노드 필터링 유틸리티
│   │   ├── textUtils.ts    # 텍스트 관련 유틸리티
│   │   └── nodeUtils.ts    # 노드 관련 유틸리티
│   ├── processors/         # 텍스트 처리 로직
│   │   └── textProcessor.ts # 텍스트 변환 처리
│   ├── analyzers/          # 분석 로직
│   │   └── typographyAnalyzer.ts # Typography 분석
│   ├── constants/          # 애플리케이션 상수
│   │   └── index.ts        # Typography, 에러 메시지 등 상수 정의
│   └── lang-types.ts       # 자동 생성된 타입 및 번역 데이터 (~226KB)
├── code.ts                 # 메인 플러그인 엔트리 포인트
├── ui.html                 # 현대적인 사용자 인터페이스
├── webpack.config.js       # Webpack 번들링 설정
└── manifest.json           # Figma 플러그인 매니페스트
```

## 🏗️ 코드 아키텍처

### 📦 모듈화된 구조

새로운 플러그인은 **기능별로 명확히 분리된 모듈 구조**를 채택하여 유지보수성과 확장성을 크게 향상시켰습니다.

#### **🔧 각 모듈의 역할**

| 모듈          | 책임          | 주요 기능                           |
| ------------- | ------------- | ----------------------------------- |
| `types/`      | 타입 정의     | Figma API, 메시지, 데이터 구조 타입 |
| `handlers/`   | 메시지 처리   | UI → 백엔드 메시지별 라우팅 및 처리 |
| `utils/`      | 유틸리티      | 재사용 가능한 헬퍼 함수들           |
| `processors/` | 비즈니스 로직 | 텍스트 변환의 핵심 알고리즘         |
| `analyzers/`  | 분석 엔진     | Typography 텍스트 분석 및 보고      |

#### **🚀 모듈화의 장점**

- **가독성**: 851줄 → 평균 50-100줄로 분리
- **유지보수성**: 각 기능을 독립적으로 수정 가능
- **재사용성**: 모듈 간 의존성 최소화
- **확장성**: 새 기능 추가 시 해당 모듈에만 집중
- **테스트 용이성**: 각 모듈을 개별적으로 테스트 가능

#### **📋 Import 구조**

```typescript
// 메인 엔트리포인트 (code.ts)
import {
  handleTextConversion,
  handleAnalyzeTypographyTexts,
} from "./src/handlers";
import { PluginMessage } from "./src/types";

// 각 모듈에서
import { processTextNodes } from "../processors/textProcessor";
import { isNodeVisible, shouldSkipLayer } from "../utils";
```

#### **🔄 데이터 흐름**

```
UI Message → handlers/ → processors/ → utils/ → Figma API
           ↓
       types/ (타입 안전성)
```

## 🛠️ 설정 및 사용법

### 0. 번역 데이터 준비

`lang/` 디렉토리의 번역 JSON 파일은 회사 자산이므로 이 저장소에 포함되어 있지 않습니다.
`lang/en.example.json`을 참고하여 아래 4개 파일을 직접 작성하거나 기존 파일을 배치해 주세요.

```
lang/
├── en.json   # 영어
├── ko.json   # 한국어
├── ja.json   # 일본어
└── zh.json   # 중국어
```

각 파일은 다음 형식을 따릅니다:

```json
{
    "TID_00001": "번역 문자열",
    "TID_00002": "플레이스홀더 예시: {0}회 남음"
}
```

- 키: `TID_XXXXX` 형식의 고정 ID
- 값: 해당 언어로 번역된 문자열 (위치 인자 `{0}`, `{1}` 사용 가능)
- 모든 언어 파일은 동일한 TID 키 집합을 가져야 합니다

번역 파일 배치 후 아래 단계를 진행하세요.

### 1. 설치 및 빌드

```bash
npm install
npm run build
```

### 2. TypeScript 타입 생성

#### 초기 생성

```bash
npm run generate-lang-types
```

#### 검증만 실행

```bash
npm run validate-lang
```

#### 실시간 감시 (개발 시 유용)

```bash
npm run watch-lang
```

### 3. 개발 워크플로우

```bash
# 병렬 개발 환경
npm run watch        # TypeScript + Webpack 감시
npm run watch-lang   # JSON 파일 감시

# 또는 단계별
npm run generate-lang-types  # 타입 생성
npm run build                # 빌드
```

## 🎯 사용 방법

### Figma에서 텍스트 변환

1. **Figma에서 플러그인 실행**
2. **목적 언어 선택** (한국어, 영어, 일본어, 중국어)
3. **변환 범위 선택:**
   - **선택 요소**: 현재 선택된 요소들만
   - **현재 페이지**: 현재 페이지의 모든 요소
   - **전체 파일**: 문서 전체
4. **"변환 시작" 버튼 클릭**

### 📋 **결과 예시:**

```
✅ 변환 완료: 23개 텍스트가 변환되었습니다.
📋 스킵: 45개 (sys/typography/ 스타일이 아님)
🚫 사용자 스킵: 12개 ([SKIP], [DUMMY], [EXAMPLE], [예시], [더미], [샘플], {placeholder} 등)

⚠️ 복수 TID 경고 3개:
    [▼ 2개 더 보기]

❓ TID 없음 경고 2개:
    [▼ 1개 더 보기]
```

## 🏷️ 레이어 이름 활용법

### TID 기반 매핑 (정확한 변환)

```
레이어 이름: "Submit Button [TID_00001]"
→ TID_00001에 해당하는 번역으로 정확히 변환
```

### 사용자 정의 스킵 (예시 데이터 보호)

> ⚠️ 마커는 **대소문자 구분**이 있습니다. 정확히 아래 형식으로 입력해야 합니다.

#### **영어 마커**

- `홍길동 [SKIP]` - 일반적인 스킵
- `Sample Corp [DUMMY]` - 더미 데이터
- `Click here [EXAMPLE]` - 예시 데이터

#### **한국어 마커**

- `김철수 [예시]` - 예시 데이터
- `테스트 데이터 [더미]` - 더미 데이터
- `샘플 텍스트 [샘플]` - 샘플 데이터

### 서버 데이터 플레이스홀더 자동 스킵

텍스트 노드의 **전체 내용**이 `{xxx}` 형식일 때만 스킵됩니다 (패턴: `/^{.+}$/`).

**🔄 자동으로 스킵되는 패턴 (텍스트 전체가 플레이스홀더인 경우):**

```
{username}     → 스킵 ✅
{email}        → 스킵 ✅
{count}        → 스킵 ✅
{apiResponse}  → 스킵 ✅
```

**🔄 스킵되지 않는 패턴 (플레이스홀더가 일부만 포함된 경우):**

```
안녕하세요, {username}님!  → 스킵 안됨 ❌ (전체가 중괄호 형식이 아님)
{count}개의 메시지          → 스킵 안됨 ❌
```

**💡 활용 방법:**

- 텍스트 노드의 내용 자체를 `{placeholder}` 로만 채워두면 변환 시 자동으로 보호됨
- 런타임에 실제 데이터로 치환하는 텍스트에 활용

### 숫자 텍스트 자동 스킵

숫자, 공백, 쉼표, 점, 대시, `+`, `%`로만 구성된 텍스트는 자동으로 스킵됩니다 (패턴: `/^[\d\s,.\-+%]+$/`).

```
1234         → 스킵 ✅
3.14         → 스킵 ✅
1,000,000    → 스킵 ✅
99%          → 스킵 ✅
+82-10-0000  → 스킵 ✅
```

### Typography 스타일 필터링

**✅ 변환 대상:**

```
Typography: "sys/typography/style/body3" → 변환됨
Typography: "sys/typography/heading/h1" → 변환됨
Typography: "sys/typography/button/medium" → 변환됨
```

**🚫 변환 제외:**

```
Typography: "custom/text-style" → 안전하게 스킵
Typography: "heading-large" → 안전하게 스킵
Typography: (스타일 없음) → 안전하게 스킵
```

## 🔧 고급 기능

### 1. 스마트 텍스트 정규화

자동으로 해결되는 텍스트 문제들:

```javascript
// 보이지 않는 문자 제거
"Volumetry​" → "Volumetry"  // U+200B Zero Width Space 제거

// 공백 정규화
"Image Type " → "Image Type"  // 끝 공백 제거
"  Text  " → "Text"           // 앞뒤 공백 제거

// Non-breaking space 처리
"Hello\u00A0World" → "Hello World"
```

### 2. 분류별 경고 시스템

#### **⚠️ 복수 TID 경고**

```
문제: "설정" 텍스트가 TID_00014, TID_00182 둘 다 매칭
해결: 레이어 이름에 [TID_00014] 명시적 추가
```

#### **❓ TID 없음 경고**

```
문제: "새로운 기능" 텍스트가 JSON에 없음
해결: lang/*.json 파일에 해당 번역 추가
```

### 3. 서버 데이터 플레이스홀더 자동 보호

**자동 감지 및 스킵:**

```javascript
// 중괄호로 둘러싸인 모든 텍스트
{username}        → 자동 스킵
{email}           → 자동 스킵
{count}           → 자동 스킵
{user.firstName}  → 자동 스킵
{api.response}    → 자동 스킵

// 공백이 있어도 처리
  {username}      → 자동 스킵 (앞뒤 공백 제거 후 판단)
{count}           → 자동 스킵
```

**실무 활용:**

- **React/Vue**: `{props.userName}`, `{state.count}`
- **API 데이터**: `{response.title}`, `{user.email}`
- **템플릿**: `{placeholder}`, `{dynamic_content}`

### 4. Webpack 번들링

**문제 해결:**

- ES6 import/export 지원
- 모든 의존성을 단일 파일로 번들링
- Figma 플러그인 환경에서 안정적 실행

**번들 크기:** ~338KB (1,103개 TID 포함)

## ⚡ 자동화 스크립트 상세

### generate-lang-types.js

**생성되는 내용:**

- `TID` enum: 모든 번역 키 (1,103개)
- `LanguageCode` 타입: 지원 언어 코드
- `*_TRANSLATIONS` 상수: 각 언어별 번역 데이터
- `getTranslation()`: 번역 조회 함수
- `createTranslator()`: 번역 함수 생성기
- `isValidTid()`: TID 검증 함수

**CLI 사용법:**

```bash
node scripts/generate-lang-types.js generate  # 생성
node scripts/generate-lang-types.js validate  # 검증만
```

### watch-lang.js

**특징:**

- 1초 디바운스로 중복 실행 방지
- 검증 오류 시 재생성 건너뛰기
- Graceful shutdown 지원 (Ctrl+C)
- 실시간 로그 표시

## 📊 통계 및 성능

### 현재 지원 데이터

- **총 TID 수**: 1,103개
- **지원 언어**: 4개 (한국어, 영어, 일본어, 중국어)
- **생성 파일 크기**: ~226KB (TypeScript), ~338KB (번들)
- **처리 속도**: 대용량 문서에서도 빠른 처리

### 검증 시스템

- ✅ 모든 언어 파일에 동일한 TID 존재
- ✅ 빠진 번역 키 탐지
- ✅ 추가된 번역 키 탐지
- ✅ JSON 형식 오류 탐지

## 🎨 UI 특징

- **현대적 디자인**: 직관적이고 아름다운 인터페이스
- **실시간 피드백**: 진행률 표시 및 상태 업데이트
- **확장 가능한 결과**: "더 보기" 버튼으로 모든 세부사항 확인
- **색상 구분**: 경고 유형별 시각적 구분
- **반응형 레이아웃**: 다양한 화면 크기 지원

## 🔧 개발자 가이드

### 📁 모듈별 개발 가이드

#### **새로운 메시지 핸들러 추가**

1. `src/handlers/` 폴더에 새 핸들러 파일 생성:

```typescript
// src/handlers/myNewHandler.ts
export async function handleMyNewFeature(data: any) {
  // 새로운 기능 로직
}
```

2. `src/handlers/index.ts`에 export 추가:

```typescript
export * from "./myNewHandler";
```

3. `code.ts`에서 핸들러 사용:

```typescript
import { handleMyNewFeature } from "./src/handlers";

case "my-new-feature":
  handleMyNewFeature(message.data);
  break;
```

#### **새로운 유틸리티 함수 추가**

```typescript
// src/utils/myUtils.ts
export function myUtilityFunction(param: string): boolean {
  // 유틸리티 로직
  return true;
}

// src/utils/index.ts에 추가
export * from "./myUtils";
```

#### **새로운 타입 정의 추가**

```typescript
// src/types/myTypes.ts
export interface MyNewInterface {
  id: string;
  name: string;
}

// src/types/index.ts에 추가
export * from "./myTypes";
```

### 🌍 새로운 언어 추가

1. `lang/` 폴더에 새 JSON 파일 추가 (예: `fr.json`)
2. `scripts/generate-lang-types.js`의 `LANGUAGES` 배열에 언어 코드 추가
3. `npm run generate-lang-types` 실행
4. UI에서 새 언어 옵션 추가
5. 핸들러에서 새 언어 지원 확인

### 🚫 새로운 스킵 패턴 추가

`src/constants/index.ts`의 `USER_MARKERS` 배열에 추가:

```typescript
export const SKIP_PATTERNS = {
  USER_MARKERS: [
    "[SKIP]",
    "[DUMMY]",
    "[EXAMPLE]",
    "[예시]",
    "[더미]",
    "[샘플]",
    "[YOUR_MARKER]", // 새로운 마커 추가
  ],
  // ...
};
```

> ⚠️ 마커는 대소문자를 구분합니다. 정확한 문자열로 추가하세요.

### 커스텀 번역 형식

`{0}`, `{1}` 등의 위치 인자는 JSON 정의에는 포함될 수 있지만, **Figma 플러그인의 텍스트 변환은 인자를 치환하지 않습니다.** 변환 후에도 `{0}` 등의 문자열이 그대로 남습니다.

인자 치환은 `lang-types.ts`의 TypeScript API (`createTranslator`)를 통해 코드에서 직접 사용할 때만 동작합니다:

```typescript
// TypeScript 코드에서 사용 시 (Figma 플러그인 변환과 무관)
const translate = createTranslator("ko");
translate(TID.TID_00100, ["홍길동", "5"]);
// "안녕하세요, 홍길동님! 5개의 메시지가 있습니다."
```

## 🚨 주의사항

- `src/lang-types.ts` 파일은 자동 생성되므로 **직접 수정하지 마세요**
- JSON 파일 수정 후 반드시 **TypeScript 파일을 재생성**하세요
- 대용량 문서에서는 처리 시간이 오래 걸릴 수 있습니다
- **sys/typography/ 스타일이 아닌** 텍스트는 안전하게 보호됩니다
- **[SKIP] 등의 표시**가 있는 레이어는 절대 변경되지 않습니다

## 🚀 실무 활용 팁

### 1. 효율적인 워크플로우

```bash
# 개발 시작
npm run watch &        # 백그라운드에서 빌드 감시
npm run watch-lang &   # 백그라운드에서 JSON 감시

# JSON 업데이트 시
# 자동으로 TypeScript 재생성 → 자동으로 리빌드
```

### 2. 레이어 명명 규칙

```
✅ 권장:
- "Submit Button [TID_00001]"     # 정확한 TID 지정
- "User Name [DUMMY]"             # 예시 데이터 보호
- "안녕하세요, {username}님!"      # 서버 데이터 플레이스홀더 (자동 보호)

❌ 비권장:
- "Submit Button"                 # 모호한 매칭 가능
- "홍길동"                        # 실제 이름이 변환될 위험
- "안녕하세요, 홍길동님!"           # 하드코딩된 예시 데이터
```

**💡 서버 데이터 플레이스홀더 활용:**

```
✅ 추천: {username}, {email}, {count}
✅ 추천: {user.name}, {api.response}
✅ 추천: {product.title}, {order.status}

❌ 지양: username, email, count (보호되지 않음)
```

### 3. 문제 해결

```
복수 TID 경고 → 레이어 이름에 명확한 TID 추가
TID 없음 경고 → JSON 파일에 번역 추가
스타일 관련 스킵 → sys/typography/ 사용 권장
```

### 4. 모듈화 구조 활용

#### **📦 기능별 모듈 수정**

```bash
# 텍스트 처리 로직 수정
src/processors/textProcessor.ts

# 새로운 유틸리티 추가
src/utils/myNewUtils.ts

# 새로운 분석 기능 추가
src/analyzers/myNewAnalyzer.ts

# 핸들러 수정
src/handlers/textConversion.ts
```

#### **🔄 개발 워크플로우**

```bash
# 1. 개발 환경 실행
npm run watch &        # TypeScript + Webpack 감시
npm run watch-lang &   # JSON 파일 감시

# 2. 모듈별 개발
# handlers/ → 새로운 메시지 처리 로직
# utils/ → 재사용 가능한 헬퍼 함수
# processors/ → 비즈니스 로직
# analyzers/ → 분석 기능

# 3. 타입 안전성 확인
# types/ → 새로운 인터페이스 정의
```

#### **🧪 모듈별 테스트**

```typescript
// 개별 모듈 테스트 예시
import { shouldSkipLayer } from "../src/utils/textUtils";
import { isValidTextStyle } from "../src/utils/nodeUtils";

// 각 함수를 독립적으로 테스트 가능
console.log(shouldSkipLayer("Test [SKIP]")); // true
```

---

**💡 이 플러그인으로 안전하고 효율적인 다국어 디자인 시스템을 구축하세요!**
