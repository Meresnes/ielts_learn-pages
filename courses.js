const sections = [
  ['', 'Мой план', 'home'], ['basics', 'С нуля', 'book'],
  ['practice', 'Практика', 'test'], ['words', 'Словарь', 'book'],
  ['errors', 'Ошибки', 'err'], ['progress', 'Прогресс', 'chart'],
  ['resources', 'Ресурсы', 'book']
]
function accountRoute(hash) {
  return /^#(?:de\/)?account(?:\/progress)?$/.test(hash)
}
function showAccountRoute() {
  const account=window.pathAccount
  const de=location.hash.startsWith('#de/')
  const home=coursePath(de,'')
  if(!account?.active){
    const body=account
      ? '<p>Войдите, чтобы открыть личные данные и прогресс с других устройств.</p>'+btn('Войти','pathAccount.login()')
      : '<p>Облачный вход пока не настроен. Можно продолжить занятия в этом браузере.</p>'
    page('Личный кабинет','<div class="card">'+body+'</div>',home)
    if(account)account.login()
    return
  }
  const progress=location.hash.endsWith('/progress')
  const title=progress?'Облачный прогресс':'Личный кабинет'
  const body=progress
    ? '<h2>Пройденные уроки</h2><p>Английский · '+state.done.length+' из '+lessons.length+'</p>'+
      '<p>Немецкий · '+german.completed()+' из '+german.units.length+'</p>'+
      jump('Английский','progress','secondary')+' '+jump('Немецкий','de/progress','secondary')
    : '<h2>Мой аккаунт</h2><p id="account-email"></p>'+jump('Облачный прогресс',coursePath(de,'account/progress'))
  page(title,'<div class="card">'+body+'</div><div class="card"><p class="syncText">'+statusText+'</p>'+
    btn('Обновить прогресс','pathAccount.refresh()','secondary')+' '+btn('Управление и выход','pathAccount.profile()','secondary')+'</div>',
    progress?coursePath(de,'account'):home,progress?'К профилю':'Мой план')
  if(!progress)$('#account-email').textContent=account.email
}
function sectionFor(hash) {
  if(accountRoute(hash))return 'progress'
  const [root, part, mode] = hash.slice(1).split('/')
  if (root === 'de') {
    if (part === 'review') return 'errors'
    if (part === 'mix' || mode === 'test') return 'practice'
    if (german.units.some(u=>u.id===part && u.level==='Старт')) return 'basics'
    return sections.some(([id])=>id===part) ? part : ''
  }
  if (['review','verbs','phrases','spell'].includes(root)) return 'words'
  if (['quiz','skills','skill','sets'].includes(root)) return 'practice'
  return sections.some(([id])=>id===root) ? root : ''
}
function coursePath(de, section) {
  return de ? (section ? 'de/'+section : 'de') : section
}
function switchCourse(value) {
  const section=accountRoute(location.hash)?location.hash.slice(1).replace(/^de\//,''):sectionFor(location.hash)
  go(coursePath(value==='de',section))
}
function restoreCourse() {
  try {
    if (!location.hash && localStorage.getItem('path.course')==='de')
      history.replaceState(null,'','#de')
  } catch {}
}
function courseHeader() {
  const de = /^#de(?:\/|$)/.test(location.hash)
  const section = sectionFor(location.hash)
  try { localStorage.setItem('path.course',de?'de':'en') } catch {}
  document.title=(de?'Deutsch':'IELTS')+' Path · '+sections.find(([id])=>id===section)[1]
  $('.brand').onclick=()=>go(coursePath(de,''))
  $('.brand span').innerHTML=(de?'Deutsch':'IELTS')+' <b>Path</b>'
  $('nav').innerHTML=sections.map(([id,text,icon])=>
    jump(ic(icon)+text,coursePath(de,id),id===section?'on':'')).join('')
  let status=''
  if (!de) {
    const date=new Date()
    let streak=0
    if(!state.days.includes(day(date))) date.setDate(date.getDate()-1)
    while(state.days.includes(day(date))) {streak++;date.setDate(date.getDate()-1)}
    status=jump(ic('fire')+streak,'progress','streak')
  }
  $('#profile').innerHTML=status+`<label class="course-picker">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
    <select aria-label="Язык обучения" onchange="switchCourse(this.value)">
      <option value="en" ${de?'':'selected'}>Английский</option>
      <option value="de" ${de?'selected':''}>Немецкий</option>
    </select></label>`
  window.pathAccount?.mount()
  $('footer').innerHTML=de&&!window.pathAccount?.active?'<p>Прогресс немецкого хранится в этом браузере</p>':
    btn(statusText,'sync()','syncText')
}

const abcEnglish = 'эй би си ди и эф джи эйч ай джей кей эл эм эн оу пи кью ар эс ти ю ви дабл-ю экс уай зэд'.split(' ')
function englishBasics(){
  const letters=abcEnglish.map((name,i)=>{
    const letter=String.fromCharCode(65+i)
    return btn('<strong>'+letter+' '+letter.toLowerCase()+'</strong><small>'+name+'</small>','hearLetter('+i+')','de-sound')
  }).join('')
  const first=ordered.filter(l=>levels[lev(l.i)]==='A1').slice(0,6)
  page('С нуля',`<section class="card de"><h2>Английский алфавит</h2>
    <p>Нажми на букву, чтобы услышать её название. Русская запись приблизительна. Звук в слове может отличаться от названия буквы.</p>
    <div class="de-letters">${letters}</div></section>
    <section class="card"><h2>Первые шаги · A1</h2>
    ${first.map(l=>link(l.title,done(l.i)?'Пройдено':l.sub,'lesson/'+l.i)).join('')}</section>`)
}
function hearLetter(index) {
  if(!window.speechSynthesis) return alert('Озвучивание недоступно в браузере')
  speechSynthesis.cancel()
  const utterance=new SpeechSynthesisUtterance(String.fromCharCode(65+index))
  utterance.lang='en-GB'
  speechSynthesis.speak(utterance)
}
