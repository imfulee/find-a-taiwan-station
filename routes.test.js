import test from 'node:test'
import assert from 'node:assert/strict'
import {choices,stations,coords,draw} from './routes.js'

test('all active stations have coordinates in Taiwan',()=>{
  assert.ok(stations.length>200)
  for(const station of stations){
    const [lat,lng]=coords[station]
    assert.ok(lat>21 && lat<26 && lng>119 && lng<123,station)
  }
})
test('filter by departure and travel duration together',()=>{
  const options=choices('臺北','09:00',60)
  assert.ok(options.has('板橋'))
  assert.ok(!options.has('臺北'))
  for(const [to,routes] of options){
    for(const r of routes){
      assert.equal(r.from,'臺北')
      assert.equal(r.to,to)
      assert.ok(r.dep>=540 && r.duration>0 && r.duration<=60)
    }
  }
  assert.notEqual(draw(options,'板橋','09:00').to,'板橋')
})
test('random origin and no matches',()=>{
  const route=draw(choices('','',15))
  assert.ok(route.duration<=15 && route.from!==route.to)
  assert.equal(draw(choices('無此站','23:59',1)),null)
})
test('midnight rollover',()=>{
  for(const routes of choices('','23:00',120).values()){
    for(const r of routes) {
      assert.ok(r.dep>=1380)
      assert.equal((r.dep+r.duration)%1440,r.arr)
    }
  }
})

import {allStations,counties,label} from './routes.js'
test('every station is searchable by county, including HSR-only stations',()=>{
  for(const name of allStations){
    assert.match(counties[name],/^[^ ]{2}[縣市]$/)
    assert.equal(coords[name].length,2)
  }
  assert.equal(counties['高鐵桃園'],'桃園市')
  assert.equal(label('新烏日',true),'新烏日／高鐵臺中')
})
test('default permits TRA transfers and excludes high speed services',()=>{
  const direct=choices('臺北','08:00',180,false)
  const options=choices('臺北','08:00',180)
  assert.ok(options.size>direct.size)
  assert.ok(!options.has('高鐵桃園'))
  for(const [name,[r]] of options){
    assert.ok(r.legs.every(l=>!l.hsr))
    if(!direct.has(name)) assert.ok(r.legs.length>1)
  }
  for(const [r] of direct.values())assert.equal(r.legs.length,1)
})
test('independent HSR switch and timed change at a shared station',()=>{
  const direct=choices('臺北','08:00',120,false,true)
  assert.ok(direct.get('新左營')[0].legs[0].hsr)
  assert.ok(direct.has('高鐵桃園'))
  assert.ok(!choices('基隆','08:00',180,false,true).has('新左營'))
  const mixed=choices('基隆','08:00',180,true,true)
  const [south]=mixed.get('新左營')
  assert.ok(south.legs.some(l=>l.hsr))
  for(const [r] of mixed.values()){
    assert.ok(r.dep>=480 && r.duration<=180)
    assert.equal(r.duration,r.end-r.dep)
    for(let i=1;i<r.legs.length;i++){
      const a=r.legs[i-1],b=r.legs[i]
      assert.equal(a.to,b.from)
      assert.ok(b.dep-a.arr>=(a.hsr===b.hsr?5:15))
    }
  }
})

import {hsrOrigins} from './routes.js'
test('all 12 HSR origins board high-speed trains at the selected hub',()=>{
  assert.equal(hsrOrigins.size,12)
  for(const [station,hub] of hsrOrigins){
    assert.ok(counties[hub] && coords[hub])
    const direct=choices(station,'',180,false,true)
    assert.ok(direct.size>0)
    assert.ok(!direct.has(hub))
    for(const [trip] of direct.values()){
      assert.equal(trip.legs.length,1)
      assert.equal(trip.legs[0].from,hub)
      assert.ok(trip.legs[0].hsr)
    }
  }
})
test('HSR departure remains mandatory when changing to TRA',()=>{
  const mixed=choices('高鐵臺中','08:00',120,true,true)
  assert.ok([...mixed.values()].some(([trip])=>trip.legs.some(l=>!l.hsr)))
  for(const [trip] of mixed.values()){
    assert.equal(trip.legs[0].from,'新烏日')
    assert.ok(trip.legs[0].hsr)
  }
})
