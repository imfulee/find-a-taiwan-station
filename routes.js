import schedule from './schedule.json' with { type: 'json' }

export const { date, trains, coords } = schedule
export const stations = [...new Set(trains.flatMap(([, stops]) => stops.map(([name]) => name)))]
  .sort((a,b) => a.localeCompare(b,'zh-TW'))

export function choices(origin, time, limit) {
  const [h,m] = time ? time.split(':').map(Number) : [0,0]
  const byStation = new Map()
  for (const [train, stops] of trains) {
    for (let i=0; i<stops.length-1; i++) {
      const [from,,dep] = stops[i]
      if ((origin && origin !== from) || dep < h*60+m) continue
      for (const [to,arr] of stops.slice(i+1)) {
        const duration = (arr-dep+1440)%1440
        if (to===from || !duration || (limit && duration>limit)) continue
        if (!byStation.has(to)) byStation.set(to, [])
        byStation.get(to).push({from,to,dep,arr,duration,train,date})
      }
    }
  }
  return byStation
}

export function draw(options, previous, time) {
  const destinations = [...options.keys()].filter(name => options.size===1 || name!==previous)
  const pick = items => items[Math.floor(Math.random()*items.length)]
  const routes = options.get(pick(destinations))
  if (!routes) return null
  return time ? routes.reduce((a,b) => a.dep<b.dep ? a : b) : pick(routes)
}
