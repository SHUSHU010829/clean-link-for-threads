# Chrome Web Store 上架資料：Clean Link for Threads & Instagram

## 名稱
Clean Link for Threads & Instagram

## 簡短說明（132 字元內）
一鍵複製去除追蹤碼的 Threads 與 Instagram 貼文連結。
Copy clean Threads and Instagram post links without tracking parameters in one click.

## 詳細說明

**繁體中文**

在 Threads 與 Instagram 每則貼文的按鈕列加上一顆連結按鈕。按下去就會複製這則貼文的乾淨網址，追蹤參數都會去掉：

- Threads：`https://www.threads.com/@user/post/ID`，去掉 `xmt`、`slof`
- Instagram：`https://www.instagram.com/p/ID/`，去掉 `igsh`、`igshid`、`img_index`、`utm_*`，並省略網址中多餘的使用者名稱

- 一鍵複製，不用先開分享選單
- 支援 Threads 動態與貼文頁、Instagram 動態、貼文、彈出視窗與連續短片
- 按鈕外觀與原生按鈕一致，支援深色模式
- 不需要任何權限，不收集、不傳送任何資料

本擴充功能為第三方製作，與 Meta、Threads 或 Instagram 官方無關。

**English**

Adds a link button to the action bar of every Threads and Instagram post. One click copies a clean post URL with tracking parameters removed:

- Threads: `https://www.threads.com/@user/post/ID` — drops `xmt`, `slof`
- Instagram: `https://www.instagram.com/p/ID/` — drops `igsh`, `igshid`, `img_index`, `utm_*`, and the redundant username in the path

- One-click copy, no share menu needed
- Works on Threads feed and post pages, and on Instagram feed, post pages, modals and reels
- Matches the native button style, works in dark mode
- Requires no permissions; collects and sends no data

This is an independent extension and is not affiliated with Meta, Threads or Instagram.

## 類別
工具（Tools）

## 單一用途說明（Single purpose）
在 Threads 與 Instagram 貼文上加入按鈕，複製去除追蹤參數的貼文連結。

## 權限說明
不要求任何權限。內容腳本只在 threads.com / threads.net / instagram.com 執行，用來插入按鈕和讀取貼文連結。

## 資料使用（Privacy practices）
- 勾選：不收集任何使用者資料
- 三項聲明全部勾選（不販售資料、不用於無關用途、不用於信用評估）
- 隱私權政策網址：如果後台要求填寫，可以放一頁寫著「本擴充功能不收集、不儲存、不傳送任何資料」的頁面（例如 shuyuan.tw 下的一頁）

## 素材清單
- [x] 圖示 128×128（已附在擴充功能資料夾 icon128.png）
- [ ] 截圖 1280×800 或 640×400，至少 1 張：建議拍 Threads 與 Instagram 各一張按鈕列特寫，加上「已複製乾淨連結」提示
- [ ] （選填）小型宣傳圖 440×280

## 改版備註（v1.1.0）
- 名稱從「Clean Link for Threads」改為「Clean Link for Threads & Instagram」
- `matches` 新增 `https://www.instagram.com/*`、`https://instagram.com/*`；
  既有使用者更新後，Chrome 會因為新增網站而要求重新授權，說明欄位記得同步更新
