# Windowsコード署名導入計画

調査日：2026年8月28日

## 現在の判断

限定無料βでは、未署名のポータブルZIP、SHA-256、個別配布を継続する。一般公開用のインストーラーは、発行者情報を検証できるコード署名を導入してから配布する。

## 第一候補：Microsoft Azure Artifact Signing

Microsoftが管理するクラウド署名サービスで、秘密鍵ファイルをローカル保管せずに署名できる。日本東部リージョンのエンドポイントは `https://jpe.codesigning.azure.net`。

2026年8月28日時点のMicrosoft公式案内：

- 日本では組織のPublic Trust証明書を利用可能。
- 個人開発者向けPublic Trustは米国・カナダ所在に限定。
- 組織確認には法的な組織名、組織所有ドメインのメールアドレス、Webサイト、事業者識別情報、所在地等が必要。
- Basicは月5,000署名までUSD 9.99。超過分は1署名USD 0.005。
- ID確認はAzure Portalで実施し、完了まで追加資料が求められる場合がある。

## 現在の不足情報

- [ ] `PC便利屋ドットコム`がArtifact Signingで検証可能な法的事業者名か確認
- [ ] 事業者識別情報を準備
- [ ] 事業者所有ドメインとWebサイトを準備
- [ ] 同一ドメインの受信用メールアドレスを2つ準備
- [ ] Azureの組織課金アカウントとサブスクリプションを準備
- [ ] 証明書へ表示される正式なPublisher名を確定

現在のGmailアドレスと未定の配布URLだけでは、Microsoftが示す組織確認要件を満たせない可能性が高い。

## 代替候補

認証局が発行するOVまたはEVコード署名証明書。取得前に、日本の個人事業・屋号での審査可否、秘密鍵の保管方式、年間費用、再発行条件を複数社で比較する。秘密鍵を通常のプロジェクトフォルダー、Git、配布ZIPへ保存しない。

## 実装時の作業

1. 証明書のPublisher名を確定する。
2. 署名方式に対応するelectron-builder設定を追加する。
3. 認証情報は環境変数またはCIの秘密情報として保存し、ソースへ記載しない。
4. `みお.exe`、アンインストーラー、インストーラーへタイムスタンプ付き署名を行う。
5. `Get-AuthenticodeSignature` と署名検証ツールで状態、署名者、タイムスタンプを確認する。
6. 別のWindows 10・11端末で発行者表示、SmartScreen、インストール、更新、アンインストールを確認する。
7. 署名後の成果物からSHA-256とリリースマニフェストを作り直す。

新規発行者は署名してもSmartScreen評価が直ちに十分にならない場合があるため、署名済み実機確認を省略しない。

## 公式資料

- Microsoft Artifact Signing Quickstart: https://learn.microsoft.com/azure/artifact-signing/quickstart
- Microsoft Artifact Signing: https://azure.microsoft.com/products/artifact-signing/
- electron-builder Windows Code Signing: https://www.electron.build/docs/features/code-signing/code-signing-win/
