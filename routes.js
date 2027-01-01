import schedule from './schedule.json' with { type: 'json' }
import highSpeed from './hsr.json' with { type: 'json' }

export const { date, trains } = schedule
export const counties = {...schedule.counties, 高鐵桃園:'桃園市', 高鐵彰化:'彰化縣', 高鐵雲林:'雲林縣', 高鐵嘉義:'嘉義縣'}
export const coords = {...schedule.coords, 高鐵桃園:[25.0131,121.2147], 高鐵彰化:[23.8743,120.574], 高鐵雲林:[23.7363,120.4172], 高鐵嘉義:[23.4594,120.3232]}
export const stations = [...new Set(trains.flatMap(([, stops]) => stops.map(([name]) => name)))]
  .sort((a,b) => a.localeCompare(b,'zh-TW'))

// A shared node represents a station complex. Keep each railway's name on the ticket.
const hubs='南港 臺北 板橋 高鐵桃園 六家 豐富 新烏日 高鐵彰化 高鐵雲林 高鐵嘉義 沙崙 新左營'.split(' ')
const hsrNames='南港 臺北 板橋 桃園 新竹 苗栗 臺中 彰化 雲林 嘉義 臺南 左營'.split(' ')
export const hsrOrigins = new Map(hsrNames.map((name,i)=>['高鐵'+name,hubs[i]]))
export const railName = name => hsrNames[hubs.indexOf(name)] || name
export const label = (name,hsr) => hsr && railName(name)!==name && !name.startsWith('高鐵')
  ? name+'／高鐵'+railName(name) : name
export const allStations = [...new Set([...stations,...hubs])]
const holidayDay = (Date.parse(date)-Date.parse('2026-12-31'))/86400000
export const holiday = holidayDay>=0 && holidayDay<=4
const day = holiday ? holidayDay : (new Date(date).getUTCDay()+6)%7
const express = highSpeed[holiday?1:0].filter(([,days])=>!days.length||days.includes(day))
  .map(([number,,stops])=>[number,stops.map(([i,t])=>[hubs[i],t,t])])

function departures(rows,hsr){
  return rows.flatMap(([train,stops])=>stops.slice(0,-1).map(([from,,dep],index)=>
    ({train,stops,from,dep,index,hsr})))
}
const rail=departures(trains,false).sort((a,b)=>a.dep-b.dep)
const combined=[...rail,...departures(express,true)].sort((a,b)=>a.dep-b.dep)

export function choices(station, time, limit, transfers=true, hsr=false) {
  const startOnHsr=hsrOrigins.has(station)
  const origin=hsrOrigins.get(station)??station
  const [h,m] = time ? time.split(':').map(Number) : [0,0]
  const byStation = new Map()
  const connections = new Map()
  const starts = new Set()
  // Process each possible boarding in time order. Among feasible incoming
  // journeys a later initial departure leaves more of the duration budget.
  for(const {train,stops,from,dep,index,hsr:fast} of hsr?combined:rail){
    if(dep<h*60+m || (startOnHsr && from===origin && !fast))continue
    let prior=null
    if(origin && from!==origin){
      if(!transfers) continue
      for(const r of connections.get(from)||[]){
        if(r.arr+(r.hsr===fast?5:15)>dep || (r.hsr===fast && r.train===train))continue
        if(!prior || r.dep>prior.dep || (r.dep===prior.dep && r.legs.length<prior.legs.length))prior=r
      }
      if(!prior)continue
    }
    const start=prior?.dep??dep
    for(let j=index+1;j<stops.length;j++){
      const [to,arr]=stops[j]
      const end=arr<dep?arr+1440:arr
      const duration=end-start
      if(limit && duration>limit)break
      if(!duration || to===origin || to===from)continue
      starts.add(from)
      // Without an origin every possible destination has a direct final leg.
      // Pick an eligible start and run the full search when drawing.
      if(!origin && byStation.has(to))continue
      const existing=byStation.get(to)?.[0]
      const better=!existing || (time ? end<existing.end || (end===existing.end && duration<existing.duration)
        : duration<existing.duration)
      if(!better && (!transfers || !origin))continue
      const leg={from,to,dep,arr,train,hsr:fast}
      const r={...leg,from:origin||from,dep:start,end,duration,date,legs:prior?[...prior.legs,leg]:[leg]}
      if(better || (existing.end===end && existing.duration===duration && existing.legs.length>r.legs.length))byStation.set(to,[r])
      if(transfers && origin && end<1440){
        const list=connections.get(to)||[]
        if(!list.some(a=>a.hsr===fast && a.arr<=arr && a.dep>=start && a.legs.length<=r.legs.length)){
          list.push(r)
          connections.set(to,list)
        }
      }
    }
  }
  if(!origin && starts.size)byStation.randomOrigin=()=>choices(pick([...starts]),time,limit,transfers,hsr)
  return byStation
}

const pick = items => items[Math.floor(Math.random()*items.length)]
export function draw(options, previous) {
  const candidates=options.randomOrigin?.()??options
  const destinations = [...candidates.keys()].filter(name => candidates.size===1 || name!==previous)
  return candidates.get(pick(destinations))?.[0]??null
}
