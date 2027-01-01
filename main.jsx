import React,{useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {TrainFront,History,CircleHelp,MapPin,Clock3,Timer,Dices,X,ChevronDown,RotateCcw,Map,ArrowUpRight} from 'lucide-react'
import {stations,choices,draw,date} from './routes'
import Scene from './Scene'
import ReachMap,{Trip} from './Map'
import './style.css'

const Artwork=React.memo(Scene)
const normalize=s=>s.trim().replaceAll('台','臺').replace(/站$/,'')
function App(){
  const [station,setStation]=useState('')
  const [time,setTime]=useState('')
  const [limit,setLimit]=useState('')
  const [panel,setPanel]=useState('')
  const [trip,setTrip]=useState(null)
  const [history,setHistory]=useState(()=>{
    try{return JSON.parse(localStorage.getItem('trips'))||[]}catch{return []}
  })
  const modal=useRef()
  const origin=normalize(station)
  const invalid=station!==''&&!stations.includes(origin)
  const options=useMemo(()=>choices(origin,time,Number(limit)),[origin,time,limit])
  const showMap=!!(origin&&!invalid&&limit&&options.size)
  const open=type=>{setPanel(type);modal.current.showModal()}
  function random(){
    const next=draw(options,trip?.to,time)
    if(!next)return
    setTrip(next)
    const recent=[next,...history].slice(0,20)
    setHistory(recent)
    try{localStorage.setItem('trips',JSON.stringify(recent))}catch{}
    open('result')
  }
  return <>
    <main>
      <Artwork/>
      <header><div className="brand"><span><TrainFront size={25}/></span>下一站探險</div>
        <nav><button onClick={()=>open('history')}><History/>抽選紀錄</button>
        <button onClick={()=>open('help')} aria-label="使用說明"><CircleHelp/></button></nav>
      </header>
      <section className="hero">
        <div className="kicker">TAIWAN RAILWAY TRIP</div>
        <h1>今天，去<span>哪一站</span>？</h1>
        <p>隨機抽一個台鐵車站，展開一場未知的旅行。</p>
      </section>
      <form onSubmit={e=>{e.preventDefault();random()}}>
        <div className="fields">
          <label><b><MapPin/>出發車站</b>
            <div className="input"><input placeholder="不限車站" list="stations" value={station} onChange={e=>setStation(e.target.value)} onFocus={e=>e.target.select()}/><ChevronDown/></div>
            <datalist id="stations">{stations.map(name=><option key={name} value={name.replaceAll('臺','台')}/>)}</datalist>
          </label>
          <label><b><Clock3/>出發時間</b>
            <div className="input time">{!time&&<span>不限時間</span>}
              <input aria-label="出發時間" type="time" className={time?'':'empty'} value={time} onChange={e=>setTime(e.target.value)} onClick={e=>{try{e.target.showPicker()}catch{}}}/><ChevronDown/></div>
          </label>
          <label><b><Timer/>最長車程</b>
            <div className="input"><select value={limit} onChange={e=>setLimit(e.target.value)}>
              <option value="">不限車程</option>
              {[15,30,45,60,90,120,150,180,240,300,360].map(n=><option key={n} value={n}>{n%60?n+' 分鐘':n/60+' 小時'}內</option>)}
            </select><ChevronDown/></div>
          </label>
          <button className="go" disabled={!options.size}><Dices/>隨機抽一站</button>
        </div>
        <div className="hint" aria-live="polite">
          {invalid?'請從清單選擇台鐵車站':!options.size?'沒有符合的直達班次，請提早出發或放寬車程。':
            showMap?<a href="#map"><Map/>查看 {options.size} 個可抵達車站 ↓</a>:
            '所有欄位皆為選填，留空即可隨機探索全台'}
          {(station||time||limit)&&<button type="button" onClick={()=>{setStation('');setTime('');setLimit('')}}><RotateCcw/>重設</button>}
        </div>
      </form>
    </main>
    {showMap&&<ReachMap origin={origin} options={options} time={time} onSelect={r=>{setTrip(r);open('detail')}}/>}
    <footer><a href="https://data.gov.tw/dataset/6138">台鐵班表</a> {date}　·　僅供參考，出發前請查詢<a href="https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip112/gobytime">台鐵官網</a></footer>
    <dialog ref={modal} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <article>
        <button className="close" aria-label="關閉" onClick={()=>modal.current.close()}><X/></button>
        {panel==='help'?<>
          <h2>如何探索？</h2>
          <p>直接抽選，或先填入任一條件。沒指定出發站時，系統會一起抽出起點。</p>
          <p>出發時間代表最早發車時間。最長車程只計算單程直達的乘車時間，不含等車或回程。</p>
          <p>選好出發站和最長車程，就能在下方地圖瀏覽直達站。使用滾輪或雙指縮放，點選站點查看班次。</p>
          <p>使用 {date} 的<a href="https://data.gov.tw/dataset/6138">台鐵時刻表</a>和<a href="https://data.gov.tw/dataset/33425">車站資料</a>，不含即時誤點或座位資訊。</p>
        </>:panel==='history'?<>
          <h2>抽選紀錄</h2>
          {!history.length&&<p>還沒有紀錄，來抽出第一站吧！</p>}
          {history.map((r,i)=><button key={i} className="past" onClick={()=>{setTrip(r);open('detail')}}>{r.date}<Trip trip={r}/></button>)}
        </>:trip&&<div className="result">
          <div className="kicker">你的下一站</div><h2>{trip.to}站</h2>
          <Trip trip={trip}/><p>{trip.date} 參考班次</p>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trip.to+'火車站 台灣')}`} target="_blank" rel="noreferrer">探索車站周邊 <ArrowUpRight size={16}/></a>
          <button className="go" disabled={!options.size} onClick={random}><Dices/>再抽一次</button>
        </div>}
      </article>
    </dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
