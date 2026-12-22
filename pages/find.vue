<script setup>
import { ArrowRight, ArrowUpDown, ArrowUpRight, Bookmark, ChevronDown, CircleHelp, Link2, Plus, RotateCcw, Search, SlidersHorizontal, Users, X } from "lucide-vue-next"
import { createFinder, sorts } from "~/utils/finder.mjs"

useEditionSeo({title:"找游戏", description:"按人数、玩法和上手难度挑选游戏，查看好友派对、合作闯关和近期热门游戏。"})
const {data} = await useFetch("/api/finder.json")
if (!data.value?.items) throw createError({statusCode:503,statusMessage:"Game catalog unavailable"})
const storage="gamesignal.finder.v1"
const memory=reactive({stars:[],saved:[]})
const finder=createFinder(data.value,memory)
const {items,names,options,branches,menus,cycles,channels,relations}=finder
const state=shallowRef(finder.defaults())
const advanced=ref(false),expanded=ref(false),small=ref(false),shown=ref(12)
const dialog=ref(), sheet=ref(''), game=shallowRef(), nickname=ref(''), toast=ref(''), copyText=ref('')
const search=ref(), matchArea=ref(), choices=ref(), jump=ref('')
const savedGames=computed(()=>items.filter(x=>memory.stars.includes(x.id)))
const presets=[
  ['4 人好友派对','mode=multi&size=4&link=f&game=party'],
  ['双人轻松合作','mode=multi&size=2&exp=cc'],
  ['近期热门多人','mode=multi&sort=hot']
]
const results=computed(()=>finder.results(state.value))
const cards=computed(()=>results.value.slice(0,shown.value))
const hotCount=computed(()=>results.value.filter(x=>x.hot).length)
const tokens=computed(()=>finder.tokens(state.value).filter(([k])=>k!=='hide'&&!(k==='mode'&&(state.value.size||state.value.link||state.value.exp.length))))
const groups=computed(()=>{
  const s=state.value
  const lines=[['mode','size','limit']]
  if(s.mode==='multi'||s.exp.length||s.link) lines[0].push('link')
  lines.push(['game'])
  for(const k of menus)if(s.game.includes(branches[k][0]))lines.push([k])
  if(s.mode!=='solo')lines.push(['exp'])
  lines.push(['service','horror'])
  if(advanced.value)for(const k of ['cycle','ratio','reviews','age'])lines.push([k])
  return lines.map(row=>row.map(k=>({k,dropdown:['size','limit'].includes(k),choices:finder.choices(k,s,expanded.value,small.value?4:6)})))
})
const alternatives=computed(()=>{
  if(results.value.length>1)return []
  return tokens.value.filter(([k])=>!['mode','size','link','service','favorites'].includes(k))
    .map(([k,v])=>({k,v,n:finder.count(finder.cleared(k,v,state.value))})).filter(t=>t.n>results.value.length)
    .sort((a,b)=>Math.abs(4-a.n)-Math.abs(4-b.n)).slice(0,4)
})
const fmt=n=>n==null?'暂无':n.toLocaleString('zh-CN')
const percent=n=>n==null?'暂无':Number(n.toFixed(1))+'%'
const rating=x=>x.score==='0'?'解谜免评':+x.score?'上手 '+x.score+' 级':'暂未评级'
const peak=x=>state.value.sort==='hot'?x.hot:x.peak
const modeText=x=>[...x.cycles].map(k=>cycles[k]).join(' · ')
const title=computed(()=>({info:'数据与难度说明',saved:'我的收藏',save:'保存筛选',copy:'复制筛选链接',game:game.value?.name})[sheet.value])
const selected=x=>memory.stars.includes(x.id)
let timer
function message(text){
  toast.value=text
  clearTimeout(timer)
  timer=setTimeout(()=>toast.value='',2600)
}
function store(text){
  try{ localStorage.setItem(storage,JSON.stringify(memory));message(text) }
  catch{message('浏览器未允许存储，本次打开期间有效')}
}
function star(x){
  const had=selected(x)
  memory.stars=had?memory.stars.filter(id=>id!==x.id):[x.id,...memory.stars]
  store(had?'已移除收藏':'已收藏 '+x.name)
}
function update(next){
  state.value=next
  shown.value=12
  const query=finder.serialize(next)
  const url=location.pathname+(query?'?'+query:'')
  if(location.pathname+location.search+location.hash!==url){
    history.replaceState({...history.state,current:url},'',url)
  }
  nextTick(checkScroll)
}
function change(k,v){update(finder.change(k,v,state.value))}
function remove(k,v){update(finder.cleared(k,v,state.value))}
function reset(){advanced.value=false;expanded.value=false;update(finder.defaults())}
function load(query){
  dialog.value?.close()
  update(finder.restore(query))
  window.scrollTo(0,0)
}
function tag(key){
  dialog.value.close()
  update(finder.applyTag(state.value,key))
  choices.value.scrollIntoView({block:'start'})
}
async function open(kind,x){
  if(kind==='game')game.value=x
  if(kind==='save')nickname.value=(tokens.value.map(([k,v])=>finder.namesFor(k,v)).join(' · ')||sorts[state.value.sort]).slice(0,60)
  sheet.value=kind
  await nextTick()
  if(!dialog.value.open)dialog.value.showModal()
  dialog.value.scrollTop=0
  dialog.value.querySelector('input')?.select()
}
function save(){
  const name=nickname.value.trim()
  if(!name)return
  const query=finder.serialize(state.value)
  memory.saved=[{name,query},...memory.saved.filter(x=>x.query!==query)]
  dialog.value.close()
  store('已保存到「我的收藏」')
}
function forget(i){memory.saved.splice(i,1);store('筛选已删除')}
async function copy(){
  const q=finder.serialize({...state.value,favorites:false})
  copyText.value=location.origin+'/find/'+(q?'?'+q:'')
  try{await navigator.clipboard.writeText(copyText.value);message('已复制筛选链接，不含个人收藏')}
  catch{open('copy')}
}
function checkScroll(){
  if(!matchArea.value)return
  small.value=window.innerWidth<=730
  const top=matchArea.value.getBoundingClientRect().top
  jump.value=!small.value?'':top < -20?'↑ 返回筛选':top>innerHeight-65?'查看 '+results.value.length+' 款 ↓':''
}
function go(){(jump.value.startsWith('↑')?choices.value:matchArea.value).scrollIntoView({block:'start'})}
function toTop(){window.scrollTo(0,0)}
function shortcut(e){
  if(e.key==='/'&&!dialog.value.open&&document.activeElement!==search.value){
    e.preventDefault()
    search.value.focus()
  }
}
function restore(){
  state.value=finder.restore(location.search.slice(1)||location.hash.slice(1))
  shown.value=12
  nextTick(checkScroll)
}
// Static hydration temporarily uses /find before Nuxt restores the shared query.
const router=useRouter()
watch(router.currentRoute,route=>{
  if(import.meta.client && route.path.replace(/\/$/,'')==='/find') restore()
})
onMounted(()=>{
  try{
    const local=JSON.parse(localStorage.getItem(storage))
    if(Array.isArray(local?.stars))memory.stars=local.stars.filter(id=>items.some(x=>x.id===id))
    if(Array.isArray(local?.saved))memory.saved=local.saved.filter(x=>typeof x?.name==='string'&&typeof x?.query==='string')
  }catch{}
  restore()
  window.addEventListener('keydown',shortcut)
  window.addEventListener('resize',checkScroll)
  window.addEventListener('scroll',checkScroll,{passive:true})
  window.addEventListener('popstate',restore)
})
onBeforeUnmount(()=>{
  clearTimeout(timer)
  window.removeEventListener('keydown',shortcut)
  window.removeEventListener('resize',checkScroll)
  window.removeEventListener('scroll',checkScroll)
  window.removeEventListener('popstate',restore)
})
</script>

<template>
  <div class="finder wrap">
    <section class="title">
      <div class="finder-heading">
        <div class="wordmark"><h1>找游戏</h1><span>GAME FINDER</span></div>
        <DiscoveryLine />
      </div>
      <div class="actions">
        <label class="search"><Search/><input ref="search" type="search" placeholder="搜索游戏、团队或标签" aria-label="搜索游戏、团队或标签" :value="state.q" maxlength="100" @input="change('q',$event.target.value)"><kbd>/</kbd></label>
        <button class="outline" @click="open('saved')"><Bookmark/>我的收藏 {{ memory.stars.length+memory.saved.length||'' }}</button>
      </div>
    </section>
    <section ref="choices" class="filters" aria-label="筛选游戏">
      <div id="choices">
        <div v-for="(row,i) in groups" :key="row[0].k" :class="['filterline',{first:!i,specials:row[0].k==='service',submenu:menus.includes(row[0].k),extra:['cycle','ratio','reviews','age'].includes(row[0].k)}]">
          <template v-for="{k,dropdown,choices:entries} in row" :key="k">
            <label v-if="dropdown" class="drop">
              <span class="cap">{{ names[k] }}</span>
              <span><select :data-select="k" :aria-label="names[k]" :value="state[k]" @change="change(k,$event.target.value)">
                <option value="">不限</option>
                <option v-for="(label,v) in options[k]" :key="v" :value="v">{{ label }}</option>
              </select><ChevronDown/></span>
            </label>
            <div v-else class="group" :data-row="k">
              <span class="cap">{{ names[k] }}</span>
              <div class="chips">
                <button v-for="c in entries" :key="c.value" :class="['chip',{'has-menu':c.menu}]" :data-key="k" :data-val="c.value" :title="c.title" :aria-pressed="c.selected" :disabled="c.disabled" @click="change(k,c.value)">
                  {{ c.label }}<small v-if="c.count!=null">{{ c.count }}</small>
                </button>
              </div>
              <button v-if="k==='game'" class="expand" :aria-expanded="expanded" @click="expanded=!expanded">{{ expanded?'收起':'全部玩法' }}<ChevronDown/></button>
            </div>
          </template>
        </div>
      </div>
      <div v-if="advanced" class="advopts extra">
        <label v-for="[key,label] in [['top','俯视角'],['core','仅匹配主玩法'],['all','同时满足所选玩法']]" :key="key"><input type="checkbox" :checked="state[key]" @change="change(key,!state[key])">{{ label }}</label>
      </div>
      <div class="tools">
        <button id="more" :aria-expanded="advanced" @click="advanced=!advanced; $nextTick(checkScroll)"><SlidersHorizontal/>更多筛选<ChevronDown class="arr"/></button>
        <span class="spacer"></span>
        <button @click="reset"><RotateCcw/>重置</button>
        <button @click="copy"><Link2/>复制链接</button>
        <button class="accent" @click="open('save')"><Plus/>保存筛选</button>
      </div>
    </section>
    <div v-if="tokens.length" id="current">
      <button v-for="[k,v] in tokens" :key="k+v" class="token" @click="remove(k,v)">{{ finder.namesFor(k,v) }}<X/></button>
    </div>
    <div v-else-if="!state.hide&&state.sort==='new'" class="presets">
      <b>常用组合</b><button v-for="[label,query] in presets" :key="query" @click="load(query)">{{ label }} <ArrowRight/></button>
    </div>
    <section ref="matchArea" class="matches" aria-label="匹配结果">
      <div class="resulthead">
        <h2 aria-live="polite"><strong>{{ results.length }}</strong> 款游戏</h2>
        <div class="sortline">
          <label><input type="checkbox" :checked="state.hide" @change="change('hide',!state.hide)">隐藏 Beta</label>
          <label class="sort"><ArrowUpDown/><select :value="state.sort" aria-label="结果排序" @change="change('sort',$event.target.value)"><option v-for="(label,k) in sorts" :key="k" :value="k">{{ label }}</option></select><ChevronDown class="arr"/></label>
        </div>
      </div>
      <div id="hint">
        <button @click="game=null;open('info')"><CircleHelp/>人数与难度说明</button>
        <span v-if="state.size">按推荐人数筛选，包含你自己。未评定的游戏暂不列出。</span>
        <span v-if="state.sort==='hot'">近 30 天有记录的 {{ hotCount }} 款按在线峰值优先排列。</span>
        <span v-if="state.all&&state.core&&state.game.length>1">每款游戏只有一个主玩法，可取消「仅匹配主玩法」。</span>
      </div>
      <div id="cards">
        <article v-for="(x,i) in cards" :key="x.id">
          <button class="cover" :aria-label="'查看 '+x.name" @click="open('game',x)"><CaseCover :src="x.cover" :title="x.name" compact :priority="i<3"/></button>
          <button class="bookmark" :aria-pressed="selected(x)" :aria-label="(selected(x)?'取消收藏 ':'收藏 ')+x.name" @click="star(x)"><Bookmark/></button>
          <div class="meta"><span><Users/>{{ finder.audience(x) }}</span><time v-if="x.day">{{ x.day.slice(0,10).replaceAll('-','.') }} {{ x.trial?'测试':'发售' }}</time></div>
          <h3><button @click="open('game',x)">{{ x.name }}</button></h3>
          <div class="tags">
            <button v-if="x.service" class="tag live" @click="tag('service')">长线网游</button>
            <button v-for="t in finder.tagset(x,state)" :key="t.key" :class="['tag',{hit:t.selected}]" :title="t.title" @click="tag(t.key)">{{ t.label }}</button>
          </div>
          <p class="summary">{{ x.summary }}</p>
          <div class="player"><span>{{ modeText(x) }}</span><button class="rate" :title="x.why" @click="open('game',x)">{{ rating(x) }}<span v-if="+x.score>0" class="dashes"><i v-for="n in 5" :key="n" :class="{lit:n<=+x.score}"/></span></button></div>
          <div class="cardtail">
            <span :title="fmt(x.total)+' 条评价'">好评 <b class="num" :class="{good:x.ratio>=80}">{{ percent(x.ratio) }}</b></span>
            <span :title="peak(x)?.date">{{ state.sort==='hot'?'近期峰值':'观测峰值' }} <b class="num">{{ fmt(peak(x)?.peak) }}</b></span>
            <button @click="open('game',x)">详情 <ArrowRight/></button>
          </div>
        </article>
      </div>
      <div v-if="!results.length||alternatives.length" class="empty">
        <h3>{{ results.length?'还想多看几款？':'没有完全符合条件的游戏' }}</h3>
        <p>{{ alternatives.length?'可以手动放宽以下条件。':'换个关键词，或减少筛选条件后再试。' }}</p>
        <button v-for="t in alternatives" :key="t.k+t.v" class="outline" @click="remove(t.k,t.v)">取消「{{ finder.namesFor(t.k,t.v) }}」 · {{ t.n }} 款</button>
        <button class="outline" @click="reset">重置全部</button>
      </div>
      <button v-if="results.length>shown" id="next" @click="shown+=12">继续浏览 · 余下 {{ results.length-shown }} 款 ↓</button>
    </section>
    <footer><span>观测至 {{ data.snapshot }}</span><button @click="game=null;open('info')">数据与难度说明</button><button @click="toTop">返回顶部 ↑</button></footer>
    <button v-if="jump" id="jump" @click="go">{{ jump }}</button>
    <dialog ref="dialog" aria-labelledby="finder-heading" @click.self="dialog.close()">
      <div class="between dialoghead"><h2 id="finder-heading">{{ title }}</h2><button class="close" aria-label="关闭" @click="dialog.close()"><X/></button></div>
      <template v-if="sheet==='game'&&game">
        <CaseCover :key="game.id" :src="game.cover" :title="game.name" compact priority/>
        <div class="inner">
          <small>{{ [game.name!==game.en?game.en:'',game.dev,game.day].filter(Boolean).join(' · ') }}</small>
          <div class="tags">
            <button v-if="game.service" class="tag live" @click="tag('service')">长线网游</button>
            <button v-for="t in finder.tagset(game,state,true)" :key="t.key" class="tag" :title="t.title" @click="tag(t.key)">{{ t.label }}</button>
          </div>
          <p class="intro">{{ game.summary }}</p>
          <small v-if="game.provisional">按商店资料初步归类，推荐体验待复核。</small>
          <div class="facts">
            <div>Steam 好评率<strong>{{ percent(game.ratio) }}</strong><small>{{ game.total?fmt(game.total)+' 条评价':'暂无记录' }}</small></div>
            <div>档案观测峰值<strong>{{ fmt(game.peak?.peak) }}</strong><small>{{ game.peak?.date }}</small></div>
          </div>
          <template v-if="game.playNote"><h3>推荐体验</h3><p>{{ game.playNote }}</p></template>
          <h3>游玩方式</h3><p>{{ modeText(game) }}</p>
          <ul>
            <li v-for="([min,max,rel,access,note],i) in game.rooms" :key="i">
              <b>{{ max===1?'单人':game.id==='5175310'?'最多 8 人':(game.id==='4704690'?'官方建议 ':'')+finder.amount(min,max) }}</b>
              {{ [relations[rel],...[...access].map(k=>options.link[k]||channels[k])].filter(Boolean).join(' · ') }}
              <template v-if="max!==1"><br><small>{{ note }}</small></template>
            </li>
          </ul>
          <template v-if="game.pick"><h3>最佳人数 · {{ game.pick[0] }} 人</h3><p>{{ game.pick[1] }}</p></template>
          <small v-else>最佳人数暂未评定</small>
          <h3>{{ rating(game) }}　<button class="accent" @click="open('info')">评级说明</button></h3>
          <p><small v-if="+game.score>0">{{ game.editor?'主编定级':'AI 初评' }} · </small>{{ game.why }}</p>
          <small v-if="game.hot">近 30 天观测峰值 {{ fmt(game.hot.peak) }} 人 · {{ game.hot.date }}</small>
          <div class="links">
            <button class="outline" @click="star(game)"><Bookmark/>{{ selected(game)?'取消收藏':'收藏' }}</button>
            <NuxtLink class="outline" :to="'/games/'+game.slug">游戏档案 <ArrowRight/></NuxtLink>
            <a class="outline" :href="'https://store.steampowered.com/app/'+game.id+'/'" target="_blank" rel="noopener noreferrer">Steam 商店 <ArrowUpRight/></a>
            <NuxtLink v-if="game.article" class="outline" :to="'/articles/'+game.article">阅读文章 <ArrowRight/></NuxtLink>
            <a v-if="game.id==='2483190'" class="outline" href="https://forza.net/news/forza-horizon-6-progression" target="_blank" rel="noopener noreferrer">官方模式说明 <ArrowUpRight/></a>
            <a v-if="game.id==='4126040'" class="outline" href="https://funplus.com/games/aniimo/" target="_blank" rel="noopener noreferrer">官方玩法说明 <ArrowUpRight/></a>
          </div>
        </div>
      </template>
      <div v-if="sheet==='saved'" class="inner">
        <h3>常用筛选</h3>
        <p v-if="!memory.saved.length">选好条件后点「保存筛选」，下次就能从这里打开。</p>
        <div v-for="(entry,i) in memory.saved" :key="entry.query" class="savedrow">
          <button @click="load(entry.query)">{{ entry.name }} · {{ finder.count(finder.restore(entry.query)) }} 款</button>
          <button class="del" @click="forget(i)">删除</button>
        </div>
        <h3>收藏的游戏 · {{ savedGames.length }}</h3>
        <button v-if="savedGames.length" class="primary" @click="load('favorites=1')">仅看收藏</button>
        <p v-else>点击封面右上角的书签即可收藏游戏。</p>
        <div v-for="x in savedGames" :key="x.id" class="savedrow"><button @click="open('game',x)">{{ x.name }}</button><button class="del" @click="star(x)">移除</button></div>
        <small>收藏和常用筛选只保存在当前浏览器。</small>
      </div>
      <form v-if="sheet==='save'" class="inner" @submit.prevent="save">
        <label>筛选名称<input v-model="nickname" class="savetext" required maxlength="60"></label>
        <p>只保存在当前浏览器，下次可从「我的收藏」打开。</p><button class="primary" :disabled="!nickname.trim()">保存</button>
      </form>
      <div v-if="sheet==='copy'" class="inner"><label>复制下面的链接，不含个人收藏。<input readonly class="savetext" :value="copyText"></label></div>
      <div v-if="sheet==='info'" class="inner">
        <button v-if="game" class="accent back" @click="open('game',game)">← 返回详情</button>
        <h3>最佳人数</h3><p>推荐一起玩的人数，包含你自己。可容纳的人数见游戏详情。选定人数后，未评定最佳人数的游戏会暂时隐藏。好友局可以由熟人独立开局，公开组局包含匹配或开放房间。</p>
        <h3>上手难度</h3><p class="intro">触摸到一个游戏的核心乐趣需要掌握的最小学习成本是多少，这就是我理解的难度。</p>
        <p>学会何时反击、该出哪招，算学习。把这一招练到十次能打出九次，算练习。练习时长、现实知识和积攒资源的时间不计入等级。</p>
        <ol><li>没玩过电子游戏也能参与。</li><li>有一点游戏经验便能看懂。</li><li>常玩不同游戏的玩家通常容易上手。</li><li>需要花时间研究相互影响的机制。</li><li>需要理解很多机制，或吃透复杂的机制联动。</li></ol>
        <p>以解谜为核心的作品免评。主编定级与 AI 初评分开标明。玩法、体验和最佳人数含 AI 辅助判断，可能随复核调整。</p>
        <h3>多选与细分</h3><p>同组多选默认满足一项即可，不同组同时满足。「更多筛选」可以改为同时满足所有所选玩法。多人体验看失误代价、配合与胜负压力。支持合作不一定代表推荐合作。</p>
        <h3>口碑与热度</h3><p>好评率和在线峰值取自本站档案。近期热门按截至 {{ data.snapshot }} 的近 30 天最高观测值排序，缺少记录的排在后面。观测峰值与当前在线人数、历史最高值可能不同。</p>
      </div>
    </dialog>
    <div v-if="toast" id="toast" role="status">{{ toast }}</div>
  </div>
</template>
<style scoped src="../assets/css/finder.css"></style>
