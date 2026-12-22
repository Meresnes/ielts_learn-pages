const entries=lexicon.map(([en,ru,topic],id)=>({en,ru,topic,id})),byWord=new Map(entries.map(x=>[x.en,x]))
for(let [en,[ipa,ru]] of Object.entries(glossary))if(!byWord.has(en)){let x={en,ru,topic:'Из заданий',id:entries.length};entries.push(x);byWord.set(en,x)}
const topics=[...new Set(lexicon.map(x=>x[2]))],minute=60000,dayMs=86400000
let searchTerm='',topic='',tabName='all',limit=30,currentCard,shown=false,waiter,reviewed=0
const active=id=>state.cards[id]&&!state.cards[id].removed
const selected=()=>entries.concat(customList()).filter(e=>active(e.id))
const scheduled=()=>selected().filter(e=>state.cards[e.id].n)
const fresh=()=>selected().filter(e=>!state.cards[e.id].n)
const due=()=>scheduled().filter(e=>state.cards[e.id].due<=Date.now()).sort((a,b)=>state.cards[a.id].due-state.cards[b.id].due)
const allowance=()=>Math.max(0,state.cap-scheduled().filter(e=>state.cards[e.id].first===day(new Date())).length)
const ready=()=>due().length+Math.min(fresh().length,allowance())
function nextTime(t){let d=t-Date.now();if(d<=0)return 'Пора повторить';if(d<3600000)return 'Через '+Math.ceil(d/minute)+' мин';return new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function pronunciation(x){let ipa=glossary[x.en]?.[0];return ipa?'<span class="ipa">/'+ipa+'/</span>':''}
function sound(id,accent){let str=entries[id].raw||entries[id].en;if(!window.speechSynthesis)return alert('Озвучивание недоступно в браузере');speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(str);u.lang=accent===1?'en-GB':accent===2?'en-US':state.voice;u.rate=.85;speechSynthesis.speak(u)}
function audioButton(id){return '<button class="voice" aria-label="Прослушать" onclick="sound('+id+')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3zM15 8q5 4 0 8M18 5q8 7 0 14"/></svg></button>'}
function addCard(id){id=rootId(id);if(active(id))return;state.cards[id]={at:Date.now(),due:0,n:0,interval:0,ease:2.5};save()}
function toggleCard(id){if(active(id)){if(!confirm('Убрать карточку и её расписание из личной колоды?'))return;state.cards[id]={removed:true,at:Date.now()}}else addCard(id);save();listWords()}
function statsDeck(){return `<div class="deckStats"><div><strong>${fresh().length}</strong>Новые</div><div><strong>${due().length}</strong>Повторить</div><div><strong>${scheduled().length}</strong>В изучении</div></div>`}
function quickDeck(){return `<div class="card deckQuick"><div class="row"><h3>Мои слова</h3>${jump('Словарь','words','muted')}</div>${statsDeck()}${ready()?jump('Учить · '+ready(),'review'):jump('Выбрать слова','words','secondary')}</div>`}
function vocabulary(){
 page('Словарь',`<div class="card"><div id="deckTop"></div><details><summary>Как работают повторения</summary><p>Добавь слова из каталога или из задания. Сначала идут карточки, срок которых наступил, затем новые в пределах дневного лимита. Попробуй вспомнить ответ до переворота.</p><p>«Снова» вернёт карточку через минуту, «Трудно» даст короткий интервал, «Хорошо» и «Легко» увеличат его. Чем стабильнее ответы, тем реже повторы. Каждое повторение приносит 5 XP.</p><label>Новых в день <select onchange="state.cap=+this.value;stamp('cap');save();listWords()">${[5,10,15,20,30,50].map(n=>'<option '+(state.cap===n?'selected':'')+'>'+n+'</option>').join('')}</select></label><label><input type="checkbox" ${state.flipped?'checked':''} onchange="state.flipped=this.checked;stamp('flipped');save()"> Сначала показывать русский перевод</label></details></div>
 ${wordTools()}<div class="card"><div class="filters">${[['all','Все · 3 000'],['mine','Моя колода'],['new','Новые слова'],['due','Повторить']].map(([k,t])=>btn(t,"tabName='"+k+"';limit=30;topic=searchTerm='';vocabulary()",tabName===k?'primary':'secondary')).join('')}</div>
 <div class="searchRow"><input type="search" aria-label="Поиск слов" placeholder="Слово или перевод" oninput="searchTerm=this.value;limit=30;listWords()"><select aria-label="Тема" id="topic" onchange="topic=this.value;limit=30;listWords()"><option value="">Все темы</option>${topics.map(t=>'<option>'+t+'</option>').join('')}</select></div><div id="wordsList"></div></div>`)
 $('input[type=search]').value=searchTerm;$('#topic').value=topic;listWords()
}
function visibleWords(){
 let arr=tabName==='mine'?selected():tabName==='new'?fresh():tabName==='due'?due():entries.slice(0,3000)
 let s=searchTerm.toLowerCase().trim().replaceAll("'",'’')
 if(s&&tabName==='all')arr=entries.concat(customList());return arr.filter(x=>(!topic||x.topic===topic)&&(!s||x.en.includes(s)||x.ru.toLowerCase().includes(s))).sort((a,b)=>Number(b.en===s)-Number(a.en===s)||Number(b.en.startsWith(s))-Number(a.en.startsWith(s))||Number(a.topic==='Лексика заданий')-Number(b.topic==='Лексика заданий'))
}
function addBatch(){visibleWords().filter(x=>!active(rootId(x.id))).slice(0,10).forEach(x=>addCard(x.id));listWords()}
function listWords(){
 let arr=visibleWords(),num=ready(),next=scheduled().map(e=>state.cards[e.id].due).sort((a,b)=>a-b)[0]
 $('#deckTop').innerHTML='<div class="row"><h3>Новые слова и повторения</h3>'+jump('Учить'+(num?' · '+num:''),'review')+'</div>'+statsDeck()+'<p class="muted">Сегодня можно начать ещё '+allowance()+' новых карточек.'+(next?' Ближайший повтор — '+nextTime(next).toLowerCase()+'.':'')+'</p>'
 $('#wordsList').innerHTML='<div class="row"><small>Найдено — '+arr.length+'</small>'+(arr.some(x=>!active(rootId(x.id)))?btn('Добавить первые '+Math.min(10,arr.filter(x=>!active(rootId(x.id))).length),'addBatch()','secondary'):'')+'</div>'+arr.slice(0,limit).map(wordRow).join('')+(arr.length>limit?btn('Показать ещё','limit+=30;listWords()','secondary'):'')+(!arr.length?'<p>Здесь пока нет слов. Попробуй другую тему или открой вкладку «Все».</p>':'')
}
function interval(c,r){
 let d=c.interval||0
 if(r===0)return minute
 if(d<dayMs)return [minute,10*minute,dayMs,4*dayMs][r]
 return Math.max(Math.round(d/dayMs)+1,Math.round(d/dayMs*[0,1.25,c.ease,c.ease*1.35][r]))*dayMs
}
function grade(r){
 let c=state.cards[currentCard];if(!shown||!c||c.removed||c.due>Date.now())return review()
 let now=Date.now(),gap=interval(c,r);shown=false
 Object.assign(c,{again:(c.again||0)+Number(r===0),due:now+gap,at:now,interval:gap,n:c.n+1,first:c.first||day(new Date()),ease:Math.max(1.4,Math.min(3,c.ease+[-.2,-.12,0,.15][r]))})
 state.reviews[uid()]=day(new Date());reviewed++;touch();review()
}
function review(reveal=false){
 clearTimeout(waiter);shown=reveal
 if(!reveal)currentCard=(due()[0]||(allowance()?fresh()[0]:null))?.id
 let x=entries[currentCard],c=state.cards[currentCard]
 if(!x||!active(currentCard)){
 let t=scheduled().map(x=>state.cards[x.id].due).sort((a,b)=>a-b)[0]
 page('Повторение',`<div class="card"><h2>${selected().length?'На сейчас всё!':'Начни с нескольких слов'}</h2><p>Карточек за тренировку — ${reviewed} · +${reviewed*5} XP</p>${t?'<p>Ближайшее повторение — '+nextTime(t).toLowerCase()+'.</p>':''}${fresh().length&&!allowance()?'<p>Лимит новых слов исчерпан. Завтра появятся следующие.</p>':''}${jump('Открыть словарь','words')}</div>`,'words','Словарь')
 if(t&&t>Date.now())waiter=setTimeout(()=>{if(location.hash==='#review')review()},Math.min(3600000,t-Date.now()+100));return
 }
 let front=state.flipped?x.ru:x.en,back=state.flipped?x.en:x.ru
 page('Повторение',`<div class="card flash"><div class="row"><span class="tag">${c.n?'Повторение':'Новое слово'}</span><small>Осталось · ${ready()}</small></div><small>${x.topic}</small><h2>${front}</h2>${!state.flipped||shown?pronunciation(x)+audioButton(x.id):''}${shown?'<h3>'+back+'</h3><details><summary>Формы и контекст</summary>'+infoBox(x)+'</details><p class="muted">Когда показать карточку снова?</p><div class="ratings">'+['Снова','Трудно','Хорошо','Легко'].map((a,i)=>{let v=interval(c,i);return btn(a+'<small>'+(v<dayMs?v/minute+' мин':v/dayMs+' дн.')+'</small>','grade('+i+')',['bad','orange','green','secondary'][i])}).join('')+'</div>':'<p class="muted">Вспомни перевод, затем проверь себя.</p>'+btn('Показать ответ','review(true)')}</div>`,'words','Словарь')
}
const invalid={babys:'babies',babyes:'babies',buss:'buses',childs:'children',childrens:'children',keies:'keys'}
const tip=document.createElement('div')
tip.id='hint';tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-label','Перевод');document.body.append(tip)
const HOVER_DELAY_MS=700
let closeTimer,anchor,hoverTimer,pendingWord
function cancelHover(){
 clearTimeout(hoverTimer)
 pendingWord=null
}
function hideHint(){cancelHover();clearTimeout(closeTimer);tip.hidden=true;anchor=null}
function showHint(el){
 cancelHover()
 clearTimeout(closeTimer);anchor=el
 let w=el.textContent.toLowerCase(),wrong=Object.hasOwn(invalid,w),x=byWord.get(wrong?invalid[w]:w)
 if(!x)return
 tip.innerHTML=`<div class="row"><b>${x.en}</b>${audioButton(x.id)}${btn('×','hideHint()','muted')}</div>${pronunciation(x)}<p>${wrong?'Ошибочная форма. Правильно — '+x.en+'. ':''}${x.ru}</p>${btn(active(rootId(x.id))?'✓ В колоде':'＋ В новые слова','sourceContext('+x.id+');showHint(anchor)','secondary')}${el.closest('button:not(:disabled)')?btn('Выбрать','selectHint()','primary'):''}`
 tip.hidden=false;let r=el.getBoundingClientRect(),h=tip.offsetHeight
 tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+r.width/2-tip.offsetWidth/2))+'px'
 tip.style.top=Math.max(6,r.top>=h+10?r.top-h-5:Math.min(innerHeight-h-6,r.bottom+5))+'px'
}
function selectHint(){let b=anchor?.closest('button');hideHint();b?.click()}
function bindWords(){
 let walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),list=[]
 while(walker.nextNode()){let t=walker.currentNode;if(t.parentElement.closest('h2,h3,p,.choice,.piece,.box,summary,.example')&&!t.parentElement.closest('.hintWord,textarea,select,script,svg,style'))list.push(t)}
 for(let t of list){
  let s=t.nodeValue,frag=document.createDocumentFragment(),pos=0
  for(let m of s.matchAll(/[a-zé]+(?:’[a-z]+)?/gi)){
   let k=m[0].toLowerCase();if(!byWord.has(k)&&!Object.hasOwn(invalid,k))continue
   let el=document.createElement('span');el.className='hintWord';el.textContent=m[0];frag.append(s.slice(pos,m.index),el);pos=m.index+m[0].length
  }
  if(pos){frag.append(s.slice(pos));t.replaceWith(frag)}
 }
}
document.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return
 const word=e.target
 if(tip.contains(word)||word===anchor){
  cancelHover()
  clearTimeout(closeTimer)
  return
 }
 if(e.buttons||!word.matches('.hintWord'))return
 hideHint()
 pendingWord=word
 hoverTimer=setTimeout(()=>{
  if(pendingWord===word&&word.isConnected&&word.matches(':hover'))showHint(word)
 },state.delay||HOVER_DELAY_MS)
})
document.addEventListener('pointerout',e=>{
 if(e.pointerType!=='mouse')return
 if(e.target===pendingWord)cancelHover()
 if(e.target===anchor||tip.contains(e.target)){
  clearTimeout(closeTimer)
  closeTimer=setTimeout(hideHint,350)
 }
})
document.addEventListener('pointerdown',cancelHover)
document.addEventListener('pointercancel',cancelHover)
window.addEventListener('blur',hideHint)
document.addEventListener('click',e=>{if(tip.contains(e.target))return
 if(e.target.matches('.hintWord')&&(!e.target.closest('button')||e.pointerType==='touch'||matchMedia('(hover:none)').matches)){e.stopPropagation();e.preventDefault();showHint(e.target)}else hideHint()
},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideHint()})
window.addEventListener('scroll',hideHint);window.addEventListener('resize',hideHint);main.addEventListener('dragstart',hideHint)
new MutationObserver(records=>{if(anchor&&!anchor.isConnected)hideHint();if(/^#(quiz|skill\/|lesson|errors)/.test(location.hash)&&records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches('.hintWord'))))bindWords()}).observe(main,{childList:true,subtree:true})
