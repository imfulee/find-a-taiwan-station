import React, {useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import land from './taiwan.json'
import {coords,label,railName} from './routes'
import {Maximize, MapPinned, ArrowUpRight} from 'lucide-react'

export const clock = minutes => [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
export function StationLink({name,hsr}){
  // Shared stations can have separate TRA and HSR entrances.
  const query=hsr ? '高鐵'+railName(name)+'站 台灣' : coords[name]?.join(',') || name+'車站 台灣'
  return <a className="stationLink" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
    target="_blank" rel="noopener noreferrer" aria-label={`在 Google Maps 開啟${label(name,hsr)}站`}>
    Google Maps <ArrowUpRight size={15}/>
  </a>
}

export function Trip({trip}) {
  const legs=trip.legs||[trip]
  return <div className="trip">
    {legs.map((leg,i)=><div key={i}>
      {i>0&&<small>轉車等候 {leg.dep-legs[i-1].arr} 分鐘</small>}
      <div>{leg.hsr?'高鐵':'台鐵'} {leg.train} 次</div>
      {leg.hsr?railName(leg.from):leg.from} {clock(leg.dep)} → {leg.hsr?railName(leg.to):leg.to} {leg.arr<leg.dep?'次日 ':''}{clock(leg.arr)}
    </div>)}
    <small>{legs.length===1?'直達':'轉車 '+(legs.length-1)+' 次'} · 共 {trip.duration} 分鐘</small>
  </div>
}

export default function ReachMap({origin,station,options,time,hsr,onSelect}){
  const focus=useRef(), box=useRef(), reset=useRef(), pins=useRef()
  const [active,setActive]=useState('')
  const routes=Array.from(options.values(),list=>list[0]).sort((a,b)=>a.duration-b.duration)

  useEffect(()=>{
    const map=L.map(box.current,{zoomAnimation:false,minZoom:7,maxZoom:15,zoomSnap:.25,attributionControl:false,
      maxBounds:[[19,116],[28,126]]})
    land.forEach((polygon,i)=>L.polygon(polygon,{interactive:false,color:'#fffde8',weight:1.3,fillOpacity:1,
      fillColor:['#a7c57b','#bdd48d','#91b76e','#aacf88'][i%4]}).addTo(map))
    const bounds=L.latLngBounds([coords[origin],...Array.from(options.keys(),name=>coords[name])])
    focus.current=name=>map.panTo(coords[name],{animate:false})
    reset.current=()=>map.fitBounds(bounds,{padding:[42,42],maxZoom:12})
    reset.current()
    pins.current=new Map()
    for(const name of [...options.keys(),origin]){
      const start=name===origin
      const dot=L.circleMarker(coords[name],{radius:start?9:6,weight:2,color:'white',fillColor:start?'#fb652b':'#007a79',fillOpacity:1})
        .addTo(map).bindTooltip(start?station:label(name,hsr),{permanent:start,direction:'top',offset:[0,-7]})
      if(!start) dot.on('click',()=>{setActive(name);dot.openTooltip()})
      pins.current.set(name,dot)
    }
    const observer=new ResizeObserver(()=>map.invalidateSize())
    observer.observe(box.current)
    setActive('')
    return ()=>{observer.disconnect();map.remove()}
  },[options,origin,station,hsr])
  const selected=routes.find(r=>r.to===active)
  return <section className="mapCard" id="map">
    <h2><MapPinned/> 可抵達的車站 <small>{routes.length} 站</small></h2>
    <div className="legend"><i/> {station}出發　<i/> 可達站　·　{time?'最早抵達':'最短車程'}</div>
    <div className="explore">
      <div className="mapWrap">
        <div ref={box} className="map" aria-label="台灣可達車站地圖"/>
        <button className="reset" aria-label="顯示全部站點" onClick={()=>reset.current()}><Maximize size={19}/></button>
        {selected&&<div className="info">
          <Trip trip={selected}/>
          <div className="mapActions">
            <StationLink name={selected.to} hsr={selected.hsr}/>
            <button onClick={()=>onSelect(selected)}>查看目的地 →</button>
          </div>
        </div>}
      </div>
      <div className="list">{routes.map(r=><button key={r.to} className={active===r.to?'active':''}
        onClick={()=>{setActive(r.to);focus.current(r.to);const pin=pins.current.get(r.to);pin.bringToFront().openTooltip()}}>
        <b>{label(r.to,r.hsr)}</b><span>{r.legs.length>1?`轉 ${r.legs.length-1} 次`:"直達"}{r.legs.some(l=>l.hsr)?" · 高鐵":""}<br/>{clock(r.dep)} 發 · {r.duration} 分</span></button>)}</div>
    </div>
    <small>地圖資料來自 <a href="https://github.com/g0v/twgeojson">g0v / twgeojson</a> · Leaflet</small>
  </section>
}
