import assert from 'node:assert/strict'
import {dishes,foods,demo,rank,suggestions,pairings} from './docs/recipes.mjs'
import {accessSync} from 'node:fs'
dishes.forEach(d=>{accessSync('docs/assets/dish-'+d.id+'.webp');d.items.forEach(i=>{assert(foods.includes(i.food));assert(i.unit&&i.n>0)}); assert(d.steps.length===3)})
foods.forEach((f,i)=>accessSync('docs/assets/i'+i+'.webp'))
assert.equal(rank(demo).filter(x=>!x.missing.length).length,4)
assert.equal(suggestions(rank(demo))[0].food,'豆腐')
assert.equal(rank([...demo,'豆腐']).filter(x=>!x.missing.length).length,7)
assert.equal(pairings(rank(demo),1).find(p=>p.a.id===6&&p.b.id===7).missing.length,1)
assert.equal(rank(demo,['小青菜'])[0].id,2)
assert.equal(pairings(rank(demo),0,10).length,0)
for(let i=0;i<65536;i++){
 const mask=i===0?0:i===1?0xffffff:(Math.imul(i,0x9e3779)+0x853c49)&0xffffff
 const stock=foods.filter((_,j)=>(mask>>j)&1)
 const rows=rank(stock)
 assert(rows.every((r,j)=>j===0||r.missing.length>=rows[j-1].missing.length))
 for(const {food,extra} of suggestions(rows)){
  const next=dishes.filter(d=>d.foods.includes(food)&&d.foods.every(f=>f===food||stock.includes(f)))
  assert.deepEqual(next.map(d=>d.id),extra.map(d=>d.id))
 }
 if(i%97===0)for(const p of pairings(rows,1,30)){
  assert(p.time<=30&&p.missing.length<=1)
  assert([...p.a.foods,...p.b.foods].every(f=>stock.includes(f)||p.missing.includes(f)))
 }
}
console.log('65536 sampled inventories passed ranking and unlock checks. Recipes, assets, priority and pair tests passed.')
import { withExtra } from './docs/recipes.mjs'
let tofu=withExtra(rank(demo),'豆腐')
assert.equal(tofu.length,15)
assert.equal(tofu.filter(p=>p.same.includes('豆腐')).length,3)
assert.equal(tofu[0].time,27)
assert.equal(tofu[0].a.items.concat(tofu[0].b.items).filter(i=>i.food==='豆腐').reduce((s,i)=>s+i.n,0),500)
assert.equal(withExtra(rank(demo),'豆腐',20).length,0)
console.log('Tofu pairing and combined amounts passed')
import {calculate,packaged,nutrient,scale,sum} from './docs/nutrition.mjs'
import {ing} from './docs/icons.mjs'
assert.equal(foods.length,24)
assert.equal(dishes.length,30)
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b)
for(const food of foods){
 assert(nutrient(food,100).k>0)
 assert(!ing(food).includes('i-1'))
}
for(const people of [1,2,3,4,5,6]){
 for(const a of dishes){
  const info=calculate([a],{people})
  assert(info.groups.length)
  for(const key of ['k','p','c','f']){
   near(info.per[key],calculate([a]).per[key])
   near(info.total[key],people*info.per[key])
  }
  for(const b of dishes.slice(a.id+1)){
   const both=calculate([a,b],{people})
   const alone=sum([info.per,calculate([b],{people}).per])
   assert.equal(both.foods.length,new Set([...a.foods,...b.foods]).size)
   for(const key of ['k','p','c','f'])near(alone[key],both.per[key])
  }
 }
}
const scramble=calculate([dishes[0]]).per
near(scramble.k,184.65);near(scramble.p,10.05)
near(calculate([dishes[0]],{grams:{0:{食用油:6}}}).per.k,157.65)
const combo=[dishes[6],dishes[7]]
const north=calculate(combo),south=calculate(combo,{tofu:'南豆腐'})
near(north.rows.find(r=>r.food==='豆腐').g,500)
near(north.per.k-south.per.k,100)
near(scale(scramble,.5).k,92.325)
near(packaged(418.4,'kJ',3,4,5,150).k,150)
near(packaged(100,'kcal',3,4,5,150).p,4.5)
console.log('30 recipes x 6 serving sizes, 435 pairs x 6, oil, tofu, partial portions and packaged nutrition passed')

import {table,classes,source} from './docs/nutrition.mjs'
assert.equal(Object.keys(table).length,50)
assert.deepEqual([...Object.values(classes).flat().filter(f=>f!=='豆腐'),'南豆腐','北豆腐','食用油'].sort(),Object.keys(table).sort())
Object.keys(table).forEach(f=>{const row=nutrient(f,100);assert(row.k>0&&row.k<=900&&row.p>=0&&row.f>=0&&row.c>=0);assert(source(row.ref)[1].startsWith('https://'))})
console.log('50 journal profiles present and mapped to sources')
