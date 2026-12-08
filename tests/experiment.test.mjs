import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyze} from '../dist/stats.mjs';
import {scenarios,validateExperiment,scaleCounts} from '../dist/experiment.mjs';
import {standalone} from '../scripts/build-standalone.mjs';
const input=s=>({name:s.name,counts:s.counts,minimumPoints:s.minimum*100,traffic:s.traffic,value:s.value});
test('custom values reproduce every example result exactly',()=>{
 for(const s of scenarios.slice(0,3)){
  const {config,errors}=validateExperiment(input(s));assert.deepEqual(errors,{});
  assert.deepEqual(analyze(...config.counts,config.minimum),analyze(...s.counts,s.minimum));
 }
});
test('percentage points are converted once and zero assumptions are supported',()=>{
 const {config}=validateExperiment({...input(scenarios[0]),minimumPoints:.5,traffic:0,value:0});
 assert.equal(config.minimum,.005);assert.equal(config.traffic*config.value,0);
});
test('invalid inputs produce field-level errors',()=>{
 for(const patch of [{name:''},{minimumPoints:NaN},{minimumPoints:-1},{traffic:1.5},{traffic:-1},{value:Infinity},{value:-1},{counts:[10,11,10,2]},{counts:[0,0,10,2]},{counts:[10,1.5,10,2]},{counts:[NaN,0,10,2]},{value:Number.MAX_VALUE,traffic:100}]){
  const r=validateExperiment({...input(scenarios[0]),...patch});assert.equal(r.config,null);assert.ok(Object.keys(r.errors).length);
 }
});
test('zero conversions and sparse samples keep the engine safeguards',()=>{
 for(const counts of [[10,0,10,0],[10,1,10,2]]){
  const {config}=validateExperiment({...input(scenarios[0]),counts});
  const result=analyze(...config.counts,config.minimum);assert.equal(result.weak,true);assert.equal(result.choice,1);
 }
});
test('hypothetical scaling never overwrites observed counts or silently clips overflow',()=>{
 const counts=[100,8,100,9];assert.deepEqual(scaleCounts(counts,2),[200,16,200,18]);assert.deepEqual(counts,[100,8,100,9]);
 assert.equal(scaleCounts([Number.MAX_SAFE_INTEGER,1,10,1],2),null);
 assert.equal(scaleCounts(counts,1.5),null);
});
test('standalone entry point is generated from the same source as the served app',()=>{
 assert.equal(readFileSync(new URL('../SignalLab.html',import.meta.url),'utf8'),standalone());
});
