# 下一站探險

React + Vite 的台鐵隨機旅行網站。使用 Node.js 24 執行 `npm ci` 和 `npm run dev`，以 `npm test` 測試並用 `npm run build` 產生靜態網站。

出發車站、最早發車時間及最長單程車程均可留空。按目的地等機率抽選，限同一班車直達。填入出發站與車程即可縮放地圖、點選站名和查看班次。時間以台灣當地時刻的分鐘計算，不含等車、轉車或回程。抽選紀錄保留在本機瀏覽器。

## 部署

在 GitHub 儲存庫的 Settings → Pages 將 Source 設為 GitHub Actions，再從 Actions → GitHub Pages → Run workflow 執行。推送 main 時也會部署。排程於台灣時間每日 00:15 和 05:15 嘗試更新。更新失敗時排程不會覆蓋線上版本，手動或推送部署可使用儲存庫內附班表。以頁尾班表日期為準。

## 資料來源

- 國營臺灣鐵路股份有限公司提供的[鐵路時刻表](https://data.gov.tw/dataset/6138)與[臺鐵車站基本資料集](https://data.gov.tw/dataset/33425)，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)使用。以 Python 3.11 以上執行 `python3 update.py` 即可重新取得台灣當日班表並轉換為 schedule.json。
- [g0v/twgeojson](https://github.com/g0v/twgeojson) 的 twCounty2010.geo.json 經簡化後作為 Leaflet 底圖。地圖僅供車站位置示意。
