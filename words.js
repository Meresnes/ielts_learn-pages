const escapeText=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=v=>v.toLowerCase().trim().replaceAll("'",'’').replace(/\s+/g,' ')
function rootId(id){
 let x=entries[id],root=x&&byWord.get(families[x.en])
 return root?.id??id
}
function customList(){
 let a=[]
 for(let [k,d] of Object.entries(state.custom||{})){
  let id=Number(k)
  if(!Number.isSafeInteger(id)||id>=0||typeof d?.en!=='string'||typeof d.ru!=='string')continue
  let x={id,en:escapeText(d.en),ru:escapeText(d.ru),topic:'Свои слова',raw:d.en,example:escapeText(d.example)}
  entries[id]=x;a.push(x)
 }
 return a
}
function wordSetup(){
 customList()
 for(let k of Object.keys(state.cards)){
  let id=+k,r=rootId(id),c=state.cards[k]
  if(c.removed||r===id)continue
  if(!state.cards[r]||c.at>state.cards[r].at)state.cards[r]={...c}
  state.cards[k]={removed:true,at:c.at}
 }
}
function sourceContext(id){
 let q=location.hash.startsWith('#quiz/')&&quiz?.qs[quiz.pos-(quiz.lock?1:0)]
 let text=anchor?.closest('p,h2,summary,.box,.piece,.choice')?.innerText||''
 if(q)text=q.example!=null?lessons[q.i].examples[q.example].full:q.kind==='sort'?q.a[0]:q.p.replace('___',q.a[0])
 if(text)state.contexts[uid()]={id:rootId(id),word:entries[id].en,text:text.slice(0,480),at:Date.now()}
 addCard(id);save()
}
function submitWord(f){
 let data=new FormData(f),en=norm(data.get('english')),ru=data.get('russian').trim(),example=data.get('example').trim()
 if(!en||!ru)return
 let id=byWord.get(en)?.id??customList().find(x=>x.raw===en)?.id
 if(id==null){id=-Date.now()*1000-Math.floor(Math.random()*999);state.custom[id]={en,ru,example};customList()}
 else if(example)state.contexts[uid()]={id:rootId(id),word:en,text:example,at:Date.now()}
 addCard(id);save();tabName='mine';searchTerm=entries[rootId(id)].en;topic='';vocabulary()
}
function wordTools(){
 let counts=Object.values(state.spells),learned=scheduled().filter(x=>state.cards[x.id].interval>=21*dayMs).length
 return `<div class="card"><h3>Личная практика</h3><div class="flex wrap">${jump('Правописание','spell')}${jump('Неправильные глаголы','verbs','secondary')}${jump('Фразовые глаголы','phrases','secondary')}</div>
 <p class="muted">Повторений — ${Object.keys(state.reviews).length} · Интервал от 21 дня — ${learned} · Диктант без ошибок — ${counts.filter(c=>c.ok).length} из ${counts.length}</p>
 <details><summary>Добавить своё слово или выражение</summary><form class="custom" onsubmit="event.preventDefault();submitWord(this)"><input name="english" maxlength="95" required placeholder="Слово или фраза" aria-label="Слово или фраза" type="text"><input type="text" name="russian" maxlength="140" placeholder="Перевод" aria-label="Перевод" required><input type="text" name="example" maxlength="350" placeholder="Пример в контексте" aria-label="Пример"><button class="primary">В колоду</button></form></details>
 <details><summary>Подсказки и произношение</summary><label>Наведение <input type="range" min="200" max="2000" step="100" value="${state.delay}" oninput="this.nextElementSibling.textContent=this.value+' мс';state.delay=+this.value;stamp('delay');save()"><output>${state.delay} мс</output></label><label>Озвучивание <select onchange="state.voice=this.value;stamp('voice');save()"><option value="en-GB">Британское</option><option value="en-US" ${state.voice==='en-US'?'selected':''}>Американское</option></select></label><small>Доступные голоса зависят от устройства. В транскрипциях используется британский вариант.</small></details></div>`
}
function infoBox(x){
 let id=rootId(x.id),word=entries[id].en,c=state.cards[id]
 let [level,pos,syn,ant,related,pairs,sample,use]=detailed[word]||[]
 let forms=Object.keys(families).filter(k=>families[k]===word&&k!==word)
 let context=Object.values(state.contexts).filter(v=>v.id===id).sort((a,b)=>b.at-a.at).slice(0,5)
 let examples=lessons.flatMap(l=>l.examples).filter(e=>(' '+e.full.toLowerCase().replace(/[.,?]/g,'')+' ').includes(' '+word+' ')).slice(0,2)
 let connections=word.includes(' ')?[]:lexicon.filter(a=>a[0].endsWith(' '+word)).slice(0,4)
 let from=verbInfo[word]?.join(' · ')
 let formSet=Object.keys(verbInfo).includes(word)
 let info=[['Уровень и часть речи',level?level+' · '+pos:formSet?'Неправильный глагол':phrasal.has(word)?'Устойчивое сочетание':word.includes(' ')?'Выражение':null],['Основная форма',x.en!==word?word:null],['Три формы',from],['Словоформы',forms.join(', ')],['Близкие значения',syn],['Антонимы',ant],['Однокоренные слова',related],['Сочетания',pairs||connections.map(a=>a[0]).join(', ')],['Применение',use||x.topic],['Пример',sample||phrasal.get(word)||x.example||examples.map(e=>e.full+' — '+e.tr).join(' ')],['Из твоих заданий',context.map(v=>escapeText(v.word)+' · '+escapeText(v.text)).join('<br>')],['Повторения',active(id)?c.n+' · '+(c.n?nextTime(c.due):'Новое')+' · «Снова» '+(c.again||0):'Пока вне колоды']]
 return '<div class="wordInfo"><div class="flex">'+btn('UK','sound('+x.id+',1)','secondary')+btn('US','sound('+x.id+',2)','secondary')+'</div>'+info.filter(r=>r[1]).map(([title,t])=>'<p><small>'+title+'</small><br>'+t+'</p>').join('')+'</div>'
}
function wordRow(x){
 let id=rootId(x.id)
 return `<div class="wordRow">${audioButton(x.id)}<div class="grow"><details ontoggle="if(this.open)this.lastElementChild.innerHTML=infoBox(entries[${x.id}])"><summary>${x.en} ${pronunciation(x)}</summary><div></div></details><div>${x.ru}</div><small>${x.topic}${active(id)?' · '+(state.cards[id].n?nextTime(state.cards[id].due):'Новое'):''}</small></div>${btn(active(id)?ic('check'):'＋','toggleCard('+id+')',active(id)?'tile green':'tile')}</div>`
}
let spellList=[],spellPos=0,spellScore=0,spellMode=''
function wordGroup(mode){
 let irr=mode==='verbs',arr=irr?irregular:phrases
 page(irr?'Неправильные глаголы':'Фразовые глаголы и обороты','<div class="card">'+btn(irr?'Тренировать V2 и V3':'Тренировать выражения',"beginSpell('"+mode+"')")+arr.map(v=>{let x=byWord.get(v[0]);return wordRow({...x,ru:irr?v.slice(1,3).join(' · ')+' — '+v[3]:v[1]+' · '+v[2]})}).join('')+'</div>','words','Словарь')
}
function beginSpell(mode){
 spellMode=mode;spellPos=spellScore=0
 let list=mode==='verbs'?irregular.map(([en,v2,v3])=>{let t=Math.random()<.5;return {p:en+' · '+(t?'V2':'V3'),key:t?v2:v3,x:byWord.get(en)}}):mode==='phrases'?phrases.map(([en,ru,ex])=>({p:ru+' · '+ex.replace(new RegExp(en,'i'),'___'),key:en,x:byWord.get(en)})):(selected().length?selected():visibleWords()).map(x=>({p:x.ru,key:x.raw||x.en,x}))
 if(!list.length){tabName='all';topic=searchTerm='';return vocabulary()}
 spellList=shuffle(list).slice(0,12);spellPage()
}
function spellPage(){
 let item=spellList[spellPos]
 if(!item)return page('Верно — '+spellScore+' из '+spellList.length,'<div class="card">'+(spellMode==='repair'?jump('К ошибкам','errors'):btn('Ещё раунд','beginSpell(spellMode)'))+'</div>','words','Словарь')
 let {p,key,x}=item
 page('Правописание',`<div class="card"><small>${spellPos+1} из ${spellList.length} · ${spellMode==='verbs'?'Впиши форму глагола':selected().length?'Практика слов':'Практика по каталогу'}</small><h2>${p}</h2>${spellMode==='verbs'?'':audioButton(x.id)+'<small>Начало — '+escapeText(key[0])+' · '+key.length+' знаков</small>'}<form onsubmit="event.preventDefault();checkSpell(this)"><input type="text" aria-label="Ответ" required autocomplete="off" spellcheck="false"><button class="primary">Проверить</button></form><div id="spellResult" aria-live="polite"></div></div>`,'words','Словарь')
}
function checkSpell(f){
 let item=spellList[spellPos];if(!item||item.checked)return
 let v=norm(f.querySelector('input').value);if(!v)return
 let ok=item.key.split('/').map(norm).includes(v);item.checked=true;f.querySelector('button').disabled=true
 if(ok)spellScore++
 state.spells[uid()]={ok,id:item.x.id,at:Date.now(),style:item.style||0,key:item.key,typed:v.slice(0,100)}
 touch();$('#spellResult').innerHTML='<div class="box '+(ok?'good':'bad')+'">'+(ok?'Верно! ':'Правильно — ')+escapeText(item.key)+'</div>'+(!ok&&spellMode!=='repair'?jump('Разобрать ошибку','errors','secondary'):'')+btn('Дальше','spellPos++;spellPage()')+' '+(active(rootId(item.x.id))?'':btn('Добавить в колоду','addCard('+item.x.id+');this.disabled=true;this.textContent=&quot;Добавлено&quot;','secondary'))
}
wordSetup()
