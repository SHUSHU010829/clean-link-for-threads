# Clean Link for Threads & Instagram

一鍵複製去除追蹤碼的 Threads 與 Instagram 貼文連結。

在每則貼文的按鈕列加一顆 🔗 按鈕，按下後複製乾淨網址：

```
https://www.threads.com/@user/post/ABC123?xmt=AQGz...&slof=1
→ https://www.threads.com/@user/post/ABC123

https://www.instagram.com/user/p/DABC123/?igsh=MzRlODBi...&img_index=1
→ https://www.instagram.com/p/DABC123/
```

- 不需要任何權限，不收集任何資料
- 外觀沿用原生按鈕，支援深色模式

> 第三方製作，與 Meta / Threads / Instagram 官方無關。

## 支援範圍

| 網站 | 支援的頁面 | 按鈕位置 |
| --- | --- | --- |
| Threads | 首頁動態、貼文頁 | 按鈕列最右邊（儲存之後） |
| Instagram | 首頁動態、貼文頁與彈出視窗、連續短片 | 分享按鈕右邊 |

Instagram 的連結會一併正規化：去掉使用者名稱前綴、`/reels/` 改成 `/reel/`，並移除 `igsh`、`igshid`、`img_index`、`utm_*` 等參數。

## 本機安裝

1. 打開 `chrome://extensions`，開啟「開發人員模式」
2. 按「載入未封裝項目」，選 `extension/` 資料夾

## 打包上架

```bash
./scripts/pack.sh   # 產出 dist/clean-link-for-threads-v<version>.zip
```

上架前記得更新 `extension/manifest.json` 的 `version`。商店說明文字見 [`docs/store-listing.md`](docs/store-listing.md)。

## 結構

```
extension/   擴充功能本體（manifest、content script、圖示）
assets/      圖示原始 SVG
docs/        商店上架資料
scripts/     打包 script
```

## 運作方式

`content.js` 是一份共用流程加上兩個站台設定（`SITES`）：

- 用各語系的「分享」字樣比對 `svg[title*=…]` / `svg[aria-label*=…]` 定位按鈕列
  （substring 比對，所以 Instagram 的「分享貼文 / Share Post」也會中）
- `findCell()` 從分享鈕往上找「只包著這一顆按鈕的最外層」，它的 parent 就是按鈕列，
  兩個站台共用同一套判斷
- 複製一顆原生按鈕的 DOM 外殼（Threads 用儲存鈕、Instagram 用分享鈕本身），
  換上自己的 icon，確保樣式與 hover 一致
- 外殼裡的數字（Instagram 的分享次數、Threads 的按讚數）會清掉，只留 icon
- Instagram 兩種版面的落點不同，用「整組裡有幾顆 icon」判斷：
  - 動態牆是橫的一列，icon 與數字平鋪成兄弟節點 → 複製分享鈕本身，
    插在分享次數後面（次數本身也是 `role="button"`，所以用「有沒有 icon」判斷而不是 role）
  - reels 是直的一欄，每個動作連同次數包在自己的小 div 裡 → 複製整組、插在整組後面，
    間距才會跟其他動作一致
- 取得網址：Threads 找 `a[href*="/post/"] time`；Instagram 先找帶 `<time>` 的貼文連結，
  再退回容器內任何貼文連結，最後退回網址列
- `MutationObserver` 處理無限捲動載入的新貼文

改版導致按鈕消失時，通常只需要調整對應站台設定裡的選擇器。要支援新站台，在 `SITES`
加一筆（icon 大小、顏色、外殼來源、插入位置、取網址的函式）並在 manifest 補上 `matches`。

## License

MIT
