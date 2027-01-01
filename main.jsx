import React,{useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {TrainFront,History,CircleHelp,MapPin,Clock3,Timer,Dices,X,ChevronDown,RotateCcw,Map} from 'lucide-react'
import {stations,choices,draw,date,hsrOrigins,counties,label,holiday} from './routes'
import Scene from './Scene'
import ReachMap,{Trip,StationLink} from './Map'
import './style.css'

const Artwork=React.memo(Scene)
const normalize=s=>s.trim().replaceAll('台','臺').replace(/站$/,'')
const cities='基隆市 臺北市 新北市 桃園市 新竹市 新竹縣 苗栗縣 臺中市 彰化縣 南投縣 雲林縣 嘉義市 嘉義縣 臺南市 高雄市 屏東縣 宜蘭縣 花蓮縣 臺東縣'.split(' ')
function StationPicker({choose}){
  const [city,setCity]=useState('')
  const [search,setSearch]=useState('')
  const matches=(name,county)=>(!city||city===county) && normalize(county+name).includes(normalize(search))
  const groups=[
    ['高鐵', [...hsrOrigins.keys()].filter(n=>matches(n,counties[hsrOrigins.get(n)]))],
    ...cities.map(c=>[c,stations.filter(n=>counties[n]===c && matches(n,c))])
  ].filter(([,names])=>names.length)
  return <>
    <h2>選擇出發車站</h2>
    <div className="search">
      <select aria-label="縣市" value={city} onChange={e=>{setCity(e.target.value);setSearch('')}}>
        <option value="">所有縣市</option>{cities.map(c=><option key={c}>{c}</option>)}
      </select>
      <input type="search" placeholder="搜尋車站" value={search} onChange={e=>setSearch(e.target.value)}/>
    </div>
    <div className="groups">
      <button onClick={()=>choose('')}>不限車站</button>
      {!groups.length&&<p>查無車站，請更換縣市或關鍵字。</p>}
      {groups.map(([c,names])=><section key={c} className={c==='高鐵'?'hsrGroup':undefined}><h3>{c}</h3><div>
        {names.map(n=><button key={n} onClick={()=>choose(n)}>{n}</button>)}
      </div></section>)}
    </div>
  </>
}
function App(){
  const [transfers,setTransfers]=useState(true)
  const [hsr,setHsr]=useState(false)
  const [station,setStation]=useState('')
  const [time,setTime]=useState('')
  const [limit,setLimit]=useState('')
  const [panel,setPanel]=useState('')
  const [trip,setTrip]=useState(null)
  const [history,setHistory]=useState(()=>{
    try{return JSON.parse(localStorage.getItem('trips'))||[]}catch{return []}
  })
  const modal=useRef()
  const origin=hsrOrigins.get(station)??station
  function chooseStation(name){
    setStation(name)
    if(hsrOrigins.has(name))setHsr(true)
    if(!name){
      setTime('')
      setLimit('')
    }
  }

  const options=useMemo(()=>choices(station,time,Number(limit),transfers,hsr),[station,time,limit,transfers,hsr])
  const showMap=!!(origin&&limit&&options.size)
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
        <p>隨機抽一個車站，展開一場未知的旅行。</p>
      </section>
      <form onSubmit={e=>{e.preventDefault();random()}}>
        <div className="fields">
          <div className="station"><div className="stationTitle"><b><MapPin/>出發車站</b>{origin&&<StationLink name={origin} hsr={hsrOrigins.has(station)}/>}</div>
            <button type="button" className="input" onClick={()=>open('station')}><span>{station||'不限車站'}</span><ChevronDown/></button>
          </div>
          <label><b><Clock3/>出發時間</b>
            <div className="input time">{!time&&<span>不限時間</span>}
              <input disabled={!origin} aria-label="出發時間" type="time" className={time?'':'empty'} value={time} onChange={e=>setTime(e.target.value)} onClick={e=>{try{e.target.showPicker()}catch{}}}/><ChevronDown/></div>
          </label>
          <label><b><Timer/>最長車程</b>
            <div className="input"><select disabled={!origin} value={limit} onChange={e=>setLimit(e.target.value)}>
              <option value="">不限車程</option>
              {[15,30,45,60,90,120,150,180,240,300,360].map(n=><option key={n} value={n}>{n%60?n+' 分鐘':n/60+' 小時'}內</option>)}
            </select><ChevronDown/></div>
          </label>
          <button className="go" disabled={!options.size}><Dices/>隨機抽一站</button>
        </div>
        <div className="switches">
          <label><input type="checkbox" role="switch" checked={transfers} onChange={e=>setTransfers(e.target.checked)}/>包含轉車</label>
          <label><input type="checkbox" role="switch" checked={hsr} onChange={e=>{
            setHsr(e.target.checked)
            if(!e.target.checked && hsrOrigins.has(station))chooseStation('')
          }}/>包含高鐵</label>
        </div>
        <div className="hint" aria-live="polite">
          {!options.size?'沒有符合的班次，請提早出發或放寬車程。':
            showMap?<a href="#map"><Map/>查看 {options.size} 個可抵達車站 ↓</a>:
            origin?'設定最長車程即可查看可抵達車站':'可直接抽選，或先選出發站再設定時間與車程'}
          {(station||time||limit||!transfers||hsr)&&<button type="button" onClick={()=>{chooseStation('');setHsr(false);setTransfers(true)}}><RotateCcw/>重設</button>}
        </div>
      </form>
    </main>
    {showMap&&<ReachMap origin={origin} station={station} hsr={hsr} options={options} time={time} onSelect={r=>{setTrip(r);open('detail')}}/>}
    <footer><a href="https://data.gov.tw/dataset/6138">台鐵班表</a> {date} {hsr&&<span> · <a href="https://www.thsrc.com.tw/ArticleContent/a3b630bb-1066-4352-a1ef-58c7b4e8ef7c">高鐵{holiday?'元旦疏運':'常態'}班表</a>（中途站以發車時間估算，請核對當日班次）</span>}　·　僅供參考，出發前請查詢<a href="https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip112/gobytime">台鐵官網</a></footer>
    <dialog className={panel==='station'?'picker':''} ref={modal} onClose={()=>setPanel('')} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <article>
        <button className="close" aria-label="關閉" onClick={()=>modal.current.close()}><X/></button>
        {panel==='station'?<StationPicker choose={name=>{chooseStation(name);modal.current.close()}}/>:panel==='help'?<>
          <h2>如何探索？</h2>
          <p>選好出發站後，就能設定出發時間與最長車程。選擇高鐵站會自動開啟「包含高鐵」，第一段搭高鐵。沒指定出發站時，系統會一起抽出起點。</p>
          <p>出發時間代表最早發車時間。最長車程包含途中等車，不含出發前等待或回程。同系統轉車至少預留 5 分鐘，台鐵與高鐵間至少 15 分鐘。請依現場狀況預留步行時間。</p>
          <p>選好出發站和最長車程，就能在下方地圖瀏覽可達站。使用滾輪或雙指縮放，點選站點查看班次。</p>
          <p>使用 {date} 的<a href="https://data.gov.tw/dataset/6138">台鐵時刻表</a>和<a href="https://data.gov.tw/dataset/33425">車站資料</a>，不含即時誤點或座位資訊。</p>
        </>:panel==='history'?<>
          <h2>抽選紀錄</h2>
          {!history.length&&<p>還沒有紀錄，來抽出第一站吧！</p>}
          {history.map((r,i)=><button key={i} className="past" onClick={()=>{setTrip(r);open('detail')}}>{r.date}<Trip trip={r}/></button>)}
        </>:panel&&trip&&<div className="result">
          <div className="kicker">你的下一站</div><h2>{label(trip.to,trip.legs?.at(-1)?.hsr)}站</h2>
          <Trip trip={trip}/><p>{trip.date} 參考班次{trip.legs?.some(l=>l.hsr)&&<><br/>高鐵中途站為估算時間，請核對當日班次。</>}</p>
          <StationLink name={trip.to} hsr={trip.legs?.at(-1)?.hsr}/>
          <button className="go" disabled={!options.size} onClick={random}><Dices/>再抽一次</button>
        </div>}
      </article>
    </dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
