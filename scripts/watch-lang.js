const fs = require("fs");
const path = require("path");
const {
  generateTypeScriptFile,
  validateLanguageFiles,
} = require("./generate-lang-types");

const LANG_DIR = path.join(__dirname, "../lang");
const DEBOUNCE_DELAY = 1000; // 1초 디바운스

let timeoutId = null;

function debounceRegenerate() {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }

  timeoutId = setTimeout(() => {
    console.log(
      "\n🔄 JSON 파일이 변경되었습니다. TypeScript 파일을 재생성합니다..."
    );

    const isValid = validateLanguageFiles();
    if (isValid) {
      generateTypeScriptFile();
      console.log("✅ 재생성 완료!\n");
    } else {
      console.log("❌ 검증 오류로 인해 재생성을 건너뜁니다.\n");
    }
  }, DEBOUNCE_DELAY);
}

function startWatching() {
  console.log("👀 JSON 파일 변경 감시를 시작합니다...");
  console.log(`📁 감시 디렉토리: ${LANG_DIR}`);
  console.log("💡 파일을 수정하면 자동으로 TypeScript 파일이 재생성됩니다.");
  console.log("🛑 종료하려면 Ctrl+C를 누르세요.\n");

  // 초기 생성
  console.log("🚀 초기 TypeScript 파일을 생성합니다...");
  const isValid = validateLanguageFiles();
  if (isValid) {
    generateTypeScriptFile();
    console.log("✅ 초기 생성 완료!\n");
  }

  // 파일 감시 시작
  fs.watch(LANG_DIR, { recursive: false }, (eventType, filename) => {
    if (filename && filename.endsWith(".json")) {
      console.log(
        `📝 ${filename} 파일이 ${
          eventType === "change" ? "수정" : "변경"
        }되었습니다.`
      );
      debounceRegenerate();
    }
  });

  // Graceful shutdown
  process.on("SIGINT", () => {
    console.log("\n👋 감시를 종료합니다...");
    process.exit(0);
  });
}

// CLI 실행
if (require.main === module) {
  startWatching();
}

module.exports = {
  startWatching,
  debounceRegenerate,
};
