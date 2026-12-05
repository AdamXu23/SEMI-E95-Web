# SEMI-E95-Web

以 React 和 Vite 建立的半導體設備操作介面。原型採用繁體中文，以 PVD-03 物理氣相沉積設備示範批次操作、配方載入、警報確認、維護診斷與事件查閱。

## 啟動

使用 Node.js 20.19+ 或 22.12+。

```sh
npm install
npm run dev
```

使用 `npm run build` 產生 `dist/` 靜態檔案，或使用 `npm run preview` 預覽建置結果。

## 模擬流程

- 預設批次處於運轉中，每五秒增加 1% 進度。可暫停、繼續或停止。停止後進度歸零。
- 批次待機或完成時可載入其他配方。啟動新一輪模擬後，進度從零開始。
- 警報確認會寫入當次事件紀錄。確認代表操作員知悉警報，設備診斷仍保有警告狀態。
- 所有狀態使用前端記憶體，重新整理頁面會重置。模擬資料與操作不會傳送至設備控制器。

## 規範依據

介面參考 [SEMI E95 公開摘要](https://store-us.semi.org/products/e09500-semi-e95-specification-for-human-interface-for-semiconductor-manufacturing-equipment) 所述的半導體設備人機介面與操作一致性目標，採用固定位置的機臺識別與狀態、清楚的功能導覽、帶文字的警報狀態，以及操作確認。這些是原型的設計選擇。SEMI 官方將 E95-1101（Reapproved 0307）列為 Inactive，本原型尚未依授權全文進行逐條驗證。

## GitHub Pages

[開啟機臺操作台](https://adamxu23.github.io/SEMI-E95-Web/)

GitHub Pages 從 `gh-pages` 分支根目錄發布。更新網站時，執行 `npm run build -- --base /SEMI-E95-Web/`，將 `dist/` 內容更新至該分支的根目錄，保留 `.nojekyll`，再提交和推送。
