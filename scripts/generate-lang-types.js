const fs = require("fs");
const path = require("path");

// 설정
const LANG_DIR = path.join(__dirname, "../lang");
const OUTPUT_DIR = path.join(__dirname, "../src");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "lang-types.ts");

// 지원 언어 목록
const LANGUAGES = ["en", "ko", "ja", "zh"];

// JSON 파일들을 읽어서 파싱
function readLanguageFiles() {
  const languages = {};
  let allTids = new Set();

  LANGUAGES.forEach((lang) => {
    const filePath = path.join(LANG_DIR, `${lang}.json`);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      const data = JSON.parse(content);
      languages[lang] = data;

      // 모든 TID 수집
      Object.keys(data).forEach((tid) => allTids.add(tid));
    } else {
      console.warn(`Warning: ${lang}.json not found`);
    }
  });

  return { languages, allTids: Array.from(allTids).sort() };
}

// TypeScript enum 생성
function generateTidEnum(tids) {
  const enumItems = tids.map((tid) => `  ${tid} = '${tid}'`).join(",\n");

  return `/**
 * Translation ID enum
 * Auto-generated from JSON files - do not edit manually
 */
export enum TID {
${enumItems}
}`;
}

// 언어별 번역 객체 생성
function generateTranslations(languages) {
  const translations = [];

  Object.entries(languages).forEach(([lang, data]) => {
    const langName = {
      en: "English",
      ko: "Korean",
      ja: "Japanese",
      zh: "Chinese",
    }[lang];

    const entries = Object.entries(data)
      .map(([key, value]) => {
        // 특수문자 이스케이프
        const escapedValue = value
          .replace(/\\/g, "\\\\")
          .replace(/'/g, "\\'")
          .replace(/"/g, '\\"')
          .replace(/\n/g, "\\n")
          .replace(/\r/g, "\\r")
          .replace(/\t/g, "\\t");

        return `  [TID.${key}]: '${escapedValue}'`;
      })
      .join(",\n");

    translations.push(`/**
 * ${langName} translations
 */
export const ${lang.toUpperCase()}_TRANSLATIONS: Record<TID, string> = {
${entries}
};`);
  });

  return translations.join("\n\n");
}

// 헬퍼 타입과 함수 생성
function generateHelperTypes() {
  return `/**
 * Supported language codes
 */
export type LanguageCode = ${LANGUAGES.map((lang) => `'${lang}'`).join(" | ")};

/**
 * Translation function type
 */
export type TranslateFn = (tid: TID, params?: (string | number)[]) => string;

/**
 * All available translations
 */
export const ALL_TRANSLATIONS = {
  ${LANGUAGES.map((lang) => `${lang}: ${lang.toUpperCase()}_TRANSLATIONS`).join(
    ",\n  "
  )}
} as const;

/**
 * Get translation by language and TID
 */
export function getTranslation(lang: LanguageCode, tid: TID): string {
  return ALL_TRANSLATIONS[lang][tid] || tid;
}

/**
 * Create a translation function for a specific language
 */
export function createTranslator(lang: LanguageCode): TranslateFn {
  return (tid: TID, params?: (string | number)[]) => {
    let text = getTranslation(lang, tid);
    
    // 매개변수 치환 (예: {0}, {1} 등)
    if (params && params.length > 0) {
      params.forEach((param, index) => {
        text = text.replace(new RegExp(\`\\\\{$\{index}\\\\}\`, 'g'), String(param));
      });
    }
    
    return text;
  };
}

/**
 * Get all available TIDs
 */
export function getAllTids(): TID[] {
  return Object.values(TID);
}

/**
 * Check if a TID exists
 */
export function isValidTid(tid: string): tid is TID {
  return Object.values(TID).includes(tid as TID);
}`;
}

// 메인 함수
function generateTypeScriptFile() {
  console.log("📖 Reading language JSON files...");
  const { languages, allTids } = readLanguageFiles();

  console.log(
    `📋 Found ${allTids.length} translation keys in ${
      Object.keys(languages).length
    } languages`
  );

  // TypeScript 파일 생성
  const content = [
    `// This file is auto-generated from JSON files in the lang/ directory`,
    `// Do not edit manually - run 'npm run generate-lang-types' to regenerate`,
    ``,
    generateTidEnum(allTids),
    ``,
    generateTranslations(languages),
    ``,
    generateHelperTypes(),
  ].join("\n");

  // 출력 디렉토리 확인 및 생성
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`📁 Created output directory: ${OUTPUT_DIR}`);
  }

  // 파일 쓰기
  fs.writeFileSync(OUTPUT_FILE, content, "utf-8");
  console.log(`✅ Generated TypeScript file: ${OUTPUT_FILE}`);

  // 통계 출력
  const stats = {
    totalTids: allTids.length,
    languages: Object.keys(languages).length,
    fileSize: Math.round(content.length / 1024),
  };

  console.log(`📊 Statistics:`);
  console.log(`   - Total TIDs: ${stats.totalTids}`);
  console.log(`   - Languages: ${stats.languages}`);
  console.log(`   - Generated file size: ${stats.fileSize}KB`);

  return stats;
}

// 검증 함수
function validateLanguageFiles() {
  console.log("🔍 Validating language files...");
  const { languages, allTids } = readLanguageFiles();

  const issues = [];

  // 모든 언어가 동일한 키를 가지고 있는지 확인
  LANGUAGES.forEach((lang) => {
    if (!languages[lang]) {
      issues.push(`Missing language file: ${lang}.json`);
      return;
    }

    const langTids = Object.keys(languages[lang]);
    const missingTids = allTids.filter((tid) => !langTids.includes(tid));
    const extraTids = langTids.filter((tid) => !allTids.includes(tid));

    if (missingTids.length > 0) {
      issues.push(`${lang}.json missing TIDs: ${missingTids.join(", ")}`);
    }

    if (extraTids.length > 0) {
      issues.push(`${lang}.json extra TIDs: ${extraTids.join(", ")}`);
    }
  });

  // 빈 번역 확인
  Object.entries(languages).forEach(([lang, data]) => {
    const emptyTids = Object.entries(data)
      .filter(([, value]) => !value || value.trim() === "")
      .map(([tid]) => tid);

    if (emptyTids.length > 0) {
      issues.push(
        `${lang}.json has empty translations: ${emptyTids.join(", ")}`
      );
    }
  });

  if (issues.length > 0) {
    console.log("⚠️  Validation issues found:");
    issues.forEach((issue) => console.log(`   - ${issue}`));
    return false;
  } else {
    console.log("✅ All language files are valid!");
    return true;
  }
}

// CLI 실행
if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case "validate":
      validateLanguageFiles();
      break;
    case "generate":
    default:
      const isValid = validateLanguageFiles();
      if (isValid) {
        generateTypeScriptFile();
      } else {
        console.log("❌ Generation skipped due to validation errors");
        process.exit(1);
      }
      break;
  }
}

module.exports = {
  generateTypeScriptFile,
  validateLanguageFiles,
  readLanguageFiles,
};
