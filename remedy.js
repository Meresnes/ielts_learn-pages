const topicsOfError=['Времена','Артикли','Предлоги','Порядок слов','Согласование','Лексика','Орфография','Формы и конструкции','Понимание текста']
function category(q,guess=''){
 if(q.kind==='sort')return 3
 if(q.kind==='type'&&guess&&guess!==q.a[0]&&guess.length>3&&q.a[0].length>3&&distanceOne(guess,q.a[0]))return 6
 if(q.p.startsWith('Выбери перевод'))return 5
 if(q.challenge||q.passage||[30,31,32,33].includes(q.i)&&!q.kind)return 8
 if(q.i===10||['an','a','the'].includes(q.a[0].toLowerCase()))return 1
 if([5,45,46,65].includes(q.i)||['in','at','on','by','from','to','since','for','with','of','during','under','between','after','opposite'].includes(q.a[0].toLowerCase()))return 2
 if([0,2,3,4,7,29,42,89].includes(q.i)||/^(has|have|does|do|is|am|are)$/.test(q.a[0].toLowerCase()))return 4
 if([6,8,9,12,13,14,23,56,58,66,67,68,69,70,89].includes(q.i))return 0
 if([41,59,105].includes(q.i))return 5
 return 7
}
function distanceOne(a,b){
 if(a.length>b.length)return distanceOne(b,a)
 if(b.length-a.length>1)return false
 let p=0;while(p<a.length&&a[p]===b[p])p++
 return a.slice(p+(a.length===b.length?1:0))===b.slice(p+1)
}
const advice=['Отметь момент действия и проверь, закончилось ли оно.','Определи, исчисляем ли предмет и знаком ли он читателю.','Уточни, идёт ли речь о месте, времени или устойчивом сочетании.','Сначала найди подлежащее и сказуемое, затем добавь дополнение и обстоятельства.','Найди главное слово и проверь лицо и число глагола.','Сравни действие, участника и степень уверенности в обоих вариантах.','Сопоставь написание по буквам и произнеси слово по слогам.','Сравни свою форму со схемой и найди вспомогательный глагол.','Найди точное подтверждение и проверь ограничения и отрицания.']
function formatOf(q){return q.kind|| (q.p.startsWith('Выбери перевод')?'meaning':'core')}
function groupKey(q){return q.i+'-'+formatOf(q)}
function sampleKey(q){return q.example!=null?lessons[q.i].examples[q.example].full:q.p}
function shiftDay(date,n){let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function panels(history=state.history){
 let m=new Map()
 for(let ev of history){
  let q=bank[ev.id];if(!q)continue
  let k=ev.focus&&bank[ev.focus-1]?.i===q.i?groupKey(bank[ev.focus-1]):groupKey(q)
  let a=m.get(k)
  if(!ev.ok){
   if(!ev.at&&!state.errors.includes(q.id))continue
   if(!a||a.days.length>=3)a={days:[],seen:[],fail:0,log:[],key:k}
   if(a.days.at(-1)!==ev.date){a.days=[];a.passed=[]}
   a.fail++;a.latest=ev;a.q=q;a.cat=category(q,ev.given);a.next=ev.date
   a.seen.push(sampleKey(q));a.log.push(ev);m.set(k,a)
  }else if(a&&a.days.length<3){
   let sample=sampleKey(q)
   if(ev.date>=a.next&&!a.days.includes(ev.date)&&sample!==sampleKey(a.q)&&!a.passed.includes(sample)){
    a.passed.push(sample);a.days.push(ev.date);a.next=shiftDay(ev.date,1)
   }
   a.seen.push(sample)
  }
 }
 return [...m.values()]
}
function activePanels(){return panels().filter(a=>a.days.length<3)}
function practiceGroup(q){
 let p=activePanels().find(a=>a.key===groupKey(q)),l=lessons[q.i],seen=p?.seen||[sampleKey(q)]
 let all=l.extra.filter(x=>q.kind?x.kind===q.kind:formatOf(q)==='meaning'?formatOf(x)==='meaning':x.kind==='type')
 let used=new Set([...seen.slice(-8),...(p?.passed||[])]),list=shuffle(all.filter(x=>!used.has(sampleKey(x))&&sampleKey(x)!==sampleKey(q)))
 return list.slice(0,3).map(x=>({...x,focus:q.id+1}))
}
function shortFeedback(q,given){
 let l=lessons[q.i],cat=category(q,given)
 return `<div class="explain"><b>${topicsOfError[cat]}</b> · ${advice[cat]}<p>Твой ответ — ${escapeText(given)}</p><details><summary>Посмотреть правило</summary><b>${l.form}</b><p>${l.rule}</p><p>${l.note}</p></details>${btn('Решить 3 похожих','startFix('+(q.focus?q.focus-1:q.id)+')','secondary')}</div>`
}
let suspended=null
function startFix(id){
 if(quiz&&quiz.mode!=='fix')suspended=quiz
 start('fix',id)
}
function resumeQuiz(){quiz=suspended;suspended=null;if(quiz.pos===quiz.qs.length)result();else question()}
function fixNext(){
 if(!suspended)return jump('К ошибкам','errors')
 return btn('Вернуться к тренировке','resumeQuiz()')
}
function panelCard(a){
 let q=a.q,l=lessons[q.i],date=day(new Date()),done=a.days.length===3
 return `<div class="card"><small>${levels[lev(q.i)]} · ${topicsOfError[a.cat]} · ${a.fail} ош.</small><h3>${l.title}</h3><div class="track"><div style="width:${100*a.days.length/3}%"></div></div><p class="muted">${done?'Освоено':a.days.length+' из 3 дней · '+(a.next<=date?'Можно повторить сегодня':'Следующая проверка '+a.next)}</p>
 <p>${q.p}</p><details class="studyBox"><summary>Ответ, правило и история</summary><p>${advice[a.cat]}</p><p>${l.rule}</p><div class="box">${l.form}</div>${a.log.slice().reverse().map(v=>{let b=bank[v.id];return '<p><small>'+escapeText(v.date)+'</small><br>'+b.p+'<br>'+(v.given?'Твой ответ — '+escapeText(v.given)+'<br>':'')+'Верно — <b>'+b.a[0]+'</b><br>'+b.h+'</p>'}).join('')}</details><div class="flex">${done?'':jump('3 похожих задания','quiz/fix/'+(a.latest.focus?a.latest.focus-1:q.id))}${jump('Открыть главу','lesson/'+q.i,'secondary')}</div></div>`
}
function spellMistakes(){
 let m=new Map()
 for(let a of Object.values(state.spells).sort((a,b)=>a.at-b.at)){
  if(!entries[a.id]||!a.key)continue
  let e=m.get(a.key),d=day(new Date(a.at))
  if(!a.ok)m.set(a.key,{...a,days:[],formats:[]})
  else if(e&&e.days.length<3&&!e.days.includes(d)&&!e.formats.includes(a.style||0)){e.days.push(d);e.formats.push(a.style||0)}
 }
 return [...m.values()].filter(e=>e.days.length<3)
}
function spellingFix(id){
 let m=spellMistakes().find(e=>e.id===id);if(!m)return errors()
 let x=entries[id],key=m.key
 spellMode='repair';spellScore=spellPos=0
 let options=[x.ru+' · Напиши по памяти','Восстанови пропуски · '+escapeText(key.replace(/[aeiou]/gi,'_')),'Восстанови по буквам · '+escapeText(shuffle([...key]).join(' '))]
 spellList=options.map((p,style)=>({p,key,x,style})).sort((a,b)=>Number(m.formats.includes(a.style))-Number(m.formats.includes(b.style)))
 spellPage()
}
let errorFilter='all'
function errors(){
 let all=panels(),active=all.filter(a=>a.days.length<3),dueToday=active.filter(a=>a.next<=day(new Date())),sp=spellMistakes()
 let visible=errorFilter==='done'?all.filter(a=>a.days.length===3):errorFilter==='due'?dueToday:active.filter(a=>errorFilter==='all'||a.cat===+errorFilter)
 let spellCards=['6','all','due'].includes(errorFilter)?sp.filter(e=>errorFilter!=='due'||!e.days.includes(day(new Date()))):[]
 page('Работа над ошибками',`<div class="card"><h3>Сегодня · ${dueToday.length+sp.filter(e=>!e.days.includes(day(new Date()))).length} тем и слов</h3><p>Для зачёта реши разные примеры правильно в три разных дня. За день засчитывается один шаг. Новая ошибка в другой день начинает серию заново. В диктанте используй три разных способа восстановления слова.</p>
 <div class="flex">${dueToday.length?jump('Повторить сегодня','quiz/errors'):''}<select aria-label="Фильтр ошибок" onchange="errorFilter=this.value;errors()">${[['all','В работе'],['due','На сегодня'],['done','Освоенные темы'],...topicsOfError.map((t,i)=>[String(i),t])].map(([v,t])=>'<option value="'+v+'" '+(errorFilter===v?'selected':'')+'>'+t+'</option>').join('')}</select></div></div>
 ${spellCards.map(a=>'<div class="card"><small>Орфография · '+a.days.length+' из 3 дней</small><h3>'+escapeText(a.key)+'</h3><p>Твой ответ — '+escapeText(a.typed)+'</p>'+btn('Три упражнения','spellingFix('+a.id+')')+'</div>').join('')}
 ${visible.sort((a,b)=>a.next.localeCompare(b.next)).map(panelCard).join('')||(!spellCards.length?'<div class="card">По этому фильтру заданий пока нет.</div>':'')}`)
}
