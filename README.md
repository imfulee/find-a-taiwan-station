# 下一站探險

React + Vite 的台灣鐵路隨機旅行網站。使用 Node.js 24 執行 `npm ci` 和 `npm run dev`，以 `npm test` 測試並用 `npm run build` 產生靜態網站。

出發車站、最早發車時間及最長單程車程均可留空。可按縣市或站名找出發站。未指定時先抽出發站，再從可達目的地等機率抽選。填入出發站與車程即可縮放地圖、點選站名和查看班次。時間以台灣當地時刻的分鐘計算，包含轉車等候，不含出發前等待與回程。抽選紀錄保留在本機瀏覽器。

預設允許轉車，不含高鐵。台鐵與高鐵間至少留 15 分鐘，同系統至少留 5 分鐘。轉乘限同日接續，末班可跨日抵達。共站或步行可轉乘的站點合併顯示，行程依各段實際營運系統列出站名。填入出發時間時選最早抵達的行程，否則選最短車程。

## 部署

在 GitHub 儲存庫的 Settings → Pages 將 Source 設為 GitHub Actions，再從 Actions → GitHub Pages → Run workflow 執行。推送 main 時也會部署。排程於台灣時間每日 00:15 和 05:15 嘗試更新台鐵班表。更新失敗時排程不會覆蓋線上版本，手動或推送部署可使用儲存庫內附班表。以頁尾班表日期為準。

## 資料來源

- 國營臺灣鐵路股份有限公司提供的[鐵路時刻表](https://data.gov.tw/dataset/6138)與[臺鐵車站基本資料集](https://data.gov.tw/dataset/33425)，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)使用。以 Python 3.11 以上執行 `python3 update.py` 即可重新取得台灣當日班表並轉換為 schedule.json。
- [g0v/twgeojson](https://github.com/g0v/twgeojson) 的 twCounty2010.geo.json 經簡化後作為 Leaflet 底圖。地圖僅供車站位置示意。
- [台灣高鐵時刻表](https://www.thsrc.com.tw/ArticleContent/a3b630bb-1066-4352-a1ef-58c7b4e8ef7c)的 2026/2/2 起適用常態表及 2026/12/31 至 2027/1/4 元旦疏運表，已轉為 hsr.json。兩組班次依序記錄車次、行駛日、停站與分鐘。常態表以週一為 0，元旦表以 12/31 為 0，空陣列代表每日。站序從南港 0 至左營 11。中途站使用公布發車時間估算抵達時間。高鐵資料為靜態快照，其他假期異動及臨時加班車請查官網。
