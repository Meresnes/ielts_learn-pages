const [terms,oldFrames]=baseText.trim().split('#0\n')
const slots=Object.fromEntries(terms.trim().split('\n').map(l=>{let [k,p]=l.split('|');return [k,p.split(';').map(x=>x.split(':'))]}))
const starts=s=>s[0].toUpperCase()+s.slice(1)
const frames=oldFrames.trim().split('\n').map(x=>x.split('|'))
for(let line of newText.trim().split('\n')){
 if(line.startsWith('#')){let [level,name]=line.slice(2).split('|');levels.push(level);blocks.push(name);continue}
 let [title,form,rule,note,deep,slot,matrix]=line.split('|')
 lessons.push({i:lessons.length,title,sub:form,form,rule,note,deep,questions:[]})
 frames.push([slot,matrix,deep])
}
for(let l of lessons){
 const [slot,matrix,tip]=frames[l.i],ex=[]
 matrix.split(';').forEach(pair=>{
 let [english,russian]=pair.split(':')
 for(let [en,ru] of slots[slot]){
 const fill=(s,w)=>s.replace('%',s.startsWith('%')||s.startsWith('*%')?w:/^(Anna|Анна|English|Monday|Tuesday|Thursday|Friday|Saturday)$/.test(w)?w:w[0].toLowerCase()+w.slice(1))
 let full=starts(fill(english,en).replace('*','')),tr=starts(fill(russian,ru)).replace('в вторник','во вторник')
 if(!/[?!.]$/.test(full))full+='.'
 if(!/[?!.]$/.test(tr))tr+='.'
 let marker=fill(english,en).match(/\*([a-zé’]+)/i)[1]
 let gap=fill(english,en).replace('*'+marker,'___')
 ex.push({full,tr,gap,marker})
 }
 })
 l.examples=ex;l.tip=tip
 if(!l.ex){l.ex=ex[0].full+' — '+ex[0].tr;l.prompt=ex[6].gap+' · '+ex[6].tr;l.key=ex[6].marker}
 l.extra=[]
 for(let kind of ['meaning','type','sort'])for(let [n,e] of ex.entries()){
 let q={i:l.i,id:bank.length,example:n,h:e.full+' — '+e.tr+' '+(l.title.includes('Present Simple')&&/^(studies|works|plays|likes|reads)$/i.test(e.marker)?'В Present Simple для he, she, it добавляем -s. После согласной меняем -y на -ies (study → studies).':tip)}
 if(kind==='meaning'){q.p='Выбери перевод. '+e.full;q.a=[e.tr,ex[(n+6)%15].tr,ex[(n+12)%15].tr]}
 if(kind==='sort'){q.kind=kind;q.p=e.tr;q.a=[e.full]}
 if(kind==='type'){q.kind=kind;q.p=e.gap+' · '+e.tr+' ('+e.marker[0].toLowerCase()+'…, '+e.marker.length+' букв)';q.a=[e.marker.toLowerCase()]}
 l.extra.push(q);bank.push(q)
 }
 if(!l.questions.length)l.questions=[0,17,34,6,38,25,11,44].map(i=>l.extra[i])
}
const pathOrder=[0,7,8,1,9,10,2,11,12,3,13,14,4,15,5,6,16,17]
const ordered=pathOrder.flatMap(b=>lessons.slice(b*6,b*6+6))
const examWork=[
'А. The city tested a new bus route. B. Passenger numbers doubled in May. C. The council plans to extend the trial.|Где указан измеримый результат?|B|A|C|Doubled описывает фактическое изменение числа пассажиров.',
'The author writes, “Critics oppose free museum entry, but I think it should be available to everyone.”|The author supports free access for all.|Yes|No|Not Given|But отделяет мнение автора от позиции критиков.',
'The researchers stored the samples in a secure cabinet before testing them.|ONE WORD ONLY. Before testing, the samples were kept in a locked ___.|cabinet|secure cabinet|laboratory|Secure передаёт идею locked. Лимит допускает только существительное.',
'Students can use the library all day, but the computer room closes at six. The café closes at five.|What closes at 18:00?|The computer room|The library|The café|Шесть вечера относится к компьютерной аудитории.',
'We planned to meet at the station at eight. Actually, meet at the bank instead. Eight is still fine.|Где и когда встреча?|Bank, 8:00|Station, 8:00|Bank, 9:00|Исправлено только место.',
'Go past the library, then turn right. The bank is opposite the café, next to the park.|Что рядом с банком?|The park|The library|The café|Next to означает соседство, opposite — напротив.',
'1990: a factory in the north and a lake in the south. Today: housing in the north and the same lake in the south.|Выбери точный обзор.|Housing replaced the factory, while the lake remained.|The lake was removed.|The factory moved south.|Сопоставь оба направления. Не приписывай фабрике переезд.',
'Water is collected, filtered, heated and finally packed in bottles.|Что непосредственно предшествует нагреванию?|Filtering|Collection|Bottling|Фильтрация стоит сразу перед нагревом.',
'In 2015 the figure was 40%. In 2020 it reached 50%.|Каким был относительный прирост?|25%|10%|50%|Разница 10 пунктов. Делим на 40 и умножаем на 100.',
'Some people favour buses, while others prefer trains. Discuss both views and give your opinion.|Какой план полностью отвечает заданию?|Explain both choices and justify a preference.|List railway costs only.|Describe a personal journey.|Нужна аргументация обеих сторон и собственная оценка.',
'Why are urban rents rising, and what can governments do about this?|Какая пара отвечает обоим вопросам?|Housing shortage and new construction|Stress and longer journeys|High rents and expensive flats|Дефицит объясняет рост, строительство устраняет причину.',
'You received a broken camera. Explain the problem and ask the seller for a replacement.|Какая фраза выражает нужное действие?|Could you send a new camera?|Please refund the fee.|I was disappointed.|Требуется замена, а не возврат денег.'
]
examWork.forEach((v,j)=>{let [text,p,a,b,c,h]=v.split('|'),l=lessons[96+j];let q={p:text+' '+p,a:[a,b,c],h,i:l.i,id:bank.length,passage:text,ask:p,audio:j===4||j===5};bank.push(q);l.questions[0]=q;l.challenge=q})
const paradigms=[
['am / is / are','I am ready.','I am not ready.','Am I ready?','состояние сейчас'],
['do / does','She works here.','She does not work here.','Does she work here?','usually, often, every day'],
['have / has + V3','They have arrived.','They have not arrived.','Have they arrived?','already, yet, so far'],
['be + V3','It was built.','It was not built.','Was it built?','by, in 2020'],
['модальность','It may help.','It may not help.','Could it help?','may, possibly, likely'],
['проверка факта','The text confirms it.','The text does not confirm it.','Does the text confirm it?','only, all, some'],
['аргумент','It reduces costs.','It does not reduce costs.','Does it reduce costs?','because, therefore, however'],
['место','There is a bank.','There is no bank.','Is there a bank?','near, opposite, behind'],
['can','I can swim.','I cannot swim.','Can I swim?','can, could'],
['раньше','I used to work.','I did not use to work.','Did I use to work?','once, before, when I was young'],
['количество','We have some time.','We do not have any time.','Do we have any time?','some, any, enough'],
['завершённость в прошлом','He had left.','He had not left.','Had he left?','by then, before'],
['обязанность','She has to work.','She does not have to work.','Does she have to work?','have to, must'],
['условный результат','I would stay.','I would not stay.','Would you stay?','if, unless, provided'],
['пассив','It is being built.','It is not being built.','Is it being built?','currently, at present'],
['выделение','It is cost that matters.','It is not cost that matters.','Is it cost that matters?','it is, what matters'],
['позиция','The writer agrees.','The writer disagrees.','Does the writer agree?','argues, claims, suggests'],
['данные','Prices rose.','Prices did not rise.','Did prices rise?','overall, by, from, to']
]
function chapterTools(l){
 let [name,...rows]=paradigms[lev(l.i)]
 return `<details class="studyBox"><summary>Памятка блока · ${name}</summary>${rows.map((r,j)=>'<div class="ruleLine"><small>'+['Утверждение','Отрицание','Вопрос','Маркеры и ориентиры'][j]+'</small><b>'+r+'</b></div>').join('')}</details>
 <h3>Практика IELTS</h3><p>${l.tip}</p>
 ${l.challenge?'<div class="box">'+l.challenge.p+'<details><summary>Проверить себя</summary>'+l.challenge.a[0]+' — '+l.challenge.h+'</details></div>':''}
 <details class="studyBox"><summary>15 примеров с переводом</summary>${l.examples.map((e,j)=>'<p class="example"><b>'+e.full+'</b><br>'+e.tr+'</p>').join('')}</details>
 <h3>Тренировка по теме</h3><p class="muted">Три раунда по 12 заданий и смешанное повторение из девяти. Каждый пример можно разобрать в трёх форматах.</p><div class="sets">${['Понимание','Заполни пропуск','Собери фразу','Закрепление'].map((t,j)=>jump(t+'<small>'+[12,12,12,9][j]+' заданий</small>','quiz/drill/'+(4*l.i+j),'')).join('')}</div>`
}
function drillQuestions(n){
 let a=lessons[Math.floor(n/4)].extra,k=n%4
 return k===3?a.filter((q,j)=>j%15>=12):a.slice(k*15,k*15+12)
}
function findLesson(v){let el=document.getElementById('found');el.innerHTML=v.trim()?ordered.filter(l=>(l.title+' '+l.sub+' '+l.rule).toLowerCase().includes(v.toLowerCase().trim())).map(l=>jump(levels[lev(l.i)]+' · '+l.title,'lesson/'+l.i,'link')).join('')||'<p class="box">Совпадений нет</p>':''}
