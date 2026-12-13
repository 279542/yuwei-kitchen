import {calculate,nutrient,source,classes,groupsOf,scale,sum,dayKey,packaged,labels,table} from './nutrition.mjs'
import {dishes,types,groups,foods,demo,aliases,rank,suggestions,pairings,withExtra} from './recipes.mjs'
import {ic,ing} from './icons.mjs'
const $=s=>document.querySelector(s)
const app=$('#app'),sheet=$('#sheet'),key='yuwei-27-v1'
let state={stock:[...demo],first:[],basket:[],favorites:[],meal:null,people:2,grams:{},tofu:'北豆腐',journal:[],rni:0}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const emptyFilters=()=>({need:'全部',sort:'少买优先',max:0,kcal:0,protein:0,kind:'全部',term:''})
let page='home',filters=emptyFilters(),menu={cap:1,time:0,fix:null},menuShow=6
let draft,filterDraft,checked=[],detailId,step=0,active='',previewFood,backTo='',toastId,undo,focusBefore
let searchText='', searchOffset=0
let date=dayKey(),entryType='dish',entryIds=[]
const calc=ds=>calculate(ds,state)
const ranked=()=>{
 const rows=rank(state.stock,state.first,filters.sort)
 for(const d of rows)d.per=calc([d]).per
 if(filters.sort==='热量升序')rows.sort((a,b)=>a.per.k-b.per.k)
 if(filters.sort==='蛋白质降序')rows.sort((a,b)=>b.per.p-a.per.p)
 return rows
}
const find=id=>ranked().find(d=>d.id===+id)
const esc=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const toggle=(arr,item)=>arr.includes(item)?arr.filter(x=>x!==item):arr.concat(item)
const btn=(go,txt,cls='',v='',a='')=>`<button data-go="${go}" data-v="${v}" class="${cls}" ${a}>${txt}</button>`
const pic=d=>`<img class="photo" src="assets/dish-${d.id}.webp" alt="${d.name}" loading="lazy">`
const favorite=id=>state.favorites.includes(id)
const heart=id=>btn('heart',ic('heart',20,favorite(id)),'heart'+(favorite(id)?' liked':''),id,`aria-label="${favorite(id)?'取消收藏':'收藏'}${dishes[id].name}" aria-pressed="${favorite(id)}"`)
function flash(msg,callback){
 const t=$('#toast');clearTimeout(toastId);undo=callback;t.innerHTML=esc(msg)+(callback?btn('undo','撤销'):'');t.classList.add('show')
 toastId=setTimeout(()=>{t.classList.remove('show');undo=null},callback?5000:2600)
}
function persist(){
 state.first=state.first.filter(f=>state.stock.includes(f))
 state.basket=state.basket.filter(f=>!state.stock.includes(f))
 checked=checked.filter(f=>state.basket.includes(f))
 try{localStorage.setItem(key,JSON.stringify(state))}catch{flash('浏览器限制了保存，本次更改仅在当前页面有效')}
}
function header(){
 $('nav').innerHTML=[['home','找菜谱','chef'],['pair','一餐搭配','meal'],['journal','营养日记','book'],['save','我的收藏','heart']].map(([p,n,i])=>btn(p,ic(i)+n,page===p?'current':'','',page===p?'aria-current="page"':'')).join('')
 $('.quick-search').innerHTML=ic('search',18)+'<span>搜菜谱</span>'
 $('.shop').setAttribute('aria-label','采购清单，'+state.basket.length+' 样')
 $('.shop').innerHTML=ic('basket',22)+'<span>采购清单</span>'+(state.basket.length?`<b>${state.basket.length}</b>`:'')
}
function hero(rows){
 const n=rows.filter(d=>!d.missing.length).length,best=suggestions(rows)[0]
 return `<section class="hero">
 <div class="copy"><h1>今天<span>吃什么<svg viewBox="0 0 150 14" fill="none" aria-hidden="true"><path d="M3 11Q60-2 146 7" stroke="#ff8b31" stroke-width="5" stroke-linecap="round"/></svg></span>？<svg class="rays" viewBox="0 0 42 42" aria-hidden="true"><path d="M6 20 10 5m6 20L30 9m-6 23 12-4" stroke="#ff7326" fill="none" stroke-width="5" stroke-linecap="round"/></svg></h1>
 <p class="summary">${state.stock.length?`冰箱里有 <strong>${state.stock.length}</strong> 种食材<span class="sep">，</span><br class="smallbreak">${n?`可以直接做 <strong>${n}</strong> 道菜`:'还需补买食材'}`:'选出已有食材<br class="smallbreak">看看能做什么'}</p>
 <p class="compact-summary">${state.stock.length?`<strong>${state.stock.length}</strong> 种食材，${n?`能做 <strong>${n}</strong> 道`:'还需补买'}`:'先选冰箱里的食材'}</p>
 <div class="actions">${btn('add',ic('plus',21)+'添加食材',state.stock.length?'primary desktop-add':'primary')}${best?btn('boost',ic('spark',20)+`买 1 样，多做 ${best.extra.length} 道`,state.stock.length?'soft':'soft desktop-add'):btn('pair',ic('meal')+'搭配一餐',state.stock.length?'soft':'soft desktop-add')}</div></div>
 <div class="art"><img src="assets/wok.webp" fetchpriority="high" alt="番茄、荷包蛋、小青菜和香菇从炒锅里跳起来"></div></section>`
}
function shelf(){
 return `<section class="shelf"><div class="shelf-title">${ic('fridge',23)}我的冰箱<span class="shelf-help">${state.stock.length>5?'左右滑动查看':'点食材标记先用'}</span></div>
 <div class="ingredients${state.stock.length>5?' scrollable':''}" aria-label="冰箱食材">${state.stock.map(f=>`<div class="chip ${state.first.includes(f)?'priority':''}">${btn('priority','<span class="food-art">'+ing(f)+'</span>'+f+(state.first.includes(f)?'<small>先用</small>':''),'',f,`title="点击${state.first.includes(f)?'取消先用':'标记先用'}${f}" aria-pressed="${state.first.includes(f)}"`)}${btn('remove',ic('x',15),'remove',f,`aria-label="移除${f}"`)}</div>`).join('')||'<span class="dim">冰箱空了</span>'}
 ${btn('add',ic('plus',19),'dash','','aria-label="继续添加食材"')}</div>
 <div class="shelf-actions">${btn('manage',ic('edit',17)+'管理','manage','','aria-label="管理冰箱"')}${btn('add',ic('plus',18)+'添加','mobile-add')}</div></section>`
}
function card(d){
 const m=d.missing,n=m.length
 return `<article class="card"><button class="opendish" data-go="dish" data-v="${d.id}" aria-label="查看${d.name}">
 <div class="cover">${pic(d)}<span class="badge ${n?'less':''}">${n?`还差 ${n} 样`:ic('check',15)+'食材齐全'}</span></div>
 <div class="cardbody"><h3>${d.name}</h3><div class="meta">${ic('clock',16)}${d.time} 分钟 <i></i>${d.type}${d.urgent.length?' <em>优先用</em>':''}</div>
 ${energyLine(d.per)}<div class="extras ${n?'needs':''}">${n?'还需 '+m.join('、'):d.foods.join(' · ')}</div></div></button>${heart(d.id)}</article>`
}
function recipes(rows){
 const f=filters,saved=page==='save',all=saved?rows.filter(d=>favorite(d.id)):rows
 const eligible=all.filter(d=>(!f.kcal||d.per.k<=f.kcal)&&(!f.protein||d.per.p>=f.protein)&&(!f.max||d.time<=f.max)&&(f.kind==='全部'||d.type===f.kind)&&matches(d,f.term))
 const fits=(d,n)=>n==='全部'||d.missing.length===(n==='直接做'?0:1)
 const list=eligible.filter(d=>fits(d,f.need))
 const filt=[f.kcal?'每人 ≤ '+f.kcal+' 千卡':'',f.protein?'每人蛋白质 ≥ '+f.protein+' 克':'',f.max?f.max+' 分钟内':'',f.kind!=='全部'?f.kind:'',esc(f.term)].filter(Boolean)
 const names=['全部','直接做','差 1 样']
 return `<section class="results"><div class="section-head">
 <h2>${saved?'我的收藏':'推荐菜谱'}<span>${list.length} 道</span></h2>
 <div class="tabs">${names.map(n=>btn('need',n+'<span>'+eligible.filter(d=>fits(d,n)).length+'</span>',n===f.need?'selected':'',n,`aria-pressed="${f.need===n}"`)).join('')}</div>
 <div class="controls"><label class="sort">${ic('sort',18)}<span>${f.sort}</span>${ic('down',16)}<select id="sort" aria-label="菜谱排序">${['少买优先','用时最短','热量升序','蛋白质降序',...(state.first.length?['标记优先']:[])].map(n=>`<option ${n===f.sort?'selected':''}>${n}</option>`).join('')}</select></label>
 ${btn('filters',ic('filter',17)+'筛选'+(filt.length?` (${filt.length})`:''),'filterbtn'+(filt.length?' active':''))}</div></div>
 ${filt.length?`<div class="applied">${filt.join(' · ')}${btn('nofilter','重置筛选 '+ic('x',15))}</div>`:''}
 ${list.length?`<div class="grid">${list.map(card).join('')}</div>`:saved&&!all.length?blank('heart','还没有收藏','点菜谱右上角的爱心，就能在这里找到它。','home','去找菜谱'):blank('search','没有符合条件的菜谱','试试放宽筛选条件，或在冰箱里添加更多食材。','nofilter','查看全部')}
 </section>`
}
function blank(icon,title,sub,go,label){return `<div class="blank">${ic(icon,34)}<h3>${title}</h3><p>${sub}</p>${btn(go,label,'primary')}</div>`}
function matches(d,query){
 const term=Object.hasOwn(aliases,query)?aliases[query]:query
 return !query||[d.name,...d.foods].some(x=>x.includes(term)||x.includes(query))
}
function searchRecipes(restore=false){
 if(!restore){searchText='';searchOffset=0}
 modal('search','搜索菜谱',inputSearch('lookup','搜菜名或食材，如西红柿',searchText)+'<div id="hits"></div>','','search-sheet')
 updateSearch()
 if(restore) sheet.querySelector('.sheet-body').scrollTop=searchOffset
 else $('#lookup').focus({preventScroll:true})
}
function updateSearch(){
 searchText=$('#lookup').value
 const list=ranked().filter(d=>matches(d,searchText.trim()))
 $('#hits').innerHTML='<h3 aria-live="polite">'+(searchText.trim()?'搜索结果':'全部菜谱')+' · '+list.length+' 道</h3>'+
  (list.length?list.map(d=>smallDish(d,'fromSearch')).join(''):'<p class="hint">没有找到这道菜，换个菜名或食材试试。</p>')
 sheet.querySelector('.sheet-body').scrollTop=0
}
function draw(){
 const offset=$('.ingredients')?.scrollLeft||0
 if(!state.first.length&&filters.sort==='标记优先')filters.sort='少买优先'
 header(); const rows=ranked()
 app.innerHTML=page==='home'?hero(rows)+shelf()+recipes(rows):page==='pair'?pairs(rows):page==='journal'?journal():recipes(rows)
 if(offset&&page==='home')$('.ingredients').scrollLeft=offset
}
function goto(p){
 close();page=p;filters=emptyFilters();menuShow=6;draw();window.scrollTo({top:0,behavior:'instant'})
}
function modal(id,title,body,foot='',className=''){
 $('#toast').classList.remove('show')
 active=id
 if(!sheet.open){focusBefore=document.activeElement;sheet.showModal();document.body.classList.add('locked')}
 sheet.className=className
 sheet.dataset.view=id
 sheet.innerHTML=`<div class="sheet-head"><h2 id="sheetTitle">${title}</h2>${btn('close',ic('x',22),'close','','aria-label="关闭"')}</div><div class="sheet-body">${body}</div>${foot?`<div class="sheet-foot">${foot}</div>`:''}`
 sheet.scrollTop=0;sheet.querySelector('.close').focus({preventScroll:true})
}
function close(){
 if(sheet.open){sheet.close();document.body.classList.remove('locked');focusBefore?.focus?.({preventScroll:true})}
 active='';backTo='';$('#toast').classList.remove('show')
}
function inputSearch(id,placeholder,value=''){return `<label class="input">${ic('search')}<input type="search" enterkeyhint="search" id="${id}" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(value)}" autocomplete="off" maxlength="32"></label>`}
function editor(manage){
 draft={stock:[...state.stock],first:[...state.first]}
 modal('edit',manage?'管理冰箱':'添加食材',inputSearch('query','搜索食材，如西红柿、鸡蛋')+`<div class="line"><b id="count"></b>${btn('empty','清空已选','text')}</div><div class="mini" id="selected"></div><p class="hint">点上方食材标记「先用」，点下方图标添加或移除。</p><div id="choices"></div>`,btn('demo','示例食材','outline')+btn('apply','保存食材','primary grow'),'tall')
 refreshEditor()
}
function refreshEditor(){
 const q=$('#query').value.trim(),match=Object.entries(aliases).filter(([x])=>x.includes(q)).map(([,x])=>x)
 $('#count').textContent=`已选 ${draft.stock.length} 种`
 $('#selected').innerHTML=draft.stock.map(f=>btn('first',(draft.first.includes(f)?ic('pin',15)+'先用 · ':'')+f,draft.first.includes(f)?'selected':'',f)).join('')||'<span class="dim">下方点选已有食材</span>'
 $('#choices').innerHTML=Object.entries(groups).map(([g,items])=>{
 const a=items.filter(f=>f.includes(q)||match.includes(f))
 return a.length?`<h3>${g}</h3><div class="choicegrid">${a.map(f=>btn('pick',ing(f)+f+(draft.stock.includes(f)?ic('check',14):''),draft.stock.includes(f)?'picked':'',f,`aria-pressed="${draft.stock.includes(f)}"`)).join('')}</div>`:''
 }).join('')||'<p class="emptytext">示例菜谱暂时用不到这项食材。清除搜索可看全部 24 种。</p>'
 sheet.querySelector('[data-go="apply"]').textContent=`保存食材（${draft.stock.length}）`
}
function editStock(stock,first,msg){
 if(stock.includes(menu.focus))menu.focus=null
 const old={stock:state.stock,first:state.first,basket:state.basket}
 Object.assign(state,{stock,first});persist();draw()
 flash(msg,()=>{Object.assign(state,old);persist();draw()})
}
function suggest(f){
 const previous=active==='boost'?$('.boosts').scrollLeft:0
 const rows=ranked(),options=suggestions(rows),choice=options.find(o=>o.food===f)||options[0]
 if(!choice)return close()
 previewFood=choice.food
 const num=rows.filter(d=>!d.missing.length).length,available=withExtra(rows,choice.food).length
 modal('boost','再买一样',`<p class="sub">选一种食材，看看能多做哪些菜。</p><div class="boosts" aria-label="可补买的食材">${options.map(o=>btn('option',ing(o.food)+o.food+`<b>+${o.extra.length} 道</b>`,o===choice?'picked':'',o.food,`aria-pressed="${o===choice}"`)).join('')}</div>
 <div class="compare"><div>现有食材可做<strong>${num} <small>道</small></strong></div><div>买${choice.food}后可做<strong>${num+choice.extra.length} <small>道</small></strong></div></div>
 <div class="gain">${ic('leaf',17)}<span>${groupsOf(state.stock).includes(groupsOf([choice.food])[0])?'冰箱已有同类食材':'冰箱可新增「'+groupsOf([choice.food])[0]+'」类'}${available?'，能试搭 '+available+' 组两道菜':''}。</span></div><h3>新增 ${choice.extra.length} 道菜</h3>${choice.extra.map(d=>smallDish(d,'see')).join('')}
 <p class="hint">计算的是可选菜谱数。试搭一餐可以查看两道菜的合计用量，预览时不会修改冰箱。</p>`,
 (available?btn('tryPair','试搭一餐','outline',choice.food):'')+(state.basket.includes(choice.food)?btn('basket','查看采购清单','primary grow'):btn('buy',ic('basket',18)+`把${choice.food}加入清单`,'primary grow',choice.food)))
 const track=$('.boosts'), selected=track.querySelector('.picked')
 track.scrollLeft=previous
 if(selected.getBoundingClientRect().right>track.getBoundingClientRect().right||selected.getBoundingClientRect().left<track.getBoundingClientRect().left){
   selected.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
function smallDish(d,go='dish'){return btn(go,`${pic(d)}<span><b>${d.name}</b><small>${d.foods.join(' · ')}　${d.time} 分钟</small><small class="smallEnergy">每人约 ${kcal(d.per.k)} 千卡 · 蛋白质 ${grams(d.per.p)} 克</small></span>`,'smallDish',d.id)}
function addBasket(items){
 state.basket=[...new Set([...state.basket,...items])].filter(f=>!state.stock.includes(f));persist();header();basket()
}
function mealUse(food){
 const item=state.meal&&calc(state.meal.map(i=>dishes[i])).rows.find(r=>r.food===food)
 return item?`<small>这餐需 ${fmt(item.g)} 克</small>`:''
}
function basket(){
 const items=state.basket
 modal('basket','采购清单'+(items.length?`<span>${items.length} 样</span>`:''),items.length?`<p class="sub">勾选买到的食材，放回冰箱后会重新匹配菜谱。</p>${items.map(f=>`<div class="buyrow">${btn('tick',`<span class="box">${checked.includes(f)?ic('check',16):''}</span>${ing(f)}${f==='豆腐'?state.tofu:f}${mealUse(f)}`,checked.includes(f)?'ticked':'',f,`aria-pressed="${checked.includes(f)}"`)}${btn('del',ic('trash',19),'',f,`aria-label="移出清单${f}"`)}</div>`).join('')}<p class="hint">相同食材合并成一项，请按计划做的菜核对总量。</p>`:blank('basket','清单还是空的','在菜谱里添加缺少的食材，或看看补买建议。',suggestions(ranked()).length?'boost':'home',suggestions(ranked()).length?'看看再买一样':'去找菜谱'),items.length?btn('tickAll',items.length===checked.length?'取消全选':'全选','outline')+btn('put','放入冰箱'+(checked.length?`（${checked.length}）`:''),'primary grow','',checked.length?'':'disabled'):'')
}
function selectOpts(go,opts,value){
 return `<div class="opts">${opts.map(([v,n])=>btn(go,n,value===v?'selected':'',v,`aria-pressed="${v===value}"`)).join('')}</div>`
}
function filterPanel(reset){
 filterDraft=reset?emptyFilters():{...filters}
 modal('filter','筛选菜谱',inputSearch('searchTerm','搜菜名或食材',filterDraft.term)+'<h3>菜品类型</h3><div id="kinds"></div><h3>烹饪时间</h3><div id="length"></div><h3>每人热量上限</h3><div id="kc"></div><h3>每人蛋白质下限</h3><div id="pr"></div><p class="hint">按当前配方估算，仅作筛选参考。</p>',btn('resetFilter','重置','outline')+btn('applyFilter','查看菜谱','primary grow'));updateFilter()
}
function updateFilter(){
 $('#kinds').innerHTML=selectOpts('kind',['全部',...types].map(n=>[n,n]),filterDraft.kind)
 $('#kc').innerHTML=selectOpts('kcal',[[0,'不限'],[150,'150 千卡'],[250,'250 千卡'],[400,'400 千卡']],filterDraft.kcal)
 $('#pr').innerHTML=selectOpts('protein',[[0,'不限'],[10,'10 克'],[15,'15 克'],[20,'20 克']],filterDraft.protein)
 $('#length').innerHTML=selectOpts('length',[[0,'不限'],[10,'10 分钟内'],[15,'15 分钟内'],[30,'30 分钟内']],filterDraft.max)
}
function detail(id){
 detailId=+id;const d=find(id),m=d.missing
 const allAdded=m.length&&m.every(f=>state.basket.includes(f))
 modal('detail',d.name,`<div class="bigpic">${pic(d)}${heart(d.id)}<span>${ic('clock',16)} ${d.time} 分钟 · ${d.type}</span></div>
 <div class="line"><h3>每人营养估算</h3><div class="num">${btn('portion',ic('minus',16),'',-1,'aria-label="减少人数"')}<span id="people"></span>${btn('portion',ic('plus',16),'',1,'aria-label="增加人数"')}</div></div>
 <div id="amounts"></div><p class="hint">调味参考　${d.extras}。<br>仅按主材品种判断库存。人数、豆腐类型对所有菜生效。</p>
 <h3>烹饪步骤</h3><ol>${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol><p class="tip">${ic('spark',18)}${d.tip}</p>`,
 btn('pairWith','搭配一餐','outline',d.id)+ (m.length?btn(allAdded?'basket':'needBuy',ic('basket',19)+(allAdded?'查看采购清单':`补 ${m.length} 样 · 加入清单`),'primary grow'):btn('cook',ic('chef')+'开始做菜','primary grow')))
 amounts()
}
function amounts(){
 $('#people').textContent=state.people+' 人份'
 sheet.querySelectorAll('[data-go="portion"]').forEach(b=>b.disabled=state.people+Number(b.dataset.v)<1||state.people+Number(b.dataset.v)>6)
 const d=find(detailId),info=calc([d])
 $('#amounts').innerHTML=infoBox(info,[d])+`<div class="line"><h3>备料合计 · ${state.people} 人</h3>${btn('adjust',ic('edit',16)+'调整克数','text')}</div>`+info.rows.filter(r=>r.g>0).map(i=>{
 const item=d.items.find(t=>t.food===i.food)
 const qty=item&&item.unit!=='克'&&state.grams[d.id]==null?'约 '+fmt(item.n*state.people/2)+' '+item.unit+' · ':''
 return `<div class="amount">${item?ing(i.food):ic('leaf',22)}${i.label}<span>${qty}${fmt(i.g)} 克</span>${!item?'<b>调料</b>':d.missing.includes(i.food)?'<em>需补买</em>':'<b>已有</b>'}</div>`
 }).join('')
}
function cook(){
 const d=find(detailId)
 modal('cook',d.name,`<div class="bigpic short">${pic(d)}</div><div class="progress">${d.steps.map((s,i)=>`<i class="${step>=i?'on':''}"></i>`).join('')}</div>
 <div class="line"><b>第 ${step+1} / ${d.steps.length} 步</b>${btn('recheck','查看用量','text')}</div><p class="instruction">${d.steps[step]}</p>`,
 btn('prev','上一步','outline','',step?'':'disabled')+btn('next',step===d.steps.length-1?'完成烹饪':'下一步','primary grow'))
}
function mealCard(p,chosen){
 const pair=`${p.a.id},${p.b.id}`,ready=!p.missing.length
 return `<article class="paircard"><div class="twins">${[p.a,p.b].map(d=>btn('dish',pic(d)+`<b>${d.name}</b>`,'',d.id)).join('')}</div>
 <div class="pairbody"><div class="line"><strong class="${ready?'green':'orange'}">${ready?'食材齐全':'补买 '+p.missing.join('、')}</strong><span class="meta">${ic('clock',16)}${p.time} 分钟</span></div>
 <p>${p.urgent.length?'先用 '+p.urgent.join('、')+' · ':''}用上 ${p.used.length} 种库存${p.same.length?' · 共用 '+p.same.join('、'):''}</p>
 ${energyLine(calc([p.a,p.b]).per)}${chosen?`<div class="actions">${btn('forget','取消选定','outline')}${ready?btn('overview','查看备菜','primary grow',pair):btn('pairBuy',ic('basket',17)+'加入采购清单','primary grow',pair)}</div>`:btn('choose','选定这顿饭','outline full',pair)}</div></article>`
}
function pairs(rows){
 const {time,cap,fix}=menu,focus = state.stock.includes(menu.focus)?null:menu.focus
 const list=focus?withExtra(rows,focus,time||Infinity):pairings(rows,cap,time||Infinity,fix),choice=state.meal&&pairings(rows,Infinity).find(p=>[p.a.id,p.b.id].every(i=>state.meal.includes(i)))
 const rest=list.filter(p=>(!menu.mix||calc([p.a,p.b]).balanced)&&(!choice||p.a.id!==choice.a.id||p.b.id!==choice.b.id))
 return `<section class="pairPage"><div class="titlebar"><div><h1>一餐搭配</h1><p>一次选两道菜，共用的食材合并采购。</p></div>${btn('manage',ic('fridge')+'管理冰箱','outline')}</div>
 <div class="criteria">${fix!==null?`<div><b>已选菜谱</b>${btn('unfix',dishes[fix].name+ic('x',16),'selected')}</div>`:''}
 ${focus?`<div><b>模拟补购</b>${btn('unfocus',ing(focus)+'只补'+focus+ic('x',16),'selected')}<small>优先展示两道菜都用到${focus}的搭配</small></div>`:`<div><b>补买上限</b>${selectOpts('cap',[[0,'不补买'],[1,'1 样'],[2,'2 样'],[16,'不限']],cap)}</div>`}
 <div><b>总用时</b>${selectOpts('total',[[0,'不限'],[20,'≤20 分钟'],[30,'≤30 分钟'],[45,'≤45 分钟']],time)}</div><div class="mixrow"><label><input type="checkbox" id="mix" ${menu.mix?'checked':''}> 同时含谷薯、蔬菜和鱼肉蛋或奶豆</label>${stepper()}</div></div>
 ${choice?`<h2>这餐已选</h2><div class="pairgrid chosen">${mealCard(choice,true)}<div><h3>整餐营养 · 每人估算</h3>${infoBox(calc([choice.a,choice.b]),[choice.a,choice.b])}<h3>两道菜合计 · ${state.people} 人</h3>${totalItems([choice.a,choice.b])}<p class="hint">点菜名调整各道菜的克数。人数和豆腐类型对所有菜生效。</p></div></div>`:''}
 <h2>${choice?'其他搭配':'为你搭配'}<span>${rest.length} 组</span></h2>
 ${rest.length?`<div class="pairgrid">${rest.slice(0,menuShow).map(p=>mealCard(p,false)).join('')}</div>${rest.length>menuShow?btn('more','查看更多搭配','outline more'):''}`:blank('meal','没有更多符合条件的搭配','可以放宽补买上限或烹饪时间。','clearPair','重置条件')}
 <p class="hint">时间按两道菜依次制作估算。主食和早餐合计最多选一道，库存只比较种类。</p></section>`
}
function totalItems(ds){
 return `<div class="sums">${calc(ds).rows.filter(r=>r.g>0).map(i=>`<span>${i.food==='食用油'?ic('leaf',18):ing(i.food)}${i.label} ${fmt(i.g)} 克</span>`).join('')}</div>`
}
function settings(){
 modal('settings','我的厨房',`<h3>食材与匹配</h3><p>内置 30 道菜谱、24 种主材。点冰箱里的食材标记「先用」。少买优先按缺少的主材种类排序，同分时优先使用标记的食材。</p>
 <h3>再买一样</h3><p>只差一种主材的菜会按缺料分组，显示多买一种能新增多少道可选菜。食材齐全表示种类匹配，不判断分量、新鲜度和调味料。</p>
 <h3>营养估算</h3><p>按可食部、用油和人数估算。改配方会更新推荐、配餐与清单，已记入日记的数值保持不变。菜谱内可展开查看每种食物的出处。</p><h3>添加到手机主屏幕</h3><p>在 Safari 的分享菜单或安卓浏览器菜单里选择「添加到主屏幕」或「安装应用」。首次联网打开并完成缓存后，可以离线查看菜谱。</p><h3>本机保存</h3><p>冰箱、收藏、选定的搭配、人数、配方、日记和采购清单保存在当前浏览器，清理网站数据后会重置。恢复示例食材会重置冰箱和先用标记，已入库的食材会从清单中移除。</p>
 <p class="hint">余味 · 体验版　|　AI生成<br>插图与菜品图片为 AI 生成示意图。菜谱为演示内容，尚未逐道实做验证。</p><p class="hint"><a href="./brief.html">使用示例与素材来源</a></p>`,btn('demo',ic('restore',18)+'恢复示例食材','outline grow'))
}
function go(action,v){
 switch(action){
 case 'journal':date=dayKey();goto('journal');break
 case 'home':case 'save':goto(action);break
 case 'pair':menu={cap:1,time:0,fix:null};goto('pair');break
 case 'settings':settings();break
 case 'search':searchRecipes();break
 case 'fromSearch':searchOffset=sheet.querySelector('.sheet-body').scrollTop;backTo='search';detail(v);break
 case 'close':if(active==='adjust'){detail(detailId)}else if(backTo==='search'&&active==='detail'){backTo='';searchRecipes(true)}else if(backTo==='boost'&&active==='detail'){backTo='';suggest(previewFood)}else close();break
 case 'undo':{const fn=undo;$('#toast').classList.remove('show');undo=null;fn?.();break}
 case 'add':case 'manage':editor(action==='manage');break
 case 'empty':draft={stock:[],first:[]};refreshEditor();break
 case 'first':draft.first=toggle(draft.first,v);refreshEditor();break
 case 'pick':draft.stock=toggle(draft.stock,v);draft.first=draft.first.filter(f=>draft.stock.includes(f));refreshEditor();break
 case 'apply':close();filters=emptyFilters();editStock(draft.stock,draft.first,'冰箱已更新');break
 case 'demo':if(active==='edit'){draft={stock:[...demo],first:[]};$('#query').value='';refreshEditor()}else{close();filters=emptyFilters();editStock([...demo],[],'已恢复 5 种示例食材')}break
 case 'priority':state.first=toggle(state.first,v);persist();draw();flash(state.first.includes(v)?`同等缺料时，优先用${v}`:`已取消先用${v}`);break
 case 'remove':editStock(state.stock.filter(x=>x!==v),state.first,`已移除${v}`);break
 case 'need':filters.need=v;draw();break
 case 'filters':filterPanel(false);break
 case 'resetFilter':filterPanel(true);break
 case 'kind':filterDraft.kind=v;updateFilter();break
 case 'kcal':case 'protein':filterDraft[action]=+v;updateFilter();break
 case 'length':filterDraft.max=+v;updateFilter();break
 case 'applyFilter':filterDraft.term=$('#searchTerm').value.trim();filters=filterDraft;close();draw();break
 case 'nofilter':filters=emptyFilters();draw();break
 case 'heart':state.favorites=toggle(state.favorites,+v);persist();draw();if(active==='detail')sheet.querySelector('.heart').outerHTML=heart(+v);else flash(favorite(+v)?'已加入我的收藏':'已取消收藏');break
 case 'boost':case 'option':suggest(v);break
 case 'see':backTo='boost';detail(v);break
 case 'dish':detail(v);break
 case 'portion':state.people=Math.max(1,Math.min(6,state.people+Number(v)));persist();draw();if(active==='detail')amounts();break
 case 'tofu':state.tofu=v;persist();draw();if(active==='detail')amounts();break
 case 'adjust':adjust();break
 case 'resetAmount':delete state.grams[detailId];persist();draw();detail(detailId);break
 case 'keepAmount':saveAmount();break
 case 'diaryAdd':startEntry('dish',v.split(',').map(Number));break
 case 'manual':startEntry(v);break
 case 'commitLog':commitLog();break
 case 'removeLog':removeLog(+v);break
 case 'rni':state.rni=+v;persist();draw();break
 case 'today':date=dayKey();draw();break
 case 'cook':step=0;cook();break
 case 'recheck':detail(detailId);sheet.querySelector('[data-go=cook]').dataset.go='resume';sheet.querySelector('[data-go=resume]').textContent='继续做菜';break
 case 'resume':cook();break
 case 'prev':if(step>0){step--;cook()}break
 case 'next':if(++step===dishes[detailId].steps.length){const d=find(detailId);modal('finish','开饭啦！',`<p>${d.name}完成了。勾选这一餐已经用完的食材，更新冰箱。</p>${d.foods.map(f=>`<label class="finishrow"><input type="checkbox" value="${f}">${ing(f)}${f}</label>`).join('')}`,btn('close','保留全部','outline')+btn('finish','更新冰箱','primary grow'))}else cook();break
 case 'finish':{const used=[...sheet.querySelectorAll('input:checked')].map(el=>el.value);close();editStock(state.stock.filter(x=>!used.includes(x)),state.first,'冰箱已更新');break}
 case 'buy':addBasket([v]);break
 case 'needBuy':addBasket(find(detailId).missing);break
 case 'basket':checked=[];basket();break
 case 'tick':checked=toggle(checked,v);basket();break
 case 'tickAll':checked=state.basket.length===checked.length?[]:[...state.basket];basket();break
 case 'del':state.basket=state.basket.filter(x=>x!==v);persist();header();basket();break
 case 'put':{const count=checked.length;close();filters=emptyFilters();editStock([...new Set([...state.stock,...checked])],state.first,`已放入 ${count} 种食材，菜谱已更新`);break}
 case 'tryPair':menu={cap:1,time:0,fix:null,focus:v};goto('pair');break
 case 'unfocus':menu.focus=null;menuShow=6;draw();break
 case 'pairWith':menu={cap:Math.max(1,find(v).missing.length),time:0,fix:+v};if(menu.cap>2)menu.cap=16;goto('pair');break
 case 'cap':case 'total':menu[action==='cap'?'cap':'time']=+v;menuShow=6;draw();break
 case 'unfix':menu.fix=null;draw();break
 case 'choose':state.meal=v.split(',').map(Number);persist();draw();$('.chosen').previousElementSibling.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});break
 case 'forget':state.meal=null;persist();draw();break
 case 'clearPair':menu={cap:16,time:0,fix:null};draw();break
 case 'more':menuShow+=6;draw();break
 case 'pairBuy':addBasket(v.split(',').flatMap(id=>find(id).missing));break
 case 'overview':{const ds=v.split(',').map(id=>find(id));modal('overview','备菜清单',totalItems(ds)+`<p class="hint">${state.people} 人合计。另备两道菜所需的调味料。</p>`+ds.map(d=>smallDish(d)+`<p class="hint">${d.extras}</p>`).join(''));break}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-go]');if(b&&!b.disabled)go(b.dataset.go,b.dataset.v)
 if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
})
sheet.addEventListener('cancel',e=>{e.preventDefault();go('close')})
document.addEventListener('input',e=>{if(e.target.id==='lookup')updateSearch();if(e.target.id==='query')refreshEditor();if(active==='entry'||active==='adjust')preview()})
document.addEventListener('change',e=>{if(active==='entry')preview()
 if(e.target.id==='mix'){menu.mix=e.target.checked;menuShow=6;draw()}
 if(e.target.id==='journalDate'){date=e.target.value&&e.target.validity.valid?e.target.value:dayKey();draw()}
 if(e.target.id==='sort'){filters.sort=e.target.value;draw()}})
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return
 if(e.target.id==='lookup')e.target.blur()
 if(e.target.id==='searchTerm')go('applyFilter')
 if(e.target.id==='query'){
 const q=e.target.value.trim(),item=aliases[q]||q
 if(foods.includes(item)){if(!draft.stock.includes(item))draft.stock.push(item);e.target.value='';refreshEditor()}
 }
})
const fmt=n=>Number(n.toFixed(2))
const grams=n=>(Math.round((n+1e-9)*10)/10).toFixed(1)
const kcal=n=>Math.round(n)
const link=s=>{const [name,url]=source(s);return `<a target="_blank" rel="noopener noreferrer" href="${url}">${name}</a>`}
const energyLine=n=>`<div class="energyline"><b>约 ${kcal(n.k)} 千卡/人</b><span>蛋白质 ${grams(n.p)} 克</span></div>`
function macros(n){
 return `<div class="macros">${[['热量','k', '千卡'],['蛋白质','p','克'],['碳水','c','克'],['脂肪','f','克']].map(([t,key,u])=>`<div><small>${t}</small><b>${key==='k'?kcal(n[key]):grams(n[key])}</b><small>${u}</small></div>`).join('')}</div>`
}
function stepper(){
 return `<div class="num">${btn('portion',ic('minus',16),'',-1,'aria-label="减少人数" '+(state.people===1?'disabled':''))}<span>${state.people} 人份</span>${btn('portion',ic('plus',16),'',1,'aria-label="增加人数" '+(state.people===6?'disabled':''))}</div>`
}
function infoBox(info,ds){
 const {per,total,rows,groups,foods:parts}=info
 const note=rows.filter(r=>r.g>0).map(r=>{
 const t=nutrient(r.food,100,state.tofu)
 return `<div class="sourceRow"><b>${r.label} · ${fmt(r.g)} 克</b><strong>${kcal(r.k)} 千卡</strong><small>每 100 克约 ${kcal(t.k)} 千卡，蛋白质 ${grams(t.p)} 克，碳水 ${grams(t.c)} 克，脂肪 ${grams(t.f)} 克。${link(r.ref)}</small></div>`
 }).join('')
 return `<div class="nutpanel">${macros(per)}
 <div class="nutfooter"><span>${state.people} 人合计约 ${kcal(total.k)} 千卡</span>${btn('diaryAdd',ic('book',16)+'记入日记','text',ds.map(d=>d.id).join(','))}</div>
 ${parts.includes('豆腐')?`<div class="tofu">豆腐类型${selectOpts('tofu',[['北豆腐','北豆腐'],['南豆腐','南豆腐']],state.tofu)}</div>`:''}
 <div class="groupnote">${ic('leaf',15)}${groups.join(' · ')}<span>共 ${parts.length} 种主材</span></div>
 <details><summary>查看计算依据</summary>${note}
 <p>以整份可食净重计算，合计后按人数均分。默认重量和用油为演示假设，米饭用熟重，面条用干重，其余按未烹调净重或产品净重。食用油按全部摄入计，未计糖、酱料和其他调味品，未校正烹调损耗。</p>
 <p>交换表仅作成分近似。部分条目按蛋白质和碳水每克 4 千卡、脂肪每克 9 千卡折算，其他条目采用来源能量值。不同品种和统计口径可能产生差异，显示值取整前合计。${link('kcal')}。</p></details></div>`
}
const field=(name,id,value='',min=0,max=10000)=>`<label class="field">${name}<input aria-label="${name}" id="${id}" type="number" required inputmode="decimal" min="${min}" max="${max}" step="any" value="${value}"></label>`
const valid=()=>Array.from(sheet.querySelectorAll('input')).every(i=>i.validity.valid&&(i.type!=='text'||i.value.trim().length))
function adjust(){
 const d=dishes[detailId],info=calc([d])
 modal('adjust','调整克数',`<p class="sub">按 ${state.people} 人的整道菜填写可食部分净重。保存后，其他人数的配方会等比例调整。</p>
 <div class="fields">${info.rows.map((r,i)=>field(r.label+'（克）','g'+i,fmt(r.g),r.food==='食用油'?0:0.1,30000)).join('')}</div>
 <h3>每人营养预览</h3><div id="preview"></div><p class="hint">油量可填 0。未计其他调味品，调整用量后请相应调整做法。</p>`,btn('resetAmount','恢复默认','outline')+btn('keepAmount','保存用量','primary grow'))
 preview()
}
function readAmounts(){
 const rows=calc([dishes[detailId]]).rows
 return Object.fromEntries(rows.map((r,i)=>[r.food,+$('#g'+i).value*2/state.people]))
}
function saveAmount(){
 if(!valid())return
 state.grams[detailId]=readAmounts()
 persist();draw();detail(detailId)
}
const slots=['早餐','午餐','晚餐','加餐']
function journal(){
 const entries=state.journal.map((r,index)=>({...r,index})).filter(r=>r.date===date)
 const total=sum(entries),distinct=[...new Set(entries.flatMap(r=>r.foods))],used=groupsOf(distinct)
 const dt=new Date(date+'T12:00:00')
 dt.setDate(dt.getDate()-6)
 const week=new Set(state.journal.filter(r=>r.date>=dayKey(dt)&&r.date<=date).flatMap(r=>r.foods))
 const list=slots.map(slot=>{
 const items=entries.filter(r=>r.slot===slot)
 return items.length?`<div class="meallog"><div class="line"><h3>${slot}</h3><b>约 ${kcal(sum(items).k)} 千卡</b></div>${items.map(r=>`<div class="logrow">${r.img!=null?pic(dishes[r.img]):r.food?ing(r.food):ic('book',22)}<div><b>${esc(r.name)}</b><p>${esc(r.qty)} · 约 ${kcal(r.k)} 千卡</p><small>蛋白质 ${grams(r.p)} · 碳水 ${grams(r.c)} · 脂肪 ${grams(r.f)} 克</small></div>${btn('removeLog',ic('trash',18),'',r.index,`aria-label="删除${esc(r.name)}记录"`)}</div>`).join('')}</div>`:''
 }).join('')
 return `<section class="pairPage journal"><div class="titlebar"><div><h1>营养日记</h1></div>
 <div class="datebox"><input type="date" aria-label="日记日期" id="journalDate" min="1900-01-01" max="${dayKey()}" value="${date}">${btn('today','今天','outline')}</div></div>
 <div class="diarygrid"><section class="daypanel"><div class="line"><h2>${date===dayKey()?'今日':'当日'}合计</h2><span>已记录 ${entries.length} 项 · 估算值</span></div>${macros(total)}
 <div class="diarybuttons">${btn('manual',ic('plus',18)+'记菜谱','primary','dish')}${btn('manual','记食材','outline','food')}${btn('manual','按包装录入','outline','pack')}</div>
 ${list||`<div class="diaryempty">${ic('book',32)}<h3>这天还没有记录</h3><p>从上方添加，或在菜谱和配餐中点「记入日记」。</p></div>`}
 <p class="hint">数据仅保存在本机当前浏览器，清理站点数据会删除日记。单道菜与整餐请勿重复记录。</p></section>
 <aside><section><h3>食物多样性</h3>
 <div class="diversity"><div>当天主材<b>${distinct.length} 种</b></div><div>近 7 天主材<b>${week.size} 种</b></div></div>
 ${Object.keys(classes).map(g=>`<div class="grouprow"><b>${g}</b><span class="${used.includes(g)?'green':''}">${distinct.filter(f=>classes[g].includes(f)).join('、')||'未记录'}</span></div>`).join('')}
 <p class="hint">${link('guide')}提倡平均每天吃 12 种以上食物、每周 25 种以上。这里只对库内主材去重，包装食品和油不参与种数统计，分类仅供观察。</p></section>
 <section><h3>蛋白质参考</h3>${selectOpts('rni',[[0,'不对照'],[55,'女性'],[65,'男性']],state.rni)}
 ${state.rni?`<p class="refline">已记 ${grams(total.p)} 克　/　参考 ${state.rni} 克/天</p><div class="track"><div style="width:${Math.min(100,total.p*100/state.rni)}%"></div></div>`:''}
 <p class="hint">仅供 18–64 岁一般健康成人查看人群参考值，不适用于孕哺期等特殊情况。记录可能不完整，不能据此判断是否缺乏。${link('dri')} · ${link('pro')}</p></section></aside></div></section>`
}
function removeLog(i){
 const [deleted]=state.journal.splice(i,1)
 persist();draw();flash('记录已删除',()=>{state.journal.splice(i,0,deleted);persist();draw()})
}

const selectField=(name,id,items,value)=>`<label class="field">${name}<select aria-label="${name}" id="${id}">${items.map(([v,n])=>`<option value="${v}" ${v===value?'selected':''}>${n}</option>`).join('')}</select></label>`
function startEntry(type,ids=[]){
 entryType=type;entryIds=ids
 const hour=new Date().getHours(),slot=hour<10?'早餐':hour<15?'午餐':hour<21?'晚餐':'加餐'
 const picker=`<label class="field">食材 · ${Object.keys(table).length} 个条目<select id="single" aria-label="食材">${Object.entries({...classes,用油:['食用油']}).map(([group,items])=>`<optgroup label="${group}">${items.flatMap(f=>f==='豆腐'?['北豆腐','南豆腐']:[f]).map(f=>`<option value="${f}" ${f==='番茄'?'selected':''}>${labels[f]||f}</option>`).join('')}</optgroup>`).join('')}</select></label>`
 const body=type==='pack'?`<label class="field">食品名称<input id="foodname" type="text" placeholder="例如原味酸奶" required maxlength="28"></label>
 <h3>照包装营养成分表填写</h3><div class="fields">
 ${selectField('标示基准','perUnit',[['克','每 100 克'],['毫升','每 100 毫升']])}${selectField('能量单位','enUnit',[['kJ','千焦 kJ'],['kcal','千卡 kcal']])}
 ${field('能量','packK','',0,4000)}${field('蛋白质（克）','packP','',0,100)}${field('碳水（克）','packC','',0,100)}${field('脂肪（克）','packF','',0,100)}</div>
 <p class="hint">实际食用量请与上方标示基准使用相同单位。千焦按 4.184 千焦约等于 1 千卡换算。</p>${field('实际食用量（克或毫升）','qty',100,.1)}`:type==='food'?`${picker}${field('可食部分（克）','qty',100,.1)}<p class="hint" id="singleNote"></p>`:
 `${ids.length?`<h3>${ids.map(id=>dishes[id].name).join(' ＋ ')}</h3>`:selectField('菜谱','dishSelect',dishes.map(d=>[d.id,d.name]))}
 ${field('自己吃了几人份','qty',1,.01,20)}<p class="hint">1 表示 ${state.people} 人份成菜的 1/${state.people}，半人份填 0.5。按当前配方估算，整餐按两道菜相同比例计算。</p>`
 modal('entry',type==='pack'?'按包装录入':type==='food'?'记食材':'记入日记',`<div class="fields"><label class="field">日期<input type="date" aria-label="日期" id="entryDate" min="1900-01-01" max="${dayKey()}" value="${page==='journal'?date:dayKey()}" required></label>${selectField('餐次','slot',slots.map(s=>[s,s]),slot)}</div>${body}<h3>本次摄入估算</h3><div id="preview"></div>`,btn('close','取消','outline')+btn('commitLog','确认记录','primary grow'))
 preview()
}
function readEntry(){
 const q=+$('#qty').value
 const base={date:$('#entryDate').value,slot:$('#slot').value,foods:[]}
 if(entryType==='pack'){
  const [k,p,c,f]=['K','P','C','F'].map(key=>+$('#pack'+key).value)
  return {...base,name:$('#foodname').value.trim(),qty:q+' '+$('#perUnit').value,...packaged(k,$('#enUnit').value,p,c,f,q)}
 }
 if(entryType==='food'){
  const raw=$('#single').value,food=raw.endsWith('豆腐')?'豆腐':raw
  return {...base,name:labels[raw]||raw,qty:q+' 克',food:foods.includes(food)?food:null,foods:food==='食用油'?[]:[food],...scale(nutrient(raw,q),1)}
 }
 const ds=entryIds.length?entryIds.map(i=>dishes[i]):[dishes[+$('#dishSelect').value]]
 const info=calc(ds)
 return {...base,name:ds.map(d=>d.name).join(' ＋ '),qty:q+' 人份'+(info.foods.includes('豆腐')?' · '+state.tofu:''),img:ds[0].id,foods:info.foods,...scale(info.per,q)}
}
function preview(){
 const edit=active==='adjust',ok=valid(),b=sheet.querySelector(edit?'[data-go=keepAmount]':'[data-go=commitLog]')
 b.disabled=!ok
 if($('#singleNote'))$('#singleNote').innerHTML='按可食净重估算。包装食品优先使用标示值。数据来源为'+link(nutrient($('#single').value,100).ref)+'。'
 $('#preview').innerHTML=ok?macros(edit?calculate([dishes[detailId]],{...state,grams:{[detailId]:readAmounts()}}).per:readEntry()):'<p class="hint">请完整填写日期、食品和有效数值。</p>'
}
function commitLog(){
 if(!valid())return
 const entry=readEntry()
 state.journal.push(entry);date=entry.date;goto('journal');persist()
 flash('已记录 '+entry.name)
}
// Keep open recipe and diary tabs consistent when one of them writes.
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return
 try{
  const latest=JSON.parse(localStorage.getItem(key))
  if(!latest)return
  const changed=state.people!==latest.people||state.tofu!==latest.tofu||JSON.stringify(state.grams)!==JSON.stringify(latest.grams)
  const stockChange=JSON.stringify(state.stock)!==JSON.stringify(latest.stock)
  Object.assign(state,latest)
  checked=checked.filter(f=>state.basket.includes(f))
  undo=null;clearTimeout(toastId);$('#toast').classList.remove('show')
  draw()
  if(active==='entry')preview()
  if(active==='detail')detail(detailId)
  if(active==='basket')basket()
  if(active==='boost')suggest(previewFood)
  if((active==='adjust'&&changed)||(active==='edit'&&stockChange)||(['cook','finish','overview'].includes(active)&&(stockChange||changed))){
   close();flash('其他窗口更新了配方或冰箱，请重新打开')
  }
 }catch{}
})
draw()
