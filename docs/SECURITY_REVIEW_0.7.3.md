# みお Desktop 0.7.3 セキュリティ確認

確認日: 2026-09-03

## 確認済み

- `pnpm audit --audit-level moderate`: 既知の脆弱性なし
- 本番依存4件のライセンス確認済み
- `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`
- 外部ナビゲーションと新規ウィンドウを拒否
- Content Security Policyを設定
- IPCをアプリのメイン画面からの呼び出しに限定
- APIキーはElectron `safeStorage`で暗号化
- OpenAI APIへの送信はメインプロセス内に限定し、`store: false`を使用
- QA専用機能が本番バンドルに含まれないことを確認
- 自動テスト17件、リリースチェック、10,000会話加速耐久試験に合格

## 未完了・配布判断

- コード署名: 未完了。Smart App Control有効端末への配布は **NO-GO**
- 外部セキュリティレビュー: 未実施
- 利用規約・プライバシーポリシーの専門家確認: 未実施
- キャラクター画像等の商用利用権資料: 未整備
- Windows 10/11横断および長時間連続利用の実機確認: 未完了

開発環境とブラウザQAはGO。一般公開は上記項目が完了するまでNO-GOとします。
