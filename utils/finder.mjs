// The archive provides the facts. Filters use editorial recommendations only where available.
export const sorts={new:'新近发售',hot:'近期热门',good:'好评率最高',reviews:'评价数最多',peak:'观测峰值最高',easy:'容易上手'}
export function createFinder({index,tags,items:archive,snapshot}, memory) {
// Reviewed games omit negative flags. For new, unclassified games both flags remain unknown.
const items=archive.map(x=>x.game.length?{service:false,horror:false,...x}:{...x})
const {groups:gameKeys,subtypes,tones:expKeys,branches}=index
const menus=Object.keys(branches)
const menuByChild=Object.fromEntries(menus.flatMap(k=>branches[k][1].map(child=>[child,k])))
const menuByParent=Object.fromEntries(menus.map(k=>[branches[k][0],k]))
function clearOrphanMenus(t){
  for(const key of menus)if(!t.game.includes(branches[key][0]))t[key]=''
}
const norm=q=>q.normalize('NFKC').toLowerCase().replace(/\s/g,'')
const alias=new Map()
for(const [k,[n,,other]] of Object.entries(tags))for(const a of [n,...other])alias.set(norm(a),k)
const cycles={q:'即开即玩',o:'单晚体验',r:'多局成长',s:'长期存档'}
const relations={c:'合作',v:'对抗'}
const channels={l:'本地同屏',n:'在线联机'}
const options={
  ...Object.fromEntries(menus.map(k=>[k,Object.fromEntries(branches[k][1].map(id=>[id,tags[id][0]]))])),
  horror:{yes:'只看恐怖',no:'排除恐怖'},
  mode:{solo:'单人',multi:'多人'},size:{1:'1 人',2:'2 人',3:'3 人',4:'4 人',5:'5 人',6:'6 人'},
  link:{f:'好友局',p:'公开组局'},service:{only:'长线网游',skip:'排除长线网游'},
  limit:{1:'1 级',2:'≤ 2 级',3:'≤ 3 级',4:'≤ 4 级',5:'5 级',p:'解谜免评'},
  ratio:{70:'70% 以上',80:'80% 以上',90:'90% 以上',95:'95% 以上'},reviews:{100:'100+',1000:'1,000+',10000:'1 万+'},
  age:{30:'近 30 天',90:'近 90 天',180:'近半年',365:'近一年'},cycle:cycles
}
const names={mode:'游玩模式',size:'最佳人数',link:'组局方式',service:'运营方式',game:'玩法',exp:'多人体验',sub:'模拟细分',role:'RPG 细分',adventure:'冒险细分',growthMode:'增量细分',top:'俯视角',horror:'恐怖元素',legacy:'关键词',limit:'上手难度',ratio:'好评率',reviews:'评价数',age:'发售时间',cycle:'投入周期',q:'关键词',hide:'隐藏 Beta',core:'仅主玩法',all:'匹配全部',favorites:'仅看收藏',sort:'排序'}
const defaults=()=>({q:'',mode:'',size:'',link:'',service:'',limit:'',ratio:'',reviews:'',age:'',cycle:'',game:[],exp:[],sub:'',role:'',adventure:'',growthMode:'',top:false,horror:'',legacy:[],hide:false,core:false,all:false,favorites:false,sort:'new'})
function restore(str){
  const p=new URLSearchParams(str),t=defaults()
  for(const k of Object.keys(t)){
    const v=p.get(k)
    if(!v)continue
    if(k==='q')t[k]=v.slice(0,100)
    else if(k==='sort'){if(Object.hasOwn(sorts,v))t.sort=v}
    else if(Array.isArray(t[k])){
      for(const key of v.split(',')){
        if(!Object.hasOwn(tags,key))continue
        if(k==='legacy'){if(!t.legacy.includes(key))t.legacy.push(key);continue}
        if(key==='fear'){t.horror='yes';continue}
        if(key==='top'){t.top=true;continue}
        if(subtypes.includes(key)){
          const menu=menuByChild[key],parent=branches[menu][0]
          t[menu]=key
          if(!t.game.includes(parent))t.game.push(parent)
          continue
        }
        const dest=gameKeys.includes(key)?t.game:expKeys.includes(key)?t.exp:t.legacy
        if(!dest.includes(key))dest.push(key)
      }
    }
    else if(typeof t[k]==='boolean')t[k]=v==='1'
    else if(Object.hasOwn(options[k],v))t[k]=v
  }
  if(t.game.length>1&&p.get('exp')?.split(',').includes('party')){
    t.game=t.game.filter(k=>k!=='party')
    t.legacy.push('party')
  }
  clearOrphanMenus(t)
  const relation=p.get('rel')
  if(relation==='c'||relation==='v'){
    const scoped=t.exp.filter(k=>k[1]===relation)
    t.exp=scoped.length?scoped:expKeys.filter(k=>k[1]===relation)
  }
  if(p.get('cycle')==='l'&&!t.service)t.service='only'
  if(['7','8','9'].includes(p.get('size'))){
    t.size=p.get('size')
  }
  if(t.size==='1'){t.mode='solo';t.link='';t.exp=[]}
  if(t.size&&t.size!=='1')t.mode='multi'
  return t
}
function serialize(st){
  const p=new URLSearchParams()
  for(const [k,v] of Object.entries(st)){
    if(!v||(k==='sort'&&v==='new')||Array.isArray(v)&&!v.length)continue
    p.set(k,v===true?'1':Array.isArray(v)?v.join(','):v)
  }
  return p.toString()
}
const clock=Date.parse(snapshot)
const age=day=>Math.round((clock-Date.parse(day))/86400000)
for(const x of items){
  x.peak=x.trend.reduce((a,b)=>!a||b.peak>a.peak?b:a,null)
  x.hot=x.trend.filter(t=>age(t.date)>=0&&age(t.date)<30).reduce((a,b)=>!a||b.peak>a.peak?b:a,null)
  x.search=norm([x.name,x.en,x.dev,x.extra,x.id,x.service?'长线网游 长期运营 网游':''].join(' '))
  x.best=x.pick?x.pick[0].split('–').map(Number):null
}
const social=new Set(['party','coop','pass','duel','talk','prank'])
const multiQueries={'多人合作':'c','多人竞技':'v','多人对抗':'v','多人':'*','单人':'solo'}
function supports(m,st,x){
  const q=norm(st.q)
  const need=Object.hasOwn(multiQueries,q)&&multiQueries[q]
  if(need&&(need==='solo'?m[1]!==1:m[1]===1||need!=='*'&&need!==m[2]))return false
  const [min,max,rel,access]=m
  if(x?.best?.[0]===1&&max!==1)return false
  if((need==='c'||need==='v')&&!x.exp.some(k=>k[1]===need))return false
  if(st.mode==='solo'&&max!==1)return false
  if(st.mode==='multi'&&max===1)return false
  if(st.size&&(!max||max<Number(st.size)||min>Number(st.size)))return false
  if(st.link&&!access.includes(st.link))return false
  if(st.exp.length&&!st.exp.some(k=>k[1]===rel&&x.exp.includes(k)))return false
  const qKey=alias.get(q)
  if(expKeys.includes(qKey)&&qKey[1]!==rel)return false
  const fits=k=>(!social.has(k)||max!==1)&&(k!=='pass'||rel==='c')&&(k!=='duel'||rel==='v')
  if(!st.legacy.every(fits)||!fits(qKey))return false
  return true
}
function matches(x,st){
  if(st.favorites&&!memory.stars.includes(x.id)||st.hide&&x.trial)return false
  if(st.age&&!(age(x.day)>=0&&age(x.day)<+st.age))return false
  if(st.ratio&&!(x.ratio>=+st.ratio)||st.reviews&&!(x.total>=+st.reviews))return false
  if(st.limit&&(st.limit==='p'?x.score!=='0':st.limit==='5'?x.score!=='5':!(+x.score>0&&+x.score<=+st.limit)))return false
  if(st.cycle&&!x.cycles.includes(st.cycle))return false
  if(st.size&&(!x.best||+st.size<x.best[0]||+st.size>x.best.at(-1)))return false
  if(st.top&&!x.top)return false
  if(st.service&&x.service!==(st.service==='only'))return false
  if(st.horror&&x.horror!==(st.horror==='yes'))return false
  if(!st.legacy.every(k=>x.legacy.includes(k)))return false
  const query=norm(st.q),key=alias.get(query)
  const byMode=Object.hasOwn(multiQueries,query)
  if((st.mode||st.size||st.link||st.exp.length||expKeys.includes(key)||byMode)&&!x.rooms.some(m=>supports(m,st,x)))return false
  const g=st.core?(x.noPrimary?[]:x.game.slice(0,1)):x.game
  const has=k=>{
    const selected=st[menuByParent[k]]
    return g.includes(k)&&(!selected||x.game.includes(selected))
  }
  if(st.game.length&&!(st.all?st.game.every(has):st.game.some(has)))return false
  if(query&&!byMode){
    const keys=[...g,...x.exp,...x.legacy.filter(k=>!subtypes.includes(k)),...x.game.filter(k=>subtypes.includes(k)),...(x.top?['top']:[])]
    if(key){
      if(gameKeys.includes(key)?!g.includes(key):!keys.includes(key))return false
    }else if(!x.search.includes(query)&&!keys.some(k=>[tags[k][0],...tags[k][2]].some(t=>norm(t).includes(query))))return false
  }
  return true
}
const count=st=>items.reduce((n,x)=>n+Number(matches(x,st)),0)
function change(k,val,base){
  const t={...base}
  if(k==='game'||k==='exp'||k==='legacy')t[k]=!val?[]:t[k].includes(val)?t[k].filter(v=>v!==val):[...t[k],val]
  else t[k]=val
  if(k==='mode'){
    if(val!=='multi'){t.link='';t.exp=[]}
    if(!val||(val==='solo'&&t.size!=='1')||(val==='multi'&&t.size==='1'))t.size=''
  }
  if(k==='size'&&val){
    t.mode=val==='1'?'solo':'multi'
    if(val==='1'){t.link='';t.exp=[]}
  }
  if(k==='link'&&val)t.mode='multi'
  if(k==='exp'&&t.exp.length&&t.mode==='solo'){t.mode='';t.size=''}
  if(menus.includes(k)&&val){
    const parent=branches[k][0]
    if(!t.game.includes(parent))t.game=[...t.game,parent]
  }
  clearOrphanMenus(t)
  return t
}
function namesFor(k,v){
  if(k==='q')return '“'+v+'”'
  if(k==='game'||k==='exp'||k==='legacy')return tags[v][0]
  if(k==='size'&&!options.size[v])return '最佳人数 '+v+(v==='9'?' 人以上':' 人')
  if(k==='ratio'||k==='reviews'||k==='limit'||k==='size')return names[k]+' '+options[k][v]
  return options[k]?.[v]||names[k]
}
function tokens(s){
  return Object.entries(s).flatMap(([k,v])=>k==='sort'||!v?[]:Array.isArray(v)?v.map(w=>[k,w]):[[k,v]])
}
function cleared(k,v,s){
  if(k==='game'||k==='exp'||k==='legacy')return change(k,v,s)
  if(k==='mode')return change('mode','',s)
  return {...s,[k]:defaults()[k]}
}

function choices(k, s, open=false, limit=6) {
  const val=k==='mode'&&s.exp.length?'multi':s[k]
  const empty=Array.isArray(val)?!val.length:!val
  const list=[{value:'',label:'不限',selected:empty}]
  if(Array.isArray(val)){
    const t=k==='game'?gameKeys:expKeys
    const base={...s,[k]:k==='game'&&s.all?s[k]:[]}
    const counts=Object.fromEntries(t.map(key=>{
      const one={...base,[k]:[...new Set([...base[k],key])]}
      if(k==='exp')one.mode='multi'
      if(k==='game'&&menuByParent[key])one[menuByParent[key]]=''
      return [key,count(one)]
    }))
    const useful=t.filter(key=>counts[key]>0&&!val.includes(key))
    const visible=new Set([...val,...useful.slice(0,Math.max(0,limit-val.length))])
    const show=k==='exp'||open?t:t.filter(key=>visible.has(key))

    for (const key of show) list.push({
      value:key,label:tags[key][0],count:counts[key],title:tags[key][3],menu:!!menuByParent[key],
      selected:val.includes(key),disabled:!counts[key]&&!val.includes(key)
    })
  }else{
    for(const [value,label] of Object.entries(options[k])){
      if(menus.includes(k)&&!items.some(x=>x.game.includes(value))) continue
      const n=count(change(k,value,s))
      list.push({value,label,selected:val===value,disabled:n===0&&val!==value&&k!=='mode',
        count:['mode','service','horror'].includes(k)?null:n,title:(tags[value]?.[3]||'')+' 匹配 '+n+' 款'})
    }
  }
  return list
}
function results(s){
  const metric=x=>({new:Date.parse(x.day)||0,good:x.ratio??-1,reviews:x.total??-1,peak:x.peak?.peak??-1,hot:x.hot?.peak??-1,easy:+x.score>0?6-Number(x.score):-1})[s.sort]
  return items.filter(x=>matches(x,s)).sort((a,b)=>metric(b)-metric(a)||(s.sort==='good'?b.total-a.total:0)||b.day.localeCompare(a.day))
}
function amount(min,max){return !max?'人数待核':(min===max?min:min+'–'+max)+' 人'}
function audience(x){
  if(x.best)return x.best[0]===1?'单人最佳':'最佳 '+x.pick[0]+' 人'
  const solo=x.rooms.some(m=>m[1]===1)
  const multi=x.rooms.some(m=>m[1]!==1)
  return solo&&multi?'单人 / 多人':solo?'单人':multi?'多人':'模式待核'
}
function tagset(x,s,full=false){
  const modes=x.rooms.filter(m=>supports(m,s,x))
  const moods=x.exp.filter(k=>modes.some(m=>m[2]===k[1]))
  const selected=k=>s.game.includes(k)||s.exp.includes(k)||s[menuByChild[k]]===k||k==='fear'&&s.horror==='yes'||k==='top'&&s.top
  const focus=x.game.filter(k=>subtypes.includes(k)&&s.game.includes(branches[menuByChild[k]][0]))
  const primary=x.game.filter(k=>!subtypes.includes(k))
  const extra=[...(x.horror?['fear']:[]),...(x.top?['top']:[])]
  const featured=x.game.filter(k=>['jrpg','pet','metro','inc'].includes(k))
  const arr=[...new Set([...x.game.slice(0,1),...[...moods,...extra,...focus,...primary].filter(selected),...focus,...featured,...moods.slice(0,1),...extra,...primary,...moods,...x.game])]
  const growth=x.game.includes('idle')?'idle':s.game.includes('inc')||alias.get(norm(s.q))==='active'?'active':'inc'
  const compact=arr.map(k=>k==='inc'||k==='idle'||k==='active'?growth:k)
  const visible=full?arr:[...new Set(compact)].slice(0,x.service?2:3)

  return visible.map(key=>({key,label:key==='fear'?'恐怖':tags[key][0],title:tags[key][3],selected:selected(key)}))
}
function applyTag(s,tag){
  const k=tag==='fear'?'horror':tag==='top'?'top':tag==='service'?'service':menuByChild[tag]||(gameKeys.includes(tag)?'game':'exp')
  const value=k==='top'?!s.top:k==='horror'?(s.horror==='yes'?'':'yes'):k==='service'?(s.service==='only'?'':'only'):tag
  return change(k,value,s)
}
return {items, menus, branches, names, options, cycles, relations, channels, defaults, restore, serialize, tokens, change,
  cleared, count, choices, results, namesFor, audience, amount, tagset, applyTag}
}
