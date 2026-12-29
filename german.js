const german = (() => {
  // Each row contains a prompt, translation, correct answer, two distractors and a hint.
  const units = []
  function unit(level, id, title, rule, example, rows) {
    const questions = rows.trim().split('\n').map((line, i) => {
      const [prompt, translation, answer, b, c, hint] = line.split('|')
      return { key: id + '-' + i, prompt, translation, answer, choices: [answer,b,c], hint }
    })
    units.push({level, id, title, rule, example, questions})
  }

  unit('A1', 'sein', 'Знакомство · sein и haben',
    'В немецком «я студент» требует глагола sein (быть). Для «у меня есть» нужен haben (иметь). Выбирай форму по подлежащему.',
    'ich bin / habe · du bist / hast · er, sie, es ist / hat\nwir sind / haben · ihr seid / habt · sie, Sie sind / haben\nIch bin Student und habe Zeit. — Я студент, и у меня есть время.', `
Ich ___ Anna.|Я Анна.|bin|ist|bist|Представляясь, говорим ich bin.
Du ___ eine Katze.|У тебя есть кошка.|hast|hat|habt|С du форма haben оканчивается на -st.
Wir ___ müde.|Мы устали.|sind|seid|haben|Состояние выражаем через sein. С wir нужна форма sind.
Ihr ___ Zeit.|У вас есть время.|habt|hast|sind|При обращении к нескольким друзьям используем ihr habt.`)

  unit('A1', 'present', 'Настоящее время · Präsens',
    'Убери -en от lernen и добавь к основе lern- окончание лица. После основы на -t или -d перед -st и -t часто появляется e для удобства произношения.',
    'ich lerne · du lernst · er lernt · wir lernen · ihr lernt · sie lernen\nDu arbeitest heute. — Ты сегодня работаешь.', `
Ich ___ Deutsch.|Я учу немецкий.|lerne|lernst|lernen|Для ich добавь -e.
Du ___ in Berlin.|Ты живёшь в Берлине.|wohnst|wohnt|wohne|После du нужно окончание -st.
Paul ___ heute.|Пауль сегодня работает.|arbeitet|arbeitest|arbeiten|Paul заменяется на er. После arbeit- добавь -et.
Wir ___ Musik.|Мы слушаем музыку.|hören|hört|höre|С wir форма совпадает с инфинитивом.`)

  unit('A1', 'order', 'Порядок слов и вопросы',
    'В утверждении спрягаемый глагол занимает второе место. Первую позицию может занимать целая группа слов. В вопросе без вопросительного слова глагол идёт первым, с вопросительным словом — сразу после него.',
    'Am Montag lerne ich. — В понедельник я учусь.\nLernst du? — Ты учишься? · Wo lernst du? — Где ты учишься?', `
Heute ___ Deutsch.|Сегодня я учу немецкий.|lerne ich|ich lerne|lernen ich|Heute уже занимает первую позицию. Поставь lerne перед ich.
___ du Kaffee?|Ты пьёшь кофе?|Trinkst|Trinkt|Trinken|Вопрос да или нет начинается с формы глагола для du.
Wo ___?|Где ты живёшь?|wohnst du|du wohnst|wohnt du|После Wo сразу идёт спрягаемый глагол wohnst.
Am Freitag ___ ins Kino.|В пятницу мы идём в кино.|gehen wir|wir gehen|geht wir|Am Freitag занимает одну позицию, затем идут gehen и wir.`)

  unit('A1', 'articles', 'Род и артикли · Nominativ',
    'Учи существительное вместе с артиклем и пиши с большой буквы. В роли подлежащего используй Nominativ. Для известного предмета выбирай определённый артикль, для нового — неопределённый.',
    'der / ein Tisch — стол · die / eine Lampe — лампа · das / ein Buch — книга\nDie Bücher sind neu. — Книги новые. Во множественном числе формы ein нет.', `
___ Tisch ist groß.|Этот стол большой.|Der|Die|Das|Tisch мужского рода, подлежащее требует der.
Hier steht ___ Lampe.|Здесь стоит какая-то лампа.|eine|ein|einen|Lampe женского рода, при первом упоминании нужна eine.
___ Buch ist neu.|Эта книга новая.|Das|Der|Die|Buch среднего рода, хотя «книга» в русском женского рода.
___ Kinder spielen.|Эти дети играют.|Die|Das|Der|Kinder — множественное число от Kind. В Nominativ нужен артикль die.`)

  unit('A1', 'akk', 'Прямое дополнение · Akkusativ',
    'После sehen, kaufen и brauchen предмет действия стоит в Akkusativ. Сравни, кто действует и кого или что затрагивает действие. В этой таблице меняется только мужской род.',
    'der → den · ein → einen · die → die · das → das · мн. ч. die → die\nDer Mann sieht einen Hund. — Мужчина видит собаку.', `
Ich sehe ___ Mann.|Я вижу этого мужчину.|den|der|dem|Mann — мужской род. Для объекта sehen меняем der на den.
Wir kaufen ___ Apfel.|Мы покупаем одно яблоко.|einen|ein|eine|Der Apfel в Akkusativ получает einen.
Er liest ___ Buch.|Он читает эту книгу.|das|den|dem|Для среднего рода das сохраняется.
Ich brauche ___ Tasche.|Мне нужна сумка.|eine|einen|ein|Die Tasche женского рода. В Akkusativ остаётся eine.`)

  unit('A1', 'negative', 'Отрицание · nicht и kein',
    'Kein заменяет ein или появляется перед существительным без артикля. Он склоняется как ein. Nicht отрицает действие, признак или отдельную часть предложения. Перед прилагательным ставь nicht прямо перед ним.',
    'Ich habe kein Auto. — У меня нет машины.\nDas Auto ist nicht neu. — Машина не новая.', `
Ich habe ___ Hund.|У меня нет собаки.|keinen|kein|nicht|Haben требует Akkusativ. Для der Hund нужна форма keinen.
Das ist ___ Frage.|Это не вопрос.|keine|kein|keinen|После sein здесь Nominativ. Die Frage даёт keine Frage.
Wir sind ___ müde.|Мы не устали.|nicht|kein|keine|Отрицаем признак müde с помощью nicht.
Ich schwimme ___.|Я не плаваю.|nicht|kein|keinen|Отрицаем действие без дополнения. Поставь nicht в конец.`)

  unit('A2', 'dativ', 'Кому? · Dativ',
    'Получатель при geben стоит в Dativ, а передаваемый предмет — в Akkusativ. Глаголы helfen и danken тоже требуют Dativ. Во множественном числе добавляй -n к существительному, если оно ещё не заканчивается на -n или -s.',
    'der → dem · die → der · das → dem · мн. ч. die → den\nIch gebe dem Kind den Ball. — Я даю ребёнку мяч.', `
Ich helfe ___ Frau.|Я помогаю этой женщине.|der|die|dem|Helfen требует Dativ. Для die Frau получаем der Frau.
Er gibt ___ Bruder ein Buch.|Он даёт брату книгу.|dem|den|der|Брат получает книгу. Der Bruder переходит в dem Bruder.
Wir danken ___ Kindern.|Мы благодарим детей.|den|die|dem|Danken требует Dativ, во множественном числе den Kindern.
Sie gibt dem Kind ___ Apfel.|Она даёт ребёнку это яблоко.|den|dem|der|Получатель уже указан. Передаваемый der Apfel стоит в Akkusativ.`)

  unit('A2', 'place', 'Место и направление · wo и wohin',
    'С предлогами in, an, auf, unter, über, vor, hinter, neben, zwischen выбирай Dativ для места и Akkusativ для направления к новой позиции. Движение внутри одного места отвечает на wo. Это правило не распространяется на все предлоги.',
    'im = in dem · ins = in das\nIch laufe im Park. — Я бегаю в парке.\nIch laufe in den Park. — Я бегу в парк.', `
Das Buch liegt auf ___ Tisch.|Книга лежит на столе.|dem|den|der|Где лежит? Место, Dativ от der Tisch.
Ich lege das Buch auf ___ Tisch.|Я кладу книгу на стол.|den|dem|der|Куда кладу? Направление, Akkusativ от der Tisch.
Die Kinder spielen ___ Garten.|Дети играют в саду.|im|ins|in den|Игра проходит внутри сада. In dem Garten сокращается до im Garten.
Wir gehen ___ Kino.|Мы идём в кино.|ins|im|in der|Куда? In das Kino сокращается до ins Kino.`)

  unit('A2', 'modal', 'Модальные глаголы',
    'Können передаёт умение или возможность, müssen — необходимость, dürfen — разрешение, wollen — желание. Спрягай модальный глагол, а смысловой ставь в конец в инфинитиве без zu.',
    'Ich kann schwimmen. — Я умею плавать.\nDu musst heute arbeiten. — Сегодня тебе нужно работать.', `
Ich ___ gut kochen.|Я умею хорошо готовить.|kann|muss|darf|Для умения используй können, форма ich kann.
Du ___ früh aufstehen.|Тебе необходимо рано встать.|musst|muss|müssen|Форма müssen для du — musst.
___ ich hier sitzen?|Можно мне здесь сидеть?|Darf|Will|Muss|Разрешение спрашиваем с помощью dürfen.
Wir wollen Deutsch ___.|Мы хотим учить немецкий.|lernen|lernt|zu lernen|После wollen в конце нужен инфинитив без zu.`)

  unit('A2', 'prefix', 'Отделяемые приставки',
    'В главном предложении отделяемая приставка уходит в конец, если сам глагол спрягается. В инфинитиве после модального глагола сохраняй слово целиком. Запоминай приставку вместе со значением глагола.',
    'aufstehen — вставать · anrufen — звонить · einkaufen — делать покупки\nIch rufe dich an. — Я тебе звоню.\nIch muss dich anrufen. — Мне нужно тебе позвонить.', `
Ich stehe um sieben ___.|Я встаю в семь.|auf|an|ein|У aufstehen приставка auf уходит в конец.
Rufst du mich morgen ___?|Ты позвонишь мне завтра?|an|aus|ein|Даже в вопросе приставка an у anrufen остаётся в конце.
Wir ___ heute ein.|Сегодня мы делаем покупки.|kaufen|einkaufen|kauft|Приставка ein уже стоит в конце. С wir нужна форма kaufen.
Er kann morgen ___.|Он может завтра позвонить.|anrufen|ruft an|anruft|После kann стоит целый инфинитив anrufen.`)

  unit('A2', 'perfekt', 'Прошедшее время · Perfekt',
    'В разговоре о прошлом используй haben или sein в настоящем времени и Partizip II в конце. Большинство глаголов берут haben, многие глаголы перемещения и смены состояния — sein. У слабых глаголов часто встречается ge- + основа + -t. Сильные формы учи отдельно.',
    'lernen → gelernt · gehen → gegangen · fahren → gefahren\nIch habe gelernt. — Я учился.\nWir sind nach Hause gegangen. — Мы пошли домой.', `
Ich ___ Deutsch gelernt.|Я учил немецкий.|habe|bin|hat|Lernen образует Perfekt с haben, для ich нужна форма habe.
Wir ___ nach Berlin gefahren.|Мы поехали в Берлин.|sind|haben|seid|Здесь fahren означает перемещение в другой город, с wir берём sind.
Sie hat Kaffee ___.|Она выпила кофе.|getrunken|getrinkt|trinken|Trinken — сильный глагол. Запомни форму getrunken.
Er ist früh ___.|Он рано встал.|aufgestanden|geaufstanden|aufstehen|У aufstehen вставляем ge между приставкой и основой: auf-ge-standen.`)

  unit('A2', 'clauses', 'Придаточные · weil и dass',
    'Weil вводит причину, dass — содержание мысли или сообщения. Отделяй придаточное запятой и ставь спрягаемый глагол в его конец. Если придаточное стоит первым, сразу после запятой идёт глагол главной части.',
    'Ich bleibe hier, weil es regnet. — Я остаюсь здесь, потому что идёт дождь.\nIch weiß, dass du kommst. — Я знаю, что ты придёшь.', `
Ich schlafe, weil ___.|Я сплю, потому что устал.|ich müde bin|ich bin müde|bin ich müde|После weil форма bin завершает придаточное.
Sie sagt, ___ sie morgen kommt.|Она говорит, что завтра придёт.|dass|weil|denn|Передаём содержание сообщения, поэтому нужен dass.
Weil es regnet, ___ zu Hause.|Из-за дождя мы остаёмся дома.|bleiben wir|wir bleiben|wir bleibt|Всю первую позицию занимает придаточное. За ним следует bleiben.
Ich weiß, dass er heute ___.|Я знаю, что он сегодня должен работать.|arbeiten muss|muss arbeiten|arbeitet müssen|В придаточном с модальным глаголом ставь инфинитив перед спрягаемым muss.`)

  unit('Старт','abc','Алфавит и первые звуки',
    'В немецком 26 основных букв. Ещё встречаются ä, ö, ü и ß. На карточке указаны буква, её название или подсказка к звуку и пример. Русские подсказки приблизительны. Нажми на карточку, чтобы услышать букву и слово.',
    'W читается как «в», J обычно как «й», Z как «ц». Буква V в Vater звучит как «ф», а в Vase как «в».\nÄ часто звучит как открытое «э». Для ü произнеси «и», округлив губы как для «у». Для ö округли губы, произнося «э».', `
___asser|Вода. В начале звук «в».|W|B|F|Wasser начинается с W. Её название — «вэ».
___eit|Время. Первый звук «ц».|Z|S|T|Z в Zeit передаёт звук «ц».
___a|Да. В начале звук «й».|J|G|I|Немецкое ja начинается с J.
Stra___e|Улица. Вставь одну букву со звуком «с».|ß|B|z|В Германии слово Straße пишется с ß после долгого гласного.`)
  unit('Старт','sounds','Читаем сочетания букв',
    'Сначала найди знакомую группу букв. Ei звучит примерно как «ай», ie — долгое «и», eu и äu — «ой», sch — «ш». В начале немецкого корня sp и st обычно звучат как «шп» и «шт».',
    'mein — мой · Liebe — любовь · heute — сегодня · Häuser — дома\nSchule — школа · Sport — спорт · Stadt — город\nВ ich звук ch мягче, чем в Bach. Послушай оба слова.', `
m___n|Мой. Слышится «ай».|ei|ie|eu|В mein буква e идёт перед i.
L___be|Любовь. Долгое «и».|ie|ei|au|Сочетание ie в Liebe даёт долгий звук «и».
h___te|Сегодня. Слышится «ой».|eu|ie|ei|В heute пишется eu.
___ule|Школа. Начинается со звука «ш».|Sch|Ch|St|Буквы Sch передают один звук «ш».`)
  unit('Старт','hello','Первые слова и знакомство',
    'С друзьями говори du (ты), при вежливом обращении — Sie (Вы). Начни с приветствия, назови имя и задай встречный вопрос. Для первой беседы достаточно запомнить фразы целиком.',
    'Hallo! Ich heiße Anna. — Привет! Меня зовут Анна.\nWie heißt du? — Как тебя зовут?\nWie heißen Sie? — Как Вас зовут?\nDanke! — Спасибо! · Bitte! — Пожалуйста! · Tschüss! — Пока!', `
___ Morgen!|Доброе утро!|Guten|Danke|Bitte|Утром здороваются фразой Guten Morgen!
Ich ___ Max.|Меня зовут Макс.|heiße|heißt|heißen|Чтобы назвать своё имя, начни с Ich heiße.
Wie heißen ___?|Как Вас зовут? Вежливая форма.|Sie|du|ich|Вежливое Sie пишется с большой буквы.
___!|Спасибо!|Danke|Tschüss|Hallo|За помощь благодарят словом Danke.`)
  unit('Старт','numbers','Числа от 0 до 20',
    'Сначала выучи числа до двенадцати. От 13 до 19 добавляй к единицам zehn. У 16 и 17 основа короче. Номер телефона удобно читать по одной цифре.',
    '0 null · 1 eins · 2 zwei · 3 drei · 4 vier · 5 fünf\n6 sechs · 7 sieben · 8 acht · 9 neun · 10 zehn\n11 elf · 12 zwölf · 13 dreizehn · 14 vierzehn · 15 fünfzehn\n16 sechzehn · 17 siebzehn · 18 achtzehn · 19 neunzehn · 20 zwanzig', `
___|Как прочитать 2?|zwei|drei|zehn|Zwei — два, drei — три.
___|Как прочитать 12?|zwölf|elf|zwanzig|После elf (11) идёт zwölf (12).
___|Как прочитать 16?|sechzehn|sechszehn|siebzehn|В sechzehn нет последней s от sechs.
___|Как прочитать 20?|zwanzig|zwölf|zwei|Двадцать — zwanzig, а два — zwei.`)
  units.unshift(...units.splice(-4))
  const alphabet = `A а Apfel яблоко
B бэ Brot хлеб
C цэ Café кафе
D дэ Danke спасибо
E э Elefant слон
F эф Fisch рыба
G гэ Garten сад
H ха Haus дом
I и Insel остров
J йот Jahr год
K ка Kind ребёнок
L эль Lampe лампа
M эм Milch молоко
N эн Nacht ночь
O о Obst фрукты
P пэ Post почта
Q ку Quelle источник
R эр Regen дождь
S эс Sonne солнце
T тэ Tag день
U у Uhr часы
V фау Vater отец
W вэ Wasser вода
X икс Taxi такси
Y ипсилон Yoga йога
Z цет Zeit время
Ä а-с-умлаутом Äpfel яблоки
Ö о-с-умлаутом Öl масло
Ü у-с-умлаутом Tür дверь
ß эсцет Straße улица`.split('\n').map(line=>line.split(' '))
  const key = 'ieltsLearn.german.v1'
  let scores = {}, warning = '', queue = [], index = 0, right = 0, locked = false
  try {
    const data = JSON.parse(localStorage[key] || '{}')
    if (data && typeof data === 'object' && !Array.isArray(data)) scores = data
  } catch { warning = 'Не удалось прочитать прогресс.' }
  const done = u => u.questions.every(q=>scores[q.key]===true)
  const errors = () => units.flatMap(u=>u.questions).filter(q=>scores[q.key]===false)
  const route = u => 'de/' + u.id
  function overview() {
    const next = units.find(u=>!done(u))
    const count = units.filter(done).length
    const blocks = ['Старт','A1','A2'].map(level=>{
      const list = units.filter(u=>u.level===level)
      return `<section class="card de-list"><div class="row"><h2>${level==='Старт'?'С нуля':level+' · Грамматика'}</h2><b>${list.filter(done).length} / ${list.length}</b></div>
        ${list.map((u,i)=>jump(`<span class="de-num">${done(u)?'✓':i+1}</span><span>${u.title}<small>${u.questions.filter(q=>scores[q.key]===true).length} из 4 верно</small></span>${ic('right')}`,route(u),'link')).join('')}</section>`
    }).join('')
    main.innerHTML = `<section class="page de"><div class="row"><h1>Немецкий</h1>${jump('К IELTS','','muted')}</div>
      <section class="card de-intro"><b>🇩🇪 &nbsp; Deutsch · С нуля до A2</b><h2>${next?next.title:'Все уроки пройдены!'}</h2>
      <progress value="${count}" max="${units.length}" aria-label="Пройденные уроки"></progress>
      <p>${count} из ${units.length} уроков · 4 задания в каждом</p>
      <div class="flex">${next?jump(count?'Продолжить':'Начать урок',route(next)):''}
      ${errors().length?jump('Повторить ошибки · '+errors().length,'de/review','secondary'):''}</div></section>
      ${blocks}<small>${warning || 'Прогресс немецкого хранится в этом браузере отдельно от IELTS.'}</small></section>`
  }

  let clips = []
  function sound(text, label=text) {
    const i = clips.push(text)-1
    return `<button class="de-sound" onclick="german.say(${i})" aria-label="Послушать: ${text}">${label}</button>`
  }
  function say(i) {
    const synth = window.speechSynthesis
    const status = $('#de-audio')
    const unavailable = () => {status.textContent='Озвучка недоступна. Проверь немецкий голос в настройках устройства.'}
    if (!synth || !window.SpeechSynthesisUtterance) return unavailable()
    synth.cancel()
    const speech = new SpeechSynthesisUtterance(clips[i])
    speech.lang='de-DE'
    speech.rate=0.82
    const voices=synth.getVoices()
    const voice=voices.find(v=>v.lang.startsWith('de'))
    if (voices.length && !voice) return unavailable()
    if (voice) speech.voice=voice
    status.textContent=''
    speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)) unavailable()}
    synth.speak(speech)
  }
  function lesson(u) {
    clips=[]
    let listen = u.example.split('\n').flatMap(line=>line.split(' · ')).map(part=>part.split(' — ')[0]).filter(t=>!/[→/]/.test(t) && !/[а-я]/i.test(t))
    if (u.id==='sounds') listen.push('ich','Bach')
    if (u.id==='hello') listen.unshift('Guten Morgen!')
    if (u.id==='numbers') listen=listen.map(t=>t.replace(/^\d+ /,''))
    const audio = u.id==='abc' ? '<div class="de-letters">'+alphabet.map(([letter,name,word,ru])=>
      sound(word,`<strong>${letter==='ß'?'ẞ ß':letter+' '+letter.toLowerCase()}</strong><small>${name.replaceAll('-',' ')}</small><b lang="de">${word}</b><small>${ru}</small>`)).join('')+'</div>' :
      '<div class="flex">'+listen.map(t=>sound(t)).join('')+'</div>'
    page(u.title,`<article class="card de"><b>${u.level} · Урок ${units.indexOf(u)+1} из ${units.length}</b>
      <p>${u.rule}</p><div class="de-note">${u.example.replaceAll('\n','<br>')}</div>
      <h3>Послушай и повтори</h3><div id="de-audio" role="status"></div>${audio}</article>
      ${jump('К практике · 4 задания',route(u)+'/test')}`,'de','← Немецкий')
  }
  function ask() {
    locked=false
    const q=queue[index]
    const options=[...q.choices]
    for(let i=options.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[options[i],options[j]]=[options[j],options[i]]
    }
    const u=units.find(u=>u.questions.includes(q))
    page(u.title,`<div class="card de"><b>Задание ${index+1} из ${queue.length}</b>
      <h2 lang="de">${q.prompt}</h2><p>${q.translation}</p>
      <div class="flex" lang="de">${options.map(t=>btn(t,'german.answer('+q.choices.indexOf(t)+')','secondary de-option')).join('')}</div>
      <div role="status" id="de-result"></div></div>`,'de','← Немецкий')
  }
  function answer(choice) {
    if(locked) return
    locked=true
    const q=queue[index], ok=choice===0
    if(ok) right++
    scores[q.key]=ok
    try {localStorage[key]=JSON.stringify(scores)} catch {warning='Браузер не сохранил результат.'}
    document.querySelectorAll('.de-option').forEach(button=>{
      button.disabled=true
      if(button.textContent===q.answer) button.classList.add('de-good')
      else if(button.textContent===q.choices[choice]) button.classList.add('de-bad')
    })
    $('#de-result').innerHTML=`<div class="de-note"><b>${ok?'Верно!':'Правильный ответ: '+q.answer}</b>
      <p lang="de">${q.prompt.replace('___',q.answer)}</p>${q.hint} ${warning}</div>${btn(index+1===queue.length?'Результат':'Дальше','german.next()')}`
  }
  function next() {
    if(!locked) return
    if(++index<queue.length) return ask()
    const u=units.find(u=>u.questions===queue)
    const following=units[units.indexOf(u)+1]
    page('Верно '+right+' из '+queue.length,`<div class="card de"><h2>${right===queue.length?'Отлично!':'Закрепи сложные места'}</h2>
      <p>${units.filter(done).length} из ${units.length} уроков пройдено. ${warning}</p>
      <div class="flex">${errors().length?jump('Повторить ошибки · '+errors().length,'de/review'):''}
      ${u&&following&&done(u)?jump('Следующий урок',route(following)):''}
      ${u?jump('К правилу',route(u),'secondary'):''}${jump('Все уроки','de','secondary')}</div></div>`,'de','← Немецкий')
  }
  function show(id,mode) {
    const u=units.find(item=>item.id===id)
    if(u && mode!=='test') return lesson(u)
    queue=u?u.questions:id==='review'?errors():[]
    index=right=0
    if(queue.length) ask()
    else overview()
  }
  return {show, say, answer, next, units, alphabet}
})()
