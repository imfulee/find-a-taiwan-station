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
