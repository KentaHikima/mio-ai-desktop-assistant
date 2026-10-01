# 第三者ソフトウェア一覧

監査日：2026年8月28日

本番アプリから到達可能な依存関係を `scripts/license-audit.cjs` で再帰確認した結果です。実際のライセンス本文は各パッケージ内の `LICENSE` ファイルを正本とします。

| パッケージ | バージョン | ライセンス | 著作権者・案内 |
|---|---:|---|---|
| openai | 6.49.0 | Apache-2.0 | OpenAI。パッケージ同梱の `LICENSE` を参照 |
| react | 19.2.8 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates |
| react-dom | 19.2.8 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates |
| scheduler | 0.27.0 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates |

未解決の任意依存関係およびライセンス未宣言パッケージはありません。

再監査：

```powershell
pnpm run audit:licenses
```

依存関係を更新した場合は、この一覧と配布物内のライセンス本文を更新してください。
