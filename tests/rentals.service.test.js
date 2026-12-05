const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createService, distanceKm } = require('../src/services/rentals.service');
function mock({full=false, missing=false, completed=false, failUpdate=false}={}) {
  const calls=[];
  const client={release(){calls.push('RELEASE');},async query(sql,params){
    const q=sql.trim(); calls.push(q);
    if(q.startsWith('SELECT * FROM rentals')) return {rows:missing?[]:[{bike_id:'7', start_station_id:'1', rental_status:completed?'completed':'active',end_time:null}]};
    if(q.startsWith('SELECT * FROM bikes')) return {rows:[{bike_status:'rented',lock_state:'unlocked'}]};
    if(q.startsWith('SELECT * FROM stations')) return {rows:[{capacity:3,station_status:'active',latitude:'30',longitude:'31.01'}]};
    if(q.startsWith('SELECT COUNT')) return {rows:[{occupied:full?3:1}]};
    if(q.startsWith('SELECT latitude')) return {rows:[{latitude:'30',longitude:'31'}]};
    if(q.startsWith('UPDATE rentals')) return {rows:[{rental_status:'completed',distance_km:params[2],co2_saved_g:params[3],calories_burned:params[4]}]};
    if(q.startsWith('UPDATE bikes')) {
      assert.match(q, /bike_status = 'available'/);
      assert.match(q, /lock_state = 'locked'/);
      assert.match(q, /station_id = \$2/);
      assert.deepEqual(params, ['7','3','30','31.01']);
      if(failUpdate) throw Error('simulated failure');
    }
    return {rows:[]};
  }};
  const pool={connect:async()=>client,query:async(sql,params)=>{assert.deepEqual(params,['4']);assert.match(sql,/r.user_id = \$1/);return {rows:[{rental_id:'25'}]};}};
  return {calls,service:createService(pool)};
}
test('Haversine: one degree at equator',()=>assert.ok(Math.abs(distanceKm({latitude:0,longitude:0},{latitude:0,longitude:1})-111.195)<0.01));
test('missing coordinates rejected',()=>assert.throws(()=>distanceKm({latitude:null,longitude:0},{latitude:0,longitude:1}),{status:409}));
test('end rental commits and locks bike',async()=>{const {service,calls}=mock();const result=await service.endRental('25','4','3');assert.equal(result.lock.lock_state,'locked');assert.ok(result.rental.distance_km>0);assert.ok(calls.includes('COMMIT'));assert.equal(calls.at(-1),'RELEASE');});
for(const [name,opts,status] of [['full station',{full:true},409],['missing or foreign rental',{missing:true},404],['completed rental',{completed:true},409]]) test(name,async()=>{const {service,calls}=mock(opts);await assert.rejects(service.endRental('25','4','3'),{status});assert.ok(calls.includes('ROLLBACK'));assert.ok(!calls.includes('COMMIT'));assert.equal(calls.at(-1),'RELEASE');});
test('bike update failure rolls back',async()=>{const {service,calls}=mock({failUpdate:true});await assert.rejects(service.endRental('25','4','3'),/simulated failure/);assert.ok(calls.includes('ROLLBACK'));assert.ok(!calls.includes('COMMIT'));});
test('invalid input rejected',async()=>{const {service}=mock();await assert.rejects(service.endRental('25','4',null),{status:400});});
test('history scoped to user',async()=>{const {service}=mock();assert.deepEqual(await service.history('4'),[{rental_id:'25'}]);});
