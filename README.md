# Clean Link for Threads

一鍵複製去除追蹤碼的 Threads 貼文連結。

在 Threads 每則貼文的按鈕列最右邊加一顆 🔗 按鈕，按下後複製乾淨網址：

```
https://www.threads.com/@user/post/ABC123?xmt=AQGz...&slof=1
→ https://www.threads.com/@user/post/ABC123
```

- 不需要任何權限，不收集任何資料
- 外觀沿用原生按鈕，支援深色模式

> 第三方製作，與 Meta / Threads 官方無關。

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

- 以 `svg[title="分享"]`（含多語系）定位每則貼文的按鈕列
- 複製該列最後一顆按鈕的 DOM 外殼，換上自己的 icon，確保樣式一致
- 從按鈕往上找最近的 `a[href*="/post/"] time` 取得貼文網址，只保留 `/@user/post/ID`
- `MutationObserver` 處理無限捲動載入的新貼文

Threads 改版導致按鈕消失時，通常只需要調整 `content.js` 裡的選擇器。

## License

MIT
