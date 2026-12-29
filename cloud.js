const localOnly = true
let busy=false,pending=false,syncTimer,statusText='Подключение…',version='',fingerprint='',remoteKnown=false
function prepare(s){
 s.custom??={};s.contexts??={};s.spells??={};s.voice??='en-GB';if(!Number.isInteger(s.delay)||s.delay<200||s.delay>2000)s.delay=700
 s.cards??={};s.stamps??={};s.reviews??={};s.cap??=10;s.flipped??=false
 s.history.forEach((x,i)=>{x.uid??='old-'+x.date+'-'+i+'-'+x.id+'-'+Number(x.ok)})
 return s
}
function merge(a,b){
 if(!b)return a
 prepare(a);prepare(b)
 if((a.reset||0)!==(b.reset||0))return (a.reset||0)>(b.reset||0)?a:b
 let out={...a,custom:{...b.custom,...a.custom},contexts:{...b.contexts,...a.contexts},spells:{...b.spells,...a.spells},best:{...b.best},notes:{...b.notes,...a.notes},cards:{...b.cards},stamps:{...b.stamps},reviews:{...b.reviews,...a.reviews}}
 for(let k of ['days','done'])out[k]=[...new Set([...a[k],...b[k]])].sort()
 for(let k in a.best)out.best[k]=Math.max(a.best[k],out.best[k]||0)
 for(let k in a.cards)if(!out.cards[k]||a.cards[k].at>=out.cards[k].at)out.cards[k]=a.cards[k]
 for(let k of ['delay','voice','goal','daily','cap','flipped','start',...Object.keys(out.notes).map(x=>'note:'+x)]){
  let x=a.stamps[k]||0,y=b.stamps[k]||0
  if(k.startsWith('note:')){let n=k.slice(5);if(y>x||(!x&&!y&&b.notes[n]&&!a.notes[n]))out.notes[n]=b.notes[n]}
  else if(y>x||(!x&&!y&&(!a.history.length||k==='start'&&b.start===6)))out[k]=b[k]
  out.stamps[k]=Math.max(x,y)
 }
 let h=new Map([...b.history,...a.history].map(x=>[x.uid,x]))
 out.history=[...h.values()].sort((x,y)=>(x.at||Date.parse(x.date))-(y.at||Date.parse(y.date)))
 let mistakes=new Set([...a.errors,...b.errors]);for(let x of out.history)x.ok?mistakes.delete(x.id):mistakes.add(x.id)
 out.errors=[...mistakes];return out
}
function cloudStatus(t){statusText=t;document.querySelectorAll('.syncText').forEach(e=>e.textContent=t)}
function queueSync(){clearTimeout(syncTimer);pending=true;syncTimer=setTimeout(sync,550)}
function cache(){if(window.pathAccount?.active)return pathAccount.write("english",state);try{localStorage.ieltsLearnPages=JSON.stringify(state)}catch{cloudStatus('Браузер не сохранил копию')}}
async function sync(){
 if(window.pathAccount?.active)return pathAccount.sync()
 if(localOnly){
  pending=false
  if(statusText!=='Браузер не сохранил копию')cloudStatus('Прогресс хранится в этом браузере')
  return
 }
 if(busy){pending=true;return}
 busy=true;pending=false;cloudStatus('Синхронизация…')
 let repaint=false
 try{
  for(let retry=0;retry<4;retry++){
   let r=await fetch('/api/progress',{cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.ok||!r.headers.get('content-type')?.includes('json'))throw Error()
   let data=await r.json()
   if(!remoteKnown||data.rev!==version){
    let before=JSON.stringify(state);state=merge(state,data.state);wordSetup();cache()
    if(before!==JSON.stringify(state))repaint=true
    version=data.rev;remoteKnown=true;fingerprint=JSON.stringify(data.state)
   }
   let now=JSON.stringify(state)
   if(now!==fingerprint){
    let put=await fetch('/api/progress',{method:'PUT',headers:{'Content-Type':'application/json','x-path':'3'},body:JSON.stringify({rev:version,state}),signal:AbortSignal.timeout(15000)})
    if(put.status===409){remoteKnown=false;continue}
    if(!put.ok)throw Error()
    version=(await put.json()).rev;fingerprint=now
   }
   cloudStatus('Синхронизировано');return
  }
  throw Error()
 }catch{cloudStatus('Локальная копия · Повторить')}
 finally{
  busy=false
  if(repaint&&!/^#(de|quiz|skill\/|review|lesson)/.test(location.hash)&&!document.activeElement?.matches('input,textarea,select')){openBlock=null;render()}
  if(pending)queueSync()
 }
}
function stamp(k){state.stamps[k]=Date.now()}
function uid(){return crypto.randomUUID()}
addEventListener('online',sync)
addEventListener('focus',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden||pending)sync()})
setInterval(()=>{if(!document.hidden)sync()},45000)
