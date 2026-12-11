# 閉伊川水門のMatterport施設ガイド（試作）

12月10日、既存の点群3D空間から開ける施設別ガイドを追加。入口は `/matterport/facilities/`。既存ツアーの公開名は「Miyako」で、撮影した設備名が特定できないため「宮古の公開スキャン」として案内する。水門の扉・管理橋・操作室を仮の紹介対象とし、施設ごとの実写URLは準備中とする。[岩手県の閉伊川水門かわら版](https://www.pref.iwate.jp/engan/miya_doboku/1068764/1068765/1034800.html)

## ツアーを入れる

1. 見学する場所を選び、「この場所にMatterportを入れて試す」を開く。
2. Matterportの共有URLを貼り、「プレビューする」を押す。1つのスキャンの複数の場所を紹介する場合は、各場所で取得した視点付きリンクを使う。プレビューURLはこのタブのセッション内に施設別に保存する。「入力したURLを解除」で既定の表示に戻る。[Matterportの視点付きリンク](https://support.matterport.com/s/article/How-to-Connect-Two-or-More-Spaces-with-Mattertags-and-Deep-Links?language=en_US)
3. 全員に表示するには、[施設一覧](../../src/lib/content/matterportFacilities.ts)の該当施設の `url: null` を、公開してよい共有URLに変更してビルドする。施設の追加は同じ一覧に固有の英数字・ハイフンの `slug`、名称、説明、URLを1件追加する。Matterport側でも埋め込みを許可した空間を使用する。

登録前は施設の説明と水門全体の3Dモデルへのリンクを表示する。登録後は見学開始時に対象のツアーを読み込む。埋め込みを表示できない端末では「Matterportで開く」から直接開ける。施設の動作や重畳精度を評価する現地ARとは別ページ。

## 12月10日の確認

- Node 22で型エラー0、単体テスト96件成功。PagesとCloudflareの本番ビルドおよび静的アセットを確認。
- Playwrightで新規2件が両ベースパスで成功。施設切り替え、見学の開始・終了、視点付きURLのタブ内保存、解除、未登録施設と不正URLの表示を確認した。ルート配信では既存スキャンビューアの3件も成功。外部応答は試験用のHTMLを使った。
- 別にChromiumで既存の公開ツアーを実際に読み込み、HTTP 200と「Miyako - Matterport 3D Showcase」を確認。PC幅1100 pxとスマホ幅390 pxで表示を確認した。施設別の撮影内容と実機での見学は今後の確認項目。

## 12月11日　水門の図から室内を見学する（初版）

`/matterport/` と `/matterport/facilities/` の図上で、施設名または丸いピンを押すと同じタブで見学が始まる。ブラウザの「戻る」で次の施設を選べる。案内図は水門ビューアと同じ[水門モデル](../../public/models/suimon-kousin.glb)をBlenderで斜め上から正投影した静止画（1440 × 540、WebP、23,740バイト）。図を見る段階ではGLBやMatterportを読み込まない。

| 施設 | ご指定の公開スキャン | モデル上の位置 |
| --- | --- | --- |
| 開閉操作室 | [室内を見学](https://my.matterport.com/show/?m=vYNCrjgmwy7) | 仮位置 |
| 操作室・エンジンルーム | [室内を見学](https://my.matterport.com/show/?m=V6LDQn5Vb5J) | 仮位置 |

リンクには自動起動用の `play=1` を付ける。2026-12-11に両方の共有URLでHTTP 200を確認。既存の「宮古の公開スキャン」は施設別ガイドから見学できる。[Matterport公式のパラメータ説明](https://support.matterport.com/s/article/How-to-Connect-Two-or-More-Spaces-with-Mattertags-and-Deep-Links?language=en_US)

モデルのメッシュ名からは各室を特定できない。撮影した建屋が分かる外観写真や図面と照合できたら、[施設一覧](../../src/lib/content/matterportFacilities.ts)の `pin.x`（図の左からの%）と `pin.y`（上からの%）を更新し、仮位置の注記を見直す。モデルを実物に近づける後続作業では、屋根や窓の形と配置を現地写真で照合し、改修後のモデルから同じ構図で図を再出力する。今回の投影はBlender座標でモデル全体の中心から見て (1, −0.42, 0.5) の方向にカメラを置いたもの。

### 12月11日の確認（JST）

- Node 22で `npm run check` の型エラー0、`npm test` の単体テスト96件成功。
- `DEPLOY_TARGET=gh-pages` と `cloudflare` で `npm run build`、`node scripts/verify-production-assets.mjs dist`、`scripts/assert-no-lab.sh` を実行。
- `npm run test:e2e -- e2e/matterport-facilities.spec.ts` で両配信パスの図の読込・施設名のクリック・戻る操作・幅320pxのWebKitのピンタップを検証。Cloudflare用では既存の `e2e/scan-viewer.spec.ts` も対象。外部応答には試験用HTMLを使用。実機での室内移動と、撮影位置の現地照合は未検証。

## 12月11日午後　提供スケッチに合わせて修正

案内図と同じ向きに見て、右端の塔を「開閉操作室」、その右隣に描かれた建屋を「操作室・エンジンルーム」とした。上側のラベルは塔の屋上、下側のラベルは新しい建屋の壁を指す。それぞれのリンク先は上表の公開スキャンを使用する。根拠は12月11日に提供された手描きのスケッチ。建屋の外形と寸法は説明用で、現地の実測値は未登録。

回転できる `/viewer/` と案内図の描画には、共通の[建屋形状](../../src/lib/model/heigawaGuideAnnex.json)を使う。水門は既存のGLB、隣接建屋は基壇・外壁・屋根の3部材で表示する。現地ARの位置基準には既存の水門GLBを使う。

案内図を再生成する場合はリポジトリのルートで以下を実行する。スクリプトが出力する投影位置を[施設の目印](../../src/lib/content/heigawaGuidePins.json)の `x`・`y` に反映する。

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/render-matterport-guide.py -- /tmp/heigawa-guide.png
cwebp -quiet -q 85 /tmp/heigawa-guide.png -o public/images/matterport/heigawa-guide.webp
```

**修正後の検証（2026-12-11 JST）**

- Node 22の `npm run check` は型エラー0、`npm test` は96件成功。
- `npm run test:e2e -- e2e/matterport-facilities.spec.ts` で、2施設のリンクと案内図上の位置、320px幅でのタップをPages・Cloudflareの両パスで確認。各4件成功。
- `npm run test:e2e -- e2e/viewer-webgl.spec.ts` の実モデルを使う8件が成功。別途、Chromiumで3Dビューアを回転させて新しい建屋が水門の端に表示されることを目視確認。寸法と外観の現地照合は未実施。

## 12月11日　回転中の施設表示とAR・Matterportの紹介

- `/viewer/` は案内図と同じ側から見た水門を表示する。施設名から延びる線の先が、塔や建屋のどこを指すかを示す。ドラッグ、モデルの向き・全幅の変更、拡大、画面の縦横切替に対応する。名前を押すと対応するMatterportを同じタブで開く。奥に回った建屋にも目印を表示し、画面外へ出た点は隠す。
- 案内図を描くBlenderと3Dビューアは、同じモデルローカル座標を使用する。Three.jsのY-up座標をBlenderでは `(x, -z, y)` として扱う。[目印](../../src/lib/content/heigawaGuidePins.json)の `model` が共通の元データ。ビューアの描画後にモデル・ビュー・射影行列で画面へ投影する。独立したアニメーションループや地理座標の取得は不要。
- `/ar/` は柱の縦の輪郭と管理橋の上辺を図で示し、現地ARと平面ARの開始画面にリンクする。`/matterport/` は施設の見分け方、静止画からの見学、モデルを回して見学する方法を案内する。提供された現地写真30枚は手元で参照した。掲載画像は既存のモデルから描画したもの。AR紹介図の再生成は上記のBlenderコマンドの出力ファイル名の後に `--ar` を加え、`public/images/ar/heigawa-alignment.webp` にWebPを書き出す。

**検証（2026-12-11 JST）**　Node 22の `npm run check` で型エラー0、`npm test` で96件成功。Playwrightの施設ガイド6件では、320px幅のリンク、図の読込、現地ARと紹介ページの往復、実モデルの全幅変更・半回転・横向きでの施設選択を確認。テスト内のMatterport応答は模擬HTML。端末エミュレーションでのタッチドラッグとiOS実機での現地位置合わせは別の検証であり、今回の現地実測は未実施。
