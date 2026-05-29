const path = require("path");

module.exports = {
  mode: "production",
  entry: "./code.ts",
  output: {
    filename: "code.js",
    path: path.resolve(__dirname, "."),
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  target: "web",
  optimization: {
    minimize: false, // Figma에서 디버깅을 위해 최소화하지 않음
  },
};
