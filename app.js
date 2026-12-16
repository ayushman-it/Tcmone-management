const paths=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
'M15 21v-2a6 5 0 0 0-12 0v2 M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 4 0 8 M18 15q4 1 4 6',
'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15h1 M14 15h1',
'M6 4H4v18h16V4h-2 M8 2h8v5H8z M8 14l3 3 5-6',
'M21 8H5a2 2 0 0 1 0-4h13v4 M3 6v14h18V8 M21 12h-6v4h6z',
'M5 17V9a7 7 0 0 1 14 0v8l2 1H3z M10 21h4',
'M4 14v7h16v-7 M12 3v13 M7 11l5 5 5-5',
'M12 5v14 M5 12h14','M15 6l-6 6 6 6','M9 6l6 6-6 6',
'M4 20v-7h3v7z M11 20V4h3v16z M18 20V9h3v11z',
'M8 4v16 M16 4v16 M4 8h16 M4 16h16 M6 6h12v12H6z',
'M13 2L4 14h7l-1 8 10-13h-8z',
'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
'M6 6l12 12 M18 6L6 18']
const icon=i=>'<svg aria-hidden=true viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>',colors=[['#e9f0ff','#3065eb'],['#f1eaff','#8551df'],['#ddf7ef','#0b9878'],['#fff0df','#e6801b'],['#ffe9f0','#d74682']],tile=(i,c)=>'<span class=tile style="--bg:'+colors[c][0]+';--ink:'+colors[c][1]+'">'+icon(i)+'</span>',esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),id=()=>crypto.randomUUID(),join=a=>a.join(''),money=n=>'₹'+Number(n).toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(Number(n))?0:2,maximumFractionDigits:2}),now=()=>new Date(Date.now()+19800000).toISOString(),date=d=>new Date(d+'T00:00Z'),add=(d,n)=>new Date(+date(d)+86400000*n).toISOString().slice(0,10),day=d=>date(d).getUTCDay(),fmt=(d,o={day:'numeric',month:'short'})=>date(d).toLocaleDateString('en-GB',{...o,timeZone:'UTC'}),clock=t=>!t?'Unscheduled':(+t.slice(0,2)%12||12)+t.slice(2)+(+t.slice(0,2)<12?' AM':' PM'),btn=(label,action,c='')=>'<button type=button class="'+c+'" onclick="'+action+'">'+label+'</button>',headingRow=(a,b='')=>'<div class="flex spread wrap"><h2>'+a+'</h2>'+b+'</div>',box=s=>'<section class=box>'+s+'</section>',empty=s=>'<div class=empty>'+s+'</div>',tag=s=>'<span class="tag '+(['Completed','Paid'].includes(s)?'green':['Holiday','Pending','Partial','Unverified'].includes(s)?'orange':'')+'">'+s+'</span>',row=(a,b,c='',x='')=>btn(x+'<div class=grow>'+a+'</div>'+c,b,'row')
let today=now().slice(0,10),sel=today,page=0,current=0,actions=[],key='tcmone-secure-v2',raw=null,data,sessionKey,writes=Promise.resolve(),saving=0
const B=()=>data.b,people=()=>B().flatMap((b,i)=>b.students.map(s=>({s,i}))),due=s=>s.fee===''?0:+s.fee-Number(s.discount||0)-Number(s.paid),payment=s=>s.review?'Review':s.fee===''?'Unverified':due(s)?+s.paid?'Partial':'Pending':'Paid',status=(b,d)=>!b.time||day(d)===1||d<b.start||b.until&&d>b.until?'Off':b.sessions[d]?.status||'Scheduled',next=(b,d=today)=>{if(!b.time)return;if(d<b.start)d=b.start;while(!b.until||d<=b.until){if(status(b,d)==='Scheduled'&&(d!==today||b.end>now().slice(11,16)))return d;d=add(d,1)}},act=f=>'actions['+(actions.push(f)-1)+']()',go=(p,i=0)=>{page=p;current=i;sel=today;render();scrollTo(0,0);if([0,3,8].includes(p)&&official.token&&Date.now()<official.expiry&&!calendarCovers(today))refreshOfficial()},modal=document.querySelector('dialog')
function save(){
 if(!sessionKey)return
 normalize();const json=JSON.stringify(data)
 saving++
 writes=writes.then(()=>persist(json)).catch(()=>{alert('Save failed or another tab changed records. Export a backup before reloading.');document.getElementById('lock').textContent='Save failed'}).finally(()=>saving--)
 modal.close();render();syncBook();queueCloud()
}
const names=['Dashboard','Batches','Students','Calendar','Tasks','Payments','Follow-ups','Sheets & Excel', 'Batch details','Finance','Mentors','Kharcha','Assets','Leads'],batchIcon=i=>tile([11,14,13,12,12][i]||1,[0,2,3,1,4][i%5]),pick=d=>{sel=d;render()},navDate=n=>btn(icon(n<0?9:10),act(()=>pick(add(sel,n))),'round').replace('<button','<button aria-label="'+(n<0?'Previous':'Next')+'"')
function sessionRow(b,i,d){return row(esc(b.name)+'<small>'+clock(b.time)+' – '+clock(b.end)+' · '+esc(b.mentor)+'</small>',act(()=>session(i,d)),tag(status(b,d)),batchIcon(i))}
function schedule(){
if(calendarCovers(sel))return officialSchedule();
let start=add(sel,-((day(sel)+6)%7)),off=day(sel)===1,d=off?add(sel,1):sel
return box(headingRow('Local class estimate','<div class=flex>'+navDate(-7)+'<b style="font-size:14px">'+fmt(sel,{month:'long',year:'numeric'})+'</b>'+navDate(7)+'</div>')+'<div class=week>'+join(Array.from({length:7},(_,i)=>{let t=add(start,i);return btn('<small>'+fmt(t,{weekday:'short'})+'</small>'+date(t).getUTCDate(),act(()=>pick(t)),t===sel?'selected':'')}))+'</div>'+(off?'<div class=notice>Monday off · Classes run Tuesday to Sunday</div>':'')+headingRow('<span class=sub>'+(d===today?'Today':d===add(today,1)?'Tomorrow':fmt(d,{weekday:'long'}))+' · '+fmt(d)+' · IST</span>',sel!==today?btn('Today','pick(today)','link'):'')+(join(B().map((b,i)=>({b,i})).filter(({b})=>status(b,d)!=='Off').sort((x,y)=>x.b.time.localeCompare(y.b.time)).map(({b,i})=>sessionRow(b,i,d)))||empty('No classes scheduled')))
}
function follow(){return [...people().filter(({s})=>payment(s)!=='Paid').map(({s,i})=>({name:s.name,sub:s.review?s.review:due(s)?money(due(s))+' due'+(s.due?(s.due<today?' · Overdue ':' · ')+fmt(s.due):''):'Verify fees · '+B()[i].name,date:s.due||'9999',fn:()=>student(i,s)})),...data.tasks.filter(t=>!t.done).map(t=>({name:t.title,sub:who(t)+' · '+fmt(t.date),date:t.date,fn:()=>task(t.i,t)}))].sort((a,b)=>a.date.localeCompare(b.date))}
function followList(n){return box(headingRow('Pending follow-ups',n?btn('View all','go(6)','link'):tag(follow().length))+(join(follow().slice(0,n).map((f,i)=>row(esc(f.name)+'<small>'+esc(f.sub)+'</small>',act(f.fn),icon(10),'<span class=tile style="border-radius:50%;width:36px;height:36px;--bg:'+colors[i%5][0]+';--ink:'+colors[i%5][1]+'">'+esc(f.name.split(' ').map(a=>a[0]).slice(0,2).join(''))+'</span>')))||empty('All caught up')))}
function daily(){
let list=B().flatMap((b,i)=>{let d=next(b);return d&&d<=add(today,1)?[{name:(d===today?'Review ':'Prepare ')+b.name,k:today+'-'+i}]:[]})
let tasks=data.tasks.filter(t=>t.date<=today&&(!t.done||t.date===today))
let count=list.filter(l=>data.checks[l.k]).length+tasks.filter(t=>t.done).length,total=list.length+tasks.length
return box(headingRow('Daily actions',btn(icon(8),'task(0,null,true)','round').replace('<button','<button aria-label="Add action"'))+'<small>'+count+' of '+total+' completed</small><div class=bar><i style="width:'+100*count/(total||1)+'%"></i></div>'+join([...tasks.map(t=>({name:t.title,t})),...list].map(({name,t,k})=>{let done=t?t.done:data.checks[k];return '<div class=row><input aria-label="Complete action" type=checkbox class=check '+(done?'checked':'')+' onchange="'+act(()=>{if(t)t.done=!done;else data.checks[k]=!done;save()})+'">'+btn(esc(name),act(()=>t?task(t.i,t):go(8,+k.split('-').pop())),done?'done':'')+'</div>'}))+(total?'':empty('No actions due today')))
}
function dashboard(){return cashStrip()+quick()+(!cloud.head?box(headingRow('Import latest Google Sheet',btn('Sync records','go(7)','primary'))+'<small>Connect Google to load new leads and batches without clearing your local records.</small>'):'')+box(headingRow('Lead pipeline',btn('Manage leads','go(13)','link'))+'<small>'+data.leads.length+' total · '+data.leads.filter(l=>l.status==='New').length+' new · '+data.leads.filter(l=>l.status==='Converted').length+' converted</small>')+'<div class=cards>'+join([['Active batches',B().filter(b=>b.start<=today&&(!b.until||b.until>=today)).length,1,0],['Students',people().length,2,1],['Est. dues',money(people().reduce((a,{s})=>a+due(s),0)),5,3],['Open tasks',data.tasks.filter(t=>!t.done).length,4,2]].map(([a,v,i,c])=>btn(tile(i,c)+'<div>'+a+'<b>'+v+'</b></div>','go('+i+')','metric')))+'</div><div class=grid>'+schedule()+'<div class=stack>'+daily()+followList(3)+'</div></div>'}
function calendar(){if(calendarCovers(sel)&&official.from<=sel.slice(0,7)+'-01'&&official.to>=add(sel.slice(0,7)+'-01',32).slice(0,7)+'-01')return officialCalendar();let first=sel.slice(0,8)+'01',end=new Date(Date.UTC(+sel.slice(0,4),+sel.slice(5,7),0)).getUTCDate()
return calendarControls()+'<div class=grid>'+box(headingRow(fmt(sel,{month:'long',year:'numeric'}),'<div class=flex>'+navDate(-date(sel).getUTCDate())+btn('Today','pick(today)','link')+navDate(end-date(sel).getUTCDate()+1)+'</div>')+'<div class=cal>'+join('Mo Tu We Th Fr Sa Su'.split(' ').map(x=>'<small>'+x+'</small>'))+'<div></div>'.repeat((day(first)+6)%7)+join(Array.from({length:end},(_,i)=>{let d=add(first,i),n=B().filter(b=>['Scheduled','Completed'].includes(status(b,d))).length;return btn(i+1+'<small>'+(day(d)===1?'Off':n+' live')+'</small>',act(()=>pick(d)),sel===d?'selected':'')}))+'</div>')+box(headingRow(fmt(sel,{weekday:'short',day:'numeric',month:'short'}))+(day(sel)===1?empty('Monday off'):join(B().map((b,i)=>status(b,sel)==='Off'?'':sessionRow(b,i,sel)))||empty('No classes'))+taskRows(data.tasks.filter(t=>t.date===sel)))+'</div>'}
function roster(list){return join(list.map(({s,i})=>row(esc(s.name)+'<small>'+esc(s.course||B()[i].name)+' · '+(s.progress===''?'Progress unset':s.progress+'% complete')+' · Received '+money(s.paid)+(s.review?' · '+esc(s.review):'')+(due(s)?' · '+money(due(s))+(s.due&&s.due<today?' overdue':' due'):'')+'</small>',act(()=>student(i,s)),tag(payment(s)),batchIcon(i))))||empty('No students yet')}
function who(t){return B()[t.i].students.find(s=>s.id===t.sid)?.name||B()[t.i].name}
function taskRows(list){return join(list.map(t=>row(esc(t.title)+'<small>'+esc(who(t))+' · '+fmt(t.date)+'</small>',act(()=>task(t.i,t)),tag(t.done?'Completed':'Pending'))))}
function link(url,name){return /^https?:\/\//i.test(url)?'<a target=_blank rel=noopener href="'+esc(url)+'">'+name+'</a> ':''}
function detail(b,i){let d=next(b),list=people().filter(x=>x.i===i),events=official.events.filter(e=>calendarMatch(b,e)&&e.date>=today)
return '<div class=stack>'+box(headingRow('Schedule',btn('Edit batch','batch(current)','link'))+'<p class=sub>'+esc(b.mentor)+' · '+(calendarCovers(today)?'Google Calendar is authoritative':'Local time estimate · '+clock(b.time)+' – '+clock(b.end)+' IST')+'</p>'+(calendarCovers(today)?(events.length?events.slice(0,8).map(eventRow).join(''):empty('No upcoming confirmed classes in loaded calendar')):status(b,today)==='Off'?'<p class=notice>Today · No class</p>':sessionRow(b,i,today))+(!calendarCovers(today)&&d?row('Next class · '+fmt(d),act(()=>session(i,d)),icon(10)):'')+row('Class history & holidays','go(3)',icon(3))+'<div class="flex wrap">'+link(b.folder?'https://drive.google.com/drive/folders/'+b.folder:'','Course folder')+link(b.notes,'Notes')+link(b.rec,'Recordings')+'</div>'+join(Object.keys(b.sessions).sort().reverse().map(k=>row(k+' · '+esc(b.sessions[k].status),act(()=>session(i,k)),icon(10))+'<div>'+link(b.sessions[k].notes,'Notes')+link(b.sessions[k].rec,'Recording')+'</div>')))+box(headingRow('Students ('+list.length+')',btn('Add student','student(current)','link'))+roster(list))+box(headingRow('Tasks',btn('Assign task','task(current)','link'))+(taskRows(data.tasks.filter(t=>t.i===i))||empty('No tasks assigned')))+'</div>'}
function render(){actions=[];const tabs=[[0,'Home',0],[1,'Batches',1],[13,'Leads',2],[11,'Kharcha',5],[3,'Calendar',3],[-1,'More',12]]
document.querySelector('#tabs').innerHTML=join(tabs.map(([i,title,k])=>btn(icon(k)+title,i<0?'moreMenu()':'go('+i+')',(i===(page===8?1:page)||i===-1&&![0,1,3,8,11,13].includes(page))?'active':'')))
let b=B()[current];document.querySelector('nav').innerHTML=join([0,13,12,11,9,1,2,3,4,5,10,6,7].map(i=>i===8?"":btn(icon(i===13?2:i===12?5:i)+names[i],'go('+i+')',i===(page===8?1:page)?'active':'')))
document.querySelector('main').innerHTML='<div class="flex spread wrap" style="margin-bottom:12px"><button class=link onclick="go(7)" id=cloudState>'+esc(cloud.label())+'</button></div><header><div>'+(page===8?btn('All batches','go(1)','link'):'')+'<h1>'+esc(page===8?b.name:names[page])+'</h1><div class=muted>'+fmt(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · IST</div></div><div class=flex>'+(page===0?btn(icon(3)+'Calendar','go(3)','outline desktop'):'')+(page===0?btn(icon(7)+' Sheets','go(7)','outline desktop') : page===7||page>8?'':btn(icon(8)+([1,0].includes(page)?'Add batch':[2,5,8].includes(page)?'Add student':'Assign task'),[1,0].includes(page)?'batch()':[2,5,8].includes(page)?'student(current,null,page!==8)':'task(0,null,true)','primary'))+'</div></header>'+[
dashboard,()=>box(join(B().map((b,i)=>row(esc(b.name)+'<small>'+(b.time?clock(b.time)+' IST':'Unscheduled')+' · '+esc(b.mentor)+' · '+b.students.length+' students</small>', 'go(8,'+i+')',icon(10),batchIcon(i))))),()=>box(roster(people())),calendar,()=>box(taskRows(data.tasks)||empty('No tasks assigned yet')),()=>filterBar()+reviewSummary()+box(headingRow('Record payment',btn('Add receipt','entry(0)','primary')))+ledger(0)+box(headingRow('Estimated dues',money(people().reduce((a,{s})=>a+due(s),0)))+'<small>Unverified fees are excluded. Select a student to update payments.</small>'+roster(people())),()=>followList(),()=>cloudPanel()+calendarControls()+excelPanel()+box(headingRow('Local backup')+'<p>Downloaded backups contain readable private data. Keep them secure. Export a private copy before switching devices or clearing browser data.</p><br>'+btn('Export JSON','download()','primary')+'<br><br><label>Restore backup<input type=file accept=".json" onchange="restore(this)"></label>'),()=>detail(b,current),finance,mentors,expenses,assets,leadCRM][page]()}
const field=(label,k,v='',type='text',attrs='')=>'<label>'+label+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>',select=(label,k,opts,v)=>'<label>'+label+'<select name='+k+'>'+join(opts.map(([a,b])=>'<option value="'+esc(a)+'" '+(a==v?'selected':'')+'>'+esc(b)+'</option>'))+'</select></label>',pair=(a,b)=>'<div class=fields>'+a+b+'</div>',batchSelect=i=>select('Batch','i',B().map((b,j)=>[j,b.name]),i),resources=b=>field('Notes link','notes',b.notes,'url')+field('Recording link','rec',b.rec,'url')
function form(title,html,cb,remove){modal.className='';modal.innerHTML='<form>'+headingRow(esc(title),btn(icon(15),'modal.close()','round').replace('<button','<button aria-label="Close"'))+html+'<div class="flex spread">'+(remove?btn('Remove','', 'danger'):btn('Cancel','modal.close()'))+'<button class=primary>Save changes</button></div></form>';if(remove)modal.querySelector('.danger').onclick=()=>{if(confirm('Remove this record and its individual assignments?')){remove();save()}};modal.querySelector('form').onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(e.target));if(Object.values(v).some(x=>x&&!x.trim()))return alert('Please remove blank spaces.');if(cb(v)!==false)save()};modal.showModal()}
function batch(i){let b=B()[i]||{start:today,mentor:'Unassigned'};form(i==null?'Add batch':'Edit batch',field('Batch name','name',b.name,'text','required')+field('Mentor','mentor',b.mentor,'text','required')+pair(field('Starts at · IST','time',b.time,'time','required'),field('Ends at · IST','end',b.end,'time','required'))+pair(field('First day','start',b.start,'date','required'),field('Last day (optional)','until',b.until,'date'))+'<small>Tuesday to Sunday · Monday off</small>'+resources(b),v=>{if(v.time>=v.end||v.until&&v.until<v.start){alert('Check the start and end.');return false}if(i==null)B().push({...v,students:[],sessions:{}});else Object.assign(b,v)})}
function session(i,d){let b=B()[i],s=b.sessions[d]||{};form(b.name+' · '+fmt(d),select('Class status','status',['Scheduled','Completed','Holiday','Cancelled'].map(x=>[x,x]),s.status)+field('Teaching mentor','mentor',s.mentor||b.mentor,'text','required')+field('Topic or reason','topic',s.topic)+resources(s),v=>b.sessions[d]=v)}
function student(i,s,choose=false){let x=s||{};form(s?'Update student':'Add student',(choose?batchSelect(i):'<small>'+esc(B()[i].name)+'</small>')+field('Student name','name',x.name,'text','required')+field('Course','course',x.course||(!choose?B()[i].name:''))+'<label>Course details<textarea name=info rows=3>'+esc(x.info)+'</textarea></label>'+select('Fee verification','review',[['','No review flag'],['Fee estimate','Fee estimate'],['Check receipts','Check receipts']],x.review)+pair(field('Total fee (₹)','fee',x.fee,'number','min=0 step=0.01'),field('Discount (₹)','discount',x.discount||0,'number','min=0 step=0.01'))+field('Enrolled on','joined',x.joined??today,'date')+'<small>Received '+money(x.paid||0)+' · Use Payments to add installments</small>'+pair(field('Due date','due',x.due,'date'),field('Progress (%)','progress',x.progress,'number','min=0 max=100'))+'<label>Feedback<textarea rows=3 name=feedback>'+esc(x.feedback)+'</textarea></label>',v=>{if(+(x.paid||0)+Number(v.discount)>+v.fee){alert('Paid amount plus discount exceeds the total fee.');return false}if(s)Object.assign(s,v);else B()[v.i??i].students.push({...v,paid:'',id:id()})},s&&!data.receipts.some(r=>r.ref===s.id)?()=>{B()[i].students=B()[i].students.filter(a=>a!==s);data.tasks=data.tasks.filter(t=>t.sid!==s.id)}:null)}
function task(i,t,choose=false){let x=t||{},options=j=>select('Assign to','sid',[['','Whole batch'],...B()[j].students.map(s=>[s.id,s.name])],x.sid);form('Task details',(choose?batchSelect(i):'<small>'+esc(B()[i].name)+'</small>')+'<div id=person>'+options(i)+'</div>'+field('Task','title',x.title,'text','required')+field('Due date','date',x.date||today,'date','required')+select('Status','done',[[0,'Pending'],[1,'Completed']],x.done?1:0)+field('Review feedback','feedback',x.feedback),v=>{v.i=Number(v.i??i);v.done=v.done==='1';if(t)Object.assign(t,v);else data.tasks.push(v)},t?()=>data.tasks=data.tasks.filter(a=>a!==t):null);if(choose)modal.querySelector('[name=i]').onchange=e=>modal.querySelector('#person').innerHTML=options(e.target.value)}
function download(){let a=document.createElement('a');a.download='TCMOne-'+today+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(input){let old=data;try{let x=JSON.parse(await input.files[0].text());if(!x.b.length||!x.b.every(b=>Array.isArray(b.students)&&b.sessions&&typeof b.time==='string'&&typeof b.end==='string'&&Object.values(b.sessions).every(s=>['Scheduled','Completed','Holiday','Cancelled'].includes(s.status)))||!x.tasks.every(t=>x.b[t.i])||!x.checks)throw Error();if(confirm('Replace current records with this backup?')){data=x;normalize();go(0);save()}}catch{data=old;render();alert('Invalid backup')}}
let period='',rangeFrom=today.slice(0,7)+'-01',rangeTo=today,handle=null,stamp,chain=Promise.resolve(),message=''
const sum=(a,f=x=>x.amount)=>a.reduce((n,x)=>n+Number(f(x)||0),0),net=s=>Number(s.fee)-Number(s.discount||0),within=d=>inReportPeriod(d),logRows=()=>B().flatMap((b,i)=>Object.entries(b.sessions).map(([date,s])=>({date,i,...s}))),plans=['Per class','Monthly','Per batch']
function normalize(){data.leads??=[];data.assets??={offset:0,reserve:0,planned:0,asof:'',actual:'',note:''};
if(!data.receipts)data.receipts=people().filter(({s})=>+s.paid).map(({s})=>({ref:s.id,date:'',amount:s.paid,note:'Opening balance'}))
data.prior??=[];if(data.assets.emi==null){Object.assign(data.assets,{emi:defaultPlan.emi,personal:defaultPlan.personal,brand:defaultPlan.brand,reserve:Number(data.assets.reserve)||defaultPlan.emergency})}
data.payroll??=[];data.costs??=[];data.rates??=[]
for(let {s,i} of people()){s.paid=sum(data.receipts.filter(r=>r.ref===s.id));s.joined??=B()[i].start}
for(let b of B())for(let s of Object.values(b.sessions))s.mentor||=b.mentor
}
const allNames=()=>[...new Set([...B().map(b=>b.mentor),...logRows().map(s=>s.mentor),...data.prior.map(r=>r.name),...data.rates.map(r=>r.name),...data.payroll.map(r=>r.ref)])]
function priorCount(n){return sum(data.prior.filter(r=>r.name===n),r=>r.count)}
function earnings(){
let rows=data.prior.map(r=>({name:r.name,date:'',unit:r.course+' · '+r.count+' × '+money(r.rate)+' through '+r.until,amount:r.count*r.rate}))
for(let r of data.rates){
let list=logRows().filter(s=>s.mentor===r.name&&s.status==='Completed'&&!data.prior.some(p=>p.name===r.name&&s.date<=p.until)&&s.date>=r.start&&(!r.end||s.date<=r.end)&&s.date<=today).sort((a,b)=>a.date.localeCompare(b.date))
if(r.mode===plans[1]){for(let d=r.start;d<=today&&(!r.end||d<=r.end);d=add(d.slice(0,7)+'-01',32).slice(0,7)+'-01')rows.push({name:r.name,date:d,unit:'Monthly',amount:r.rate})}
else{let seen=new Set;for(let s of list){if(r.mode===plans[2]&&seen.has(s.i))continue;seen.add(s.i);rows.push({name:r.name,date:s.date,unit:r.mode+' · '+B()[s.i].name,amount:r.rate})}}
}return rows}
function totals(){
let booked=sum(people().filter(({s})=>within(s.joined)),({s})=>net(s)),received=sum(data.receipts.filter(r=>within(r.date))),salary=sum(earnings().filter(r=>within(r.date))),paid=sum(data.payroll.filter(r=>within(r.date))),cost=sum(data.costs.filter(r=>within(r.date)))
return {booked,received,salary,paid,cost,cash:received-paid-cost,projected:round(booked-salary-cost+sum(data.costs.filter(r=>within(r.date)&&personalTypes.includes(r.ref))))}}
function reviewSummary(){let v=people().filter(x=>x.s.review);return v.length?'<div class=notice>Confirmed dues '+money(sum(people().filter(x=>!x.s.review),x=>due(x.s)))+' · Provisional dues '+money(sum(v,x=>due(x.s)))+' · Review '+v.map(x=>esc(x.s.name)).join(', ')+'</div>':''}function quick(){let p=period;period='';let t=totals();period=p;return (!people().length?'<div class=notice>Have a TCMOne workbook? '+btn('Import Excel','go(7)','link')+'</div>':'')+'<div class="notice flex spread wrap"><b>Fees received '+money(t.received)+'</b> Net cash '+money(t.cash)+btn('Monthly budget · '+money(funds().free)+' unallocated','go(12)','link')+'</div>'}
function inReportPeriod(d){
 if(!period)return true;
 d=String(d||'');
 if(period==='week'){let start=add(today,-((day(today)+6)%7));return /^\d{4}-\d\d-\d\d$/.test(d)&&d>=start&&d<=add(start,6)}
 if(period==='custom')return /^\d{4}-\d\d-\d\d$/.test(d)&&rangeFrom&&rangeTo&&rangeFrom<=rangeTo&&d>=rangeFrom&&d<=rangeTo;
 return d.startsWith(period)
}
function filterBar(){
 let dates=[today,...people().map(x=>x.s.joined),...data.leads.flatMap(l=>[l.received,l.converted]),...[...data.receipts,...data.payroll,...data.costs,...earnings(),...logRows()].map(x=>x.date)].filter(Boolean);
 let old=Array.from(new Set(dates.flatMap(d=>[d.slice(0,4),d.slice(0,7)]))).sort().reverse();
 let options=[['','All time'],['week','This week (Mon–Sun)'],[today.slice(0,7),'This month'],['custom','Custom date range'],...old.filter(d=>d!==today.slice(0,7)).map(d=>[d,d])];
 return '<div class="flex wrap" style="margin-bottom:18px">'+select('Report period','period',options,period).replace('<select','<select onchange="period=this.value;render()"')+(period==='custom'?pair(field('From (inclusive)','from',rangeFrom,'date','onchange="rangeFrom=this.value;render()"'),field('To (inclusive)','to',rangeTo,'date','onchange="rangeTo=this.value;render()"'))+(rangeFrom>rangeTo?'<p class=danger>Start date must not be after end date.</p>':''):'')+'</div>'
}
function finance(){let t=totals();return filterBar()+reviewSummary()+'<div class=cards>'+join(['Est. fees','Received','Salary earned','Salary paid','Other expenses','Net cash','Projected profit','Est. dues'].map((x,i)=>btn('<div>'+x+'<b>'+money([...Object.values(t),sum(people(),x=>due(x.s))][i])+'</b></div>','go('+[5,5,10,10,11,9,9,5][i]+')','metric')))+'</div><div class=notice>Expected fees use enrollment dates after discounts. Projected profit deducts salary earned and business expenses recorded so far. EMI and personal spending affect cash only. Net cash uses actual receipts and payouts. Outstanding fees include all periods. Undated entries count only in All time.</div>'+box(headingRow('Student balances')+join(people().map(({s,i})=>row(esc(s.name)+'<small>'+esc(s.course||B()[i].name)+(s.review?' · '+esc(s.review):'')+' · Received '+money(s.paid)+' · '+(s.fee===''?'Unverified':money(due(s))+' due')+'</small>',act(()=>student(i,s)),s.fee===''?'—':money(net(s))))))}
const records=k=>[data.receipts,data.payroll,data.costs][k],categories=['Personal spending','Personal EMI','Meta Ads','Promotion','Brand marketing','Rent','Electricity & internet','Ads','Software','Travel','Office supplies','Food','Other']
function ledger(k){let a=records(k).filter(r=>within(r.date)).sort((a,b)=>b.date.localeCompare(a.date));return box(headingRow(['Installments','Salary payments','Expense history'][k],money(sum(a)))+(join(a.map(r=>row(esc(k?r.ref:people().find(x=>x.s.id===r.ref)?.s.name)+'<small>'+esc(r.date||'Undated')+' · '+esc(r.note)+'</small>',act(()=>entry(k,r)),money(r.amount))))||empty('No entries yet')))}
function entry(k,r){let a=records(k),x=r||{},opts=k?(k===1?allNames():categories).map(n=>[n,n]):people().map(({s,i})=>[s.id,s.name+' · '+B()[i].name+' · '+money(due(s))+' due'])
if(!opts.length)return alert('Add a student first.')
form(['Fee receipt','Salary payment',r?'Edit expense':'Add expense'][k],select(['Student','Mentor','Category'][k],'ref',opts,x.ref||(k===2?expenseCategory||'Other':'')||undefined)+field('Amount (₹)','amount',x.amount,'number','inputmode=decimal min=0.01 step=0.01 required')+field('Date','date',x.date??(k===2&&[11,12].includes(page)?spendDay:today),x.date?.length===7?'month':'date',(k===2?'required ':'')+'max='+(x.date?.length===7?today.slice(0,7):today))+field(k===2?'What was it for? (optional)':'Reference or note','note',x.note,'text'),v=>{if(!k){let s=people().find(p=>p.s.id===v.ref).s;if(s.fee===''||+v.amount+sum(a.filter(o=>o!==r&&o.ref===v.ref))>net(s)){alert('Set the student fee first and check the balance.');return false}}if(k===2){v.note=v.note.trim()||v.ref;if(!guardExpense(v,r))return false;spendDay=v.date;expenseCategory='';if(!r)expenseScope='day'}r?Object.assign(r,v):a.push(v)},r?()=>a.splice(a.indexOf(r),1):null)}
function rate(name='',r){let x=r||{};form('Mentor agreement',field('Mentor name · match batch spelling','name',name,'text',r?'readonly':'required')+select('Pay model','mode',plans.map(a=>[a,a]),x.mode)+field('Rate (₹)','rate',x.rate,'number','min=0 required')+pair(field('Effective from','start',x.start||today,'date','required'),field('Through','end',x.end,'date')),v=>{v.name=v.name.trim();if(v.end&&v.end<v.start||data.rates.some(o=>o!==r&&o.name===v.name&&o.start<=(v.end||'9999')&&v.start<=(o.end||'9999'))){alert('Check dates for overlap.');return false}r?Object.assign(r,v):data.rates.push(v)},r?()=>data.rates.splice(data.rates.indexOf(r),1):null)}
function mentors(){let earned=earnings();return filterBar()+'<div class=stack>'+box(headingRow('Mentor balances',btn('Add mentor','rate()','primary')+btn('Record payout','entry(1)','outline'))+'<p class=sub>Only completed classes through today earn per-class pay. Monthly pay counts each started month in full. Per-batch pay counts once per agreement on the first completed class. Balances are lifetime. Prior classes and undated payments count in All time only.</p>'+join(allNames().map(n=>{let a=earned.filter(x=>x.name===n),p=data.payroll.filter(x=>x.ref===n),bal=sum(a)-sum(p);return '<div style="padding:18px 0;border-bottom:1px solid #eee">'+headingRow(esc(n),btn('Set rate',act(()=>rate(n)),'link'))+join(data.prior.filter(r=>r.name===n).map(r=>'<div class=notice>'+esc(r.course)+' · '+r.count+' × '+money(r.rate)+' through '+esc(r.until)+' · dates unavailable</div>'))+'<p class=sub>'+((period?0:priorCount(n))+logRows().filter(x=>x.mentor===n&&x.status==='Completed'&&x.date<=today&&within(x.date)&&!data.prior.some(p=>p.name===n&&x.date<=p.until)).length)+' classes completed · Earned '+money(sum(a.filter(x=>within(x.date))))+' · Paid '+money(sum(p.filter(x=>within(x.date))))+' · '+(bal<0?'Advance ':'Due ')+money(Math.abs(bal))+'</p>'+join(data.rates.filter(x=>x.name===n).map(r=>row(esc(r.mode)+' · '+money(r.rate)+'<small>'+esc(r.start)+' – '+esc(r.end||'ongoing')+'</small>',act(()=>rate(n,r)),icon(10))))+'</div>'})))+ledger(1)+'</div>'}

const enc=new TextEncoder,dec=new TextDecoder
function zip(files){
let parts=[],dir=[],offset=0,size=0
function header(n,values){let a=new Uint8Array(n),v=new DataView(a.buffer);for(let [i,x,w] of values)w?v.setUint32(i,x,true):v.setUint16(i,x,true);return a}
for(let [path,source] of Object.entries(files)){let name=enc.encode(path),b=enc.encode(source),c=-1;for(let byte of b){c^=byte;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0)}
let h=header(30,[[0,0x04034b50,1],[4,20],[12,33],[14,~c,1],[18,b.length,1],[22,b.length,1],[26,name.length]]),d=header(46,[[0,0x02014b50,1],[4,20],[42,offset,1]]);d.set(h.slice(4),6);parts.push(h,name,b);dir.push(d,name);offset+=30+name.length+b.length;size+=46+name.length}
return new Blob([...parts,...dir,header(22,[[0,0x06054b50,1],[8,dir.length/2],[10,dir.length/2],[12,size,1],[16,offset,1]])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
async function unzip(file){let b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer),u=i=>v.getUint16(i,true),l=i=>v.getUint32(i,true),p=b.length-22,out={}
while(p>0&&l(p)!==0x06054b50)p--;let n=u(p+10),j=l(p+16),total=0
for(let z=0;z<n;z++){let name=dec.decode(b.slice(j+46,j+46+u(j+28))),a=l(j+42),k=a+30+u(a+26)+u(a+28);if(/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name)){if((total+=l(j+24))>30000000)throw Error();let bytes=b.slice(k,k+l(j+20));out[name]=u(j+10)?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():dec.decode(bytes)}j+=46+u(j+28)+u(j+30)+u(j+32)}return out}
const schema={Overview:'TCMOne|Amount INR|Basis',Batches:'Batch ID|Name|Mentor|Start time|End time|From|Through|Folder|Notes|Recordings',Students:'Student ID|Batch ID|Name|Fee|Discount|Due date|Enrolled|Progress %|Feedback|Net fee|Received|Balance|Course|Course details|Review',Receipts:'Student ID|Date|Amount|Note|Student',Classes:'Batch ID|Date|Status|Mentor|Topic|Notes|Recording',Agreements:'Mentor|Model|Rate|From|Through',Payouts:'Mentor|Date|Amount|Note',Expenses:'Category|Date|Amount|Note',Tasks:'Batch ID|Student ID|Task|Due|Completed|Feedback',Actions:'Action ID|Done',Earnings:'Mentor|Date|Basis|Earned',Mentors:'Mentor|Completed|Earned|Paid|Balance',PriorClasses:'Mentor|Course|Through|Classes|Rate',Assets:'Adjustment|Emergency target|Other earmarks|Checked on|Bank amount|Purpose|Book balance|Available|Monthly EMI|Personal limit|TCMOne marketing|Month|EMI remaining|Personal remaining|Marketing remaining|Salary due|Shortfall',Leads:'Lead ID|Phone|Name|Source|Course|Received date|Status|Follow-up|Notes|Student ID|Converted date'}
const personalTypes=['Personal EMI','Personal spending'],brandTypes=['Ads','Meta Ads','Promotion','Brand marketing']
const budgetFormulas=['TEXT(TODAY(),"yyyy-mm")',...['I','J','K'].map((c,i)=>'MAX(0,'+c+'2-'+(i===2?brandTypes:[personalTypes[i]]).map(n=>'SUMIFS(Expenses!C:C,Expenses!A:A,"'+n+'",Expenses!B:B,L2&"*")').join('-')+')'),'SUMIF(Mentors!E:E,">0")','MAX(0,B2+C2+SUM(M2:P2)-G2)']
budgetFormulas[1]='IF(L2<"2027-01",0,'+budgetFormulas[1]+')'
function tables(){
let pay=a=>a.map(r=>[r.ref,r.date,+r.amount,r.note]),e=earnings(),f=x=>({formula:x})
return [
[['Expected fees',f('SUM(Students!J:J)'),'Net of discounts'],['Received',f('SUM(Receipts!C:C)'),'All installments'],['Pending',f('SUM(Students!L:L)'),'Includes provisional balances'],['Salary earned',f('SUM(Earnings!D:D)'),'Rebuild in site after class edits'],['Salary paid',f('SUM(Payouts!C:C)')],['Expenses',f('SUM(Expenses!C:C)')],['Net cash',f('B3-B6-B7')],['Projected profit',f('B2-B5-B7+SUMIF(Expenses!A:A,"Personal EMI",Expenses!C:C)+SUMIF(Expenses!A:A,"Personal spending",Expenses!C:C)'),'Costs to date'],['Edit input tabs only','','Keep IDs, headers and tab order'],['Dates as text','','YYYY-MM-DD · Times HH:MM']],
B().map((b,i)=>[i+1,b.name,b.mentor,b.time,b.end,b.start,b.until,b.folder,b.notes,b.rec]),
people().map(({s,i},j)=>{let n=j+2;return [s.id,i+1,s.name,s.fee===''?'':+s.fee,+s.discount||0,s.due,s.joined,s.progress,s.feedback,f('IF(D'+n+'="","",D'+n+'-E'+n+')'),f('SUMIF(Receipts!A:A,A'+n+',Receipts!C:C)'),f('IF(D'+n+'="","",J'+n+'-K'+n+')'),s.course,s.info,s.review]}),
pay(data.receipts).map(r=>[...r,people().find(x=>x.s.id===r[0])?.s.name]),logRows().map(s=>[s.i+1,s.date,s.status,s.mentor,s.topic,s.notes,s.rec]),data.rates.map(r=>[r.name,r.mode,+r.rate,r.start,r.end]),pay(data.payroll),pay(data.costs),data.tasks.map(t=>[+t.i+1,t.sid,t.title,t.date,+t.done,t.feedback]),Object.entries(data.checks).map(([k,v])=>[k,+v]),e.map(r=>[r.name,r.date,r.unit,+r.amount]),allNames().map((n,i)=>[n,priorCount(n)+logRows().filter(s=>!data.prior.some(p=>p.name===n&&s.date<=p.until)&&s.status==='Completed'&&s.date<=today&&s.mentor===n).length,f('SUMIF(Earnings!A:A,A'+(i+2)+',Earnings!D:D)'),f('SUMIF(Payouts!A:A,A'+(i+2)+',Payouts!C:C)'),f('C'+(i+2)+'-D'+(i+2))]),data.prior.map(r=>[r.name,r.course,r.until,+r.count,+r.rate]),[[+data.assets.offset,+data.assets.reserve,+data.assets.planned,data.assets.asof,data.assets.actual,data.assets.note,f('Overview!B8+A2'),f('MAX(0,G2-B2-C2-SUM(M2:P2))'),+data.assets.emi,+data.assets.personal,+data.assets.brand,...budgetFormulas.map(f)]],data.leads.map(l=>[l.id,l.phone,l.name,l.source,l.course,l.received,l.status,l.followup,l.notes,l.student,l.converted])]
}
function workbook(){
let files={},sheets=tables(),names=Object.keys(schema),ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.',rels=a=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+join(a.map(([type,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+type+'" Target="'+path+'"/>'))+'</Relationships>'
files['_rels/.rels']=rels([['officeDocument','xl/workbook.xml']])
files['xl/_rels/workbook.xml.rels']=rels([...names.map((n,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']])
files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+join(['workbook','styles',...names.map((n,i)=>'worksheets/sheet'+(i+1))].map((n,i)=>'<Override PartName="/xl/'+n+'.xml" ContentType="'+ct+(i===0?'sheet.main':i===1?'styles':'worksheet')+'+xml"/>'))+'</Types>'
files['xl/workbook.xml']='<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+join(names.map((n,i)=>'<sheet name="'+n+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'))+'</sheets><calcPr fullCalcOnLoad="1"/></workbook>'
files['xl/styles.xml']='<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2454B8"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFill="1" applyFont="1"/><xf numFmtId="3" applyNumberFormat="1"/><xf numFmtId="49" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cell name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
names.forEach((name,i)=>{let head=schema[name].split('|'),rows=[head,...sheets[i]]
files['xl/worksheets/sheet'+(i+1)+'.xml']='<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+join(head.map((h,k)=>'<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+Math.min(48,Math.max(18,...rows.slice(0,100).map(r=>String(r[k]??'').length+4)))+'" customWidth="1"/>'))+'</cols><sheetData>'+join(rows.map((r,j)=>'<row r="'+(j+1)+'" ht="'+(j?21:30)+'" customHeight="1">'+join(r.map((x,k)=>'<c r="'+String.fromCharCode(65+k)+(j+1)+'" '+(typeof x==='number'||x?.formula?'s="'+(x?.formula?2:0)+'">'+(x?.formula?'<f>'+esc(x.formula)+'</f>':'<v>'+x+'</v>'):'s="'+(j?3:1)+'" t="inlineStr"><is><t>'+esc(x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')+'</t></is>')+'</c>'))+'</row>'))+'</sheetData></worksheet>'})
return zip(files)}
async function decodeBook(file){
let xml=await unzip(file),parse=s=>new DOMParser().parseFromString(s,'application/xml'),ss=Array.from(parse(xml['xl/sharedStrings.xml']||'<sst/>').querySelectorAll('si'),x=>x.textContent)
let sheets=Object.values(schema).map((h,i)=>{if(i>=12&&!xml['xl/worksheets/sheet'+(i+1)+'.xml'])return [];let rows=Array.from(parse(xml['xl/worksheets/sheet'+(i+1)+'.xml']).querySelectorAll('row'),r=>{let a=h.split('|').fill('');for(let c of r.querySelectorAll('c')){let v=c.querySelector('v')?.textContent||'',t=c.getAttribute('t');a[c.getAttribute('r').charCodeAt(0)-65]=t==='s'?ss[v]:t==='inlineStr'?c.textContent:v}return a})
let cols=rows.shift()?.join('|');if(cols!==h&&!(i===13&&cols===h.split('|').slice(0,8).join('|')+'|'.repeat(9))&&!(i===2&&cols===h.split('|').slice(0,12).join('|')+'|||'))throw Error('Headers');return rows.filter(r=>r.some(Boolean))})
return fromRows(sheets)}
function fromRows(sheets){
let [,bs,students,receipts,classes,rates,payroll,costs,tasks,checks]=sheets
let check=x=>{if(!x)throw Error('Invalid data')},valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&date(d).toISOString().startsWith(d),num=x=>Number.isFinite(+x)&&+x>=0
let b=bs.sort((a,b)=>a[0]-b[0]).map(([k,name,mentor,time,end,start,until,folder,notes,rec],i)=>{check(+k===i+1&&name&&mentor&&((!time&&!end)||[time,end].every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x))&&time<end)&&valid(start)&&(!until||valid(until)&&until>=start));return {name,mentor,time,end,start,until,folder,notes,rec,students:[],sessions:{}}})
check(b.length)
let ids=new Map()
for(let [id,k,name,fee,discount,due,joined,progress,feedback,,,,course,info,review] of students){check(id&&!ids.has(id)&&name&&num(fee)&&num(discount)&&+discount<=+fee&&(!due||valid(due))&&(!joined||valid(joined))&&num(progress)&&+progress<=100);ids.set(id,+k);b[k-1].students.push({id,name,fee,discount,due,joined,progress,feedback,course,info,review})}
for(let [k,d,status,mentor,topic,notes,rec] of classes){check(valid(d)&&!b[k-1].sessions[d]&&mentor&&['Scheduled','Completed','Holiday','Cancelled'].includes(status));b[k-1].sessions[d]={status,mentor,topic,notes,rec}}
let pay=(a,student=false)=>a.map(([ref,date,amount,note])=>{check(ref&&(!student||ids.has(ref))&&(valid(date)||student&&/^\d{4}-(0[1-9]|1[0-2])$/.test(date)||!date&&a!==costs)&&num(amount));return {ref,date,amount,note}})
let x={b,receipts:pay(receipts,true),payroll:pay(payroll),costs:pay(costs),rates:rates.map(([name,mode,rate,start,end])=>{check(name&&plans.includes(mode)&&num(rate)&&valid(start)&&(!end||valid(end)&&end>=start));return {name,mode,rate,start,end}}),tasks:tasks.map(([k,sid,title,date,done,feedback])=>{check(b[k-1]&&(!sid||ids.get(sid)===+k)&&title&&valid(date));return {i:k-1,sid,title,date,done:done==='1',feedback}}),checks:Object.fromEntries(checks.map(([k,v])=>[k,v==='1']))}
if(sheets[13].length){let [offset,reserve,planned,asof,actual,note,,,emi,personal,brand]=sheets[13][0];check(Number.isFinite(+offset)&&num(reserve)&&num(planned)&&num(actual)&&(!asof||valid(asof)));x.assets={offset:+offset,reserve:+reserve,planned:+planned,asof,actual,note};if(emi!==''&&emi!=null){check([emi,personal,brand].every(num));Object.assign(x.assets,{emi:+emi,personal:+personal,brand:+brand})}}
x.prior=sheets[12].map(([name,course,until,count,rate])=>{check(name&&valid(until)&&num(count)&&Number.isInteger(+count)&&num(rate));return {name,course,until,count:+count,rate:+rate}})
x.leads=(sheets[14]||[]).map(([id,phone,name,source,course,received,status,followup,notes,student,converted])=>{
 check(id&&phone&&phone===normalizePhone(phone)&&source&&valid(received)&&leadStates.includes(status)&&(!followup||valid(followup))&&(status==='Converted'?ids.has(student)&&valid(converted)&&converted>=received:!student&&!converted));
 return {id,phone,name,source,course,received,status,followup,notes,student,converted}
});
check(new Set(x.leads.map(l=>l.id)).size===x.leads.length&&new Set(x.leads.map(l=>l.phone)).size===x.leads.length&&new Set(x.leads.filter(l=>l.student).map(l=>l.student)).size===x.leads.filter(l=>l.student).length);
for(let batch of b)for(let s of batch.students)check(sum(x.receipts.filter(r=>r.ref===s.id))<=net(s))
for(let r of x.rates)check(!x.rates.some(o=>o!==r&&o.name===r.name&&o.start<=(r.end||'9999')&&r.start<=(o.end||'9999')))
return x}
function exportBook(){let a=document.createElement('a');a.href=URL.createObjectURL(workbook());a.download='TCMOne-'+today+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function syncBook(){if(!handle)return;let h=handle,book=workbook();chain=chain.then(async()=>{if(h!==handle)return;if((await h.getFile()).lastModified!==stamp)throw Error();let w=await h.createWritable();await w.write(book);await w.close();stamp=(await h.getFile()).lastModified;message='Saved to '+h.name;if(page===7)render()}).catch(()=>{handle=null;message='Disconnected';alert('Workbook changed or locked. Changes saved in browser only. Export a copy before reloading.');render()})}
async function loadBook(file,h=null){if(!file)return;try{let x=await decodeBook(file);if(!confirm('Load '+x.b.length+' batches and '+x.b.flatMap(b=>b.students).length+' students? This replaces browser records. Export current data first if needed.'+(h?' Future edits rewrite this workbook including its formatting.':'')))return;handle=null;data=x;normalize();period='';current=0;message='Imported '+file.name;save();handle=h;stamp=file.lastModified;render()}catch{alert('Use a TCMOne workbook with unchanged headers, valid IDs, amounts and ISO dates. No import completed.')}}
async function attach(){try{let [h]=await showOpenFilePicker({types:[{description:'Excel',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']}}]});if(await h.requestPermission({mode:'readwrite'})!=='granted')throw Error();await loadBook(await h.getFile(),h)}catch(e){if(e.name!=='AbortError')alert('Use Import and Download in this browser.')}}
function excelPanel(){return box(headingRow('Import latest Excel',link('https://docs.google.com/spreadsheets/d/'+cloud.id+'/export?format=xlsx','Download private workbook'))+'<p class=sub>Download the master workbook, then merge new leads, batches and students without replacing existing records.</p><label>Merge Excel records<input type=file accept=".xlsx" onchange="mergeFile(this.files[0])"></label>')+'<br>'+box(headingRow('Excel workbook',tag(handle?'Connected':'Local mode'))+'<p class=sub>'+esc(message)+'</p><p>Use your TCMOne .xlsx file. Import replaces this browser’s records. Download after edits to move data to another device.</p><br><div class="flex wrap">'+btn('Download Excel','exportBook()','primary')+(handle?btn('Disconnect',act(()=>{handle=null;message='Disconnected';render()}),'outline'):window.showOpenFilePicker?btn('Connect Excel file','attach()','outline'):'')+'</div><br><label>Import Excel copy<input type=file accept=".xlsx" onchange="loadBook(this.files[0])"></label><p class=sub>On supported desktop browsers, Connect imports the file and saves each change to it until reload. Close Excel first. Reconnect after reopening the site. Keep IDs, tab order and headers intact. Enter dates as YYYY-MM-DD text. Reports regenerate on export.</p>')+'<br>'}
setInterval(()=>{if(sessionKey&&!modal.open&&today!==now().slice(0,10)){today=sel=now().slice(0,10);render()}},30000)
function mergeRecords(x){
let draft=structuredClone(data),skipped=[],added=0,updated=0
const norm=v=>v.toLowerCase().trim().replace(/\s+/g,' ')
for(let b of x.b){
 let batch=draft.b.find(o=>norm(o.name)===norm(b.name))
 if(!batch){batch={...b,students:[],sessions:{}};draft.b.push(batch)}
 else if(batch.mentor==='Unassigned'){batch.mentor=b.mentor;batch.folder=b.folder}
 if(x.prior.some(p=>p.name===b.mentor)&&['Unassigned','Ayushman Chaurasiya'].includes(batch.mentor))batch.mentor=b.mentor
 for(let s of b.students){
 let matches=draft.b.flatMap(o=>o.students).filter(o=>o.id===s.id||norm(o.name)===norm(s.name)),old=matches[0],rows=x.receipts.filter(r=>r.ref===s.id)
 if(old){
 if(matches.length!==1||draft.receipts.some(r=>r.ref===old.id)||old.fee!==''||old.due||Number(old.discount)){if(rows.length&&sum(rows)!==sum(draft.receipts.filter(r=>r.ref===old.id)))skipped.push(s.name);continue}
 if(!rows.length)continue
 Object.assign(old,{fee:s.fee,discount:s.discount,course:old.course||s.course,info:old.info||s.info,review:s.review,due:s.due,joined:s.joined||old.joined});updated++
 }else{batch.students.push(s);added++}
 draft.receipts.push(...rows.map(r=>({...r,ref:old?.id||s.id})))
 }}
 for(let p of x.prior){
 if(draft.prior.some(o=>norm(o.name)===norm(p.name)))continue
 if(draft.payroll.some(o=>norm(o.ref)===norm(p.name))||draft.rates.some(o=>norm(o.name)===norm(p.name))||logRows().some(o=>o.mentor===p.name&&o.status==='Completed'&&o.date<=p.until)){skipped.push(p.name);continue}
 draft.prior.push(p)
 draft.rates.push(...x.rates.filter(o=>o.name===p.name))
 draft.payroll.push(...x.payroll.filter(o=>o.ref===p.name))
 }
 return {draft,added,updated,skipped}
}
async function mergeFile(file,automatic=false){
 if(!file)return
 try{
 let x=await decodeBook(file),{draft,added,updated,skipped}=mergeRecords(x);let leads=0;for(const l of x.leads||[]){if(draft.leads.some(o=>o.id===l.id||o.phone===l.phone))continue;let student=l.student?draft.b.flatMap(b=>b.students).find(s=>s.id===l.student)?.id:'';if(l.student&&(!student||draft.leads.some(o=>o.student===student))){skipped.push('Converted lead needs review');continue}draft.leads.push({...l,student});leads++}
 if(!automatic&&!confirm('Merge prior classes and payouts for new mentors. Add '+added+' students, '+leads+' leads and update '+updated+' empty fee records? Existing payments and classes will be preserved.'))return
 if(automatic&&data.importedUxDec14){go(9);return}
 if(automatic)draft.importedUxDec14=true
 if(raw)localStorage.setItem(key+'-before-merge',raw)
 data=draft;normalize();period='';page=9;save()
 if(skipped.length)alert('Existing records preserved. Review separately: '+skipped.join(', '))
 }catch(e){alert('Could not merge these records. Check the workbook and available browser storage.')}
}
let spendDay=today
const round=n=>Math.round(n*100)/100
let defaultPlan={emi:0,personal:0,brand:0,emergency:0}
function monthlyPlan(month=today.slice(0,7)){
 const a=data.assets,monthly=data.costs.filter(r=>r.date.startsWith(month)),spent=names=>round(sum(monthly.filter(r=>names.includes(r.ref))))
 const net=round(sum(data.receipts)-sum(data.payroll)-sum(data.costs)),balance=round(net+Number(a.offset))
 const salary=round(allNames().reduce((total,name)=>total+Math.max(0,sum(earnings().filter(x=>x.name===name))-sum(data.payroll.filter(x=>x.ref===name))),0))
 const lines=[['Mentor dues',salary,0],['Personal EMI',month<'2027-01'?0:+a.emi,spent([personalTypes[0]])],['Personal spending',+a.personal,spent([personalTypes[1]])],['Emergency fund',+a.reserve,0],['TCMOne marketing',+a.brand,spent(brandTypes)],['Other commitments',+a.planned,0]]
 let room=balance
 const buckets=lines.map(([name,target,used])=>{
 const left=round(Math.max(0,target-used)),held=round(Math.min(left,Math.max(room,0)))
 room=round(room-left)
 return {name,target,used,left,held}
 })
 return {balance,net,buckets,free:Math.max(0,room),short:Math.max(0,-room),received:round(sum(data.receipts.filter(r=>r.date.startsWith(month))))}
}
function funds(){return monthlyPlan()}
function configure(){
 const a=data.assets,amt=(title,k)=>field(title+' (₹)',k,a[k],'number','min=0 step=0.01 required inputmode=decimal')
 form('Monthly budget',pair(amt('Personal EMI','emi'),amt('Personal limit','personal'))+pair(amt('TCMOne marketing','brand'),amt('Emergency balance','reserve'))+amt('Other commitments','planned')+field('Purpose of other commitments','note',a.note)+'<small>EMI, personal and marketing limits reset each month. The emergency balance is a fixed target. Changes apply now and to future months.</small>',v=>Object.assign(a,v))
}
function recordBudget(ref,amount,note){
 spendDay=today;expenseCategory=ref;entry(2);expenseCategory=''
 const f=modal.querySelector('form')
 f.elements.ref.value=ref
 if(amount)f.elements.amount.value=amount
 f.elements.note.value=note||''
 f.elements.date.value=today
}
function budgetCard(t){
 const a=data.assets
 return box(headingRow(fmt(today,{month:'long',year:'numeric'})+' budget',btn('Kharcha','dailyView()','link'))+
 '<p class=sub>Fees collected this month '+money(t.received)+' · Undated receipts in total balance only '+money(sum(data.receipts.filter(r=>!r.date)))+'</p>'+
 join(t.buckets.map(({name,target,used,left,held},i)=>{
 if(!target&&!used&&i===5)return ''
 if(i===1&&today.slice(0,7)<'2027-01')return '<div class=budgetline><div class=grow><b>Personal EMI</b><small>No December installment · Next in January 2027</small></div><div class=held><b>'+money(a.emi)+'</b><small>Next EMI</small></div></div>'
 const action=i===1&&left?btn('Record EMI',act(()=>recordBudget(personalTypes[0],left,'Monthly EMI')),'outline'):i===2||i===4?btn('Add spend',act(()=>recordBudget(i===2?personalTypes[1]:'Meta Ads')),'outline'):i===0?btn('Mentors','go(10)','link'):''
 return '<div class="budgetline"><div class=grow><b>'+name+'</b><small>'+(i===0?'Outstanding ':i===3||i===5?'Target ':'Spent '+money(used)+' of ')+money(target)+'</small><div class=bar><i style="width:'+Math.min(100,100*(used+held)/(target||1))+'%"></i></div>'+(used>target?'<small class=danger>Over by '+money(used-target)+'</small>':held<left?'<small class=danger>Short by '+money(round(left-held))+'</small>':'')+'</div><div class=held><b>'+money(held)+'</b><small>Set aside</small></div>'+action+'</div>'
 }))+'<small>Funds are allocated in the order shown. Ads, Meta Ads, Promotion and Brand marketing use the TCMOne budget. Personal payments reduce cash only. Emergency funds stay protected until you change the target. No bank transfers or automatic debits.</small>')
}
function guardExpense(v,old){
 const a=data.assets,month=v.date.slice(0,7),personal=v.ref===personalTypes[1],emi=v.ref===personalTypes[0],brand=brandTypes.includes(v.ref)
 const names=brand?brandTypes:[v.ref],limit=Number(brand?a.brand:personal?a.personal:a.emi)
 const total=round(+v.amount+sum(data.costs.filter(r=>r!==old&&r.date.startsWith(month)&&names.includes(r.ref))))
 if(personal&&total>limit){alert('Personal limit exceeded by '+money(round(total-limit))+'. Check the amount or edit your monthly budget in Assets.');return false}
 if((brand||emi)&&total>limit&&!confirm('This exceeds the monthly limit by '+money(round(total-limit))+'. Record this actual payment anyway?'))return false
 const previous=data.costs,short=funds().short
 let nextShort
 try{data.costs=previous.filter(r=>r!==old).concat(v);nextShort=funds().short}finally{data.costs=previous}
 if(nextShort>short&&!confirm('This payment leaves a budget shortfall of '+money(nextShort)+'. Record the actual payment?'))return false
 return true
}
function reconcile(){
 const a=data.assets,t=funds()
 form('Check account balance','<p>Calculated balance '+money(t.balance)+'</p>'+field('Current TCMOne account balance (₹)','actual','','number','min=0 step=0.01 required')+'<small>Enter the bank balance after recording today’s activity. Any difference becomes a balance adjustment and does not change revenue or profit.</small>',v=>Object.assign(a,{actual:v.actual,asof:today,offset:round(Number(v.actual)-t.net)}))
}
function assets(){
 const a=data.assets,t=funds(),dayRows=data.costs.filter(r=>r.date===spendDay),paid=data.payroll.filter(r=>r.date===spendDay),month=spendDay.slice(0,7),monthly=data.costs.filter(r=>r.date.startsWith(month)),total=sum(monthly)
 const card=(name,amount)=>box('<small>'+name+'</small><b>'+money(amount)+'</b>')
 const groups=[...new Set(monthly.map(x=>x.ref))].map(n=>[n,sum(monthly.filter(x=>x.ref===n))]).sort((a,b)=>b[1]-a[1])
 return '<div class=stack>'+headingRow('TCMOne account',btn('Add kharcha','dailyView()','outline')+btn('Check balance','reconcile()','outline')+btn('Edit budget','configure()','primary'))+'<div class=accounts>'+card('Calculated balance',t.balance)+card('TCMOne marketing',t.buckets[4].held)+card('Emergency fund',t.buckets[3].held)+card('Unallocated',t.free)+'</div><div class=notice>'+(a.asof?'Last balance entered '+money(a.actual)+' on '+esc(a.asof)+' · Adjustment '+money(a.offset):'Based only on recorded fees, payouts and expenses. Enter your bank balance to reconcile.')+'<br>Recorded net cash '+money(t.net)+(a.note?' · Planned for '+esc(a.note):'')+(t.short?'<p class=danger>Shortfall against targets '+money(t.short)+'</p>':'')+'<small>Planning only. No money is transferred or locked at your bank.</small></div>'+budgetCard(t)+'<div class=grid>'+box(headingRow('Daily spending',btn(icon(8)+'Add expense','entry(2)','primary'))+'<div class="flex spread">'+field('Select date','day',spendDay,'date','max='+today+' onchange="if(this.value&&this.value<=today)spendDay=this.value;render()"')+btn('Today','spendDay=today;render()','link')+'</div><p class=sub>Expenses '+money(sum(dayRows))+' · Salary paid '+money(sum(paid))+'</p><h2>Total outflow '+money(sum(dayRows)+sum(paid))+'</h2>'+(join([...dayRows,...paid].map(r=>row(esc(r.ref)+'<small>'+esc(r.note)+'</small>',act(()=>entry(paid.includes(r)?1:2,r)),money(r.amount))))||empty('No spending recorded for this day.')))+box(headingRow('Expenses by category')+'<small>'+fmt(spendDay,{month:'long',year:'numeric'})+' · Excludes payroll</small><h1>'+money(total)+'</h1><div class=spending>'+(join(groups.map(([n,v])=>'<div><div class="flex spread"><span>'+esc(n)+'</span><b>'+money(v)+'</b></div><div class=bar><i style="width:'+100*v/(total||1)+'%"></i></div></div>'))||empty('No expenses this month.'))+'</div>')+'</div></div>'
}
const packed=bytes=>btoa(Array.from(bytes,c=>String.fromCharCode(c)).join('')),unpack=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0))
async function derive(email,pass,salt){
 const base=await crypto.subtle.importKey('raw',enc.encode(email.trim().toLowerCase()+'\n'+pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:1000000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function unseal(k,b){return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))}
async function persist(json){
 const iv=crypto.getRandomValues(new Uint8Array(12)),bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},sessionKey,enc.encode(json))
 if(localStorage.getItem(key)!==raw)throw Error('Conflict')
 const result=packed(new Uint8Array([...iv,...new Uint8Array(bytes)]));localStorage.setItem(key,result);raw=result
}
async function lockApp(){document.body.style.visibility='hidden';await writes;await chain;await cloud.queue;location.reload()}
let timer
// Keep authenticated records in memory on this tab; never store passwords or session keys.
const IDLE_LOCK_MS=4*60*60*1000;
function activity(){if(sessionKey){clearTimeout(timer);timer=setTimeout(lockApp,IDLE_LOCK_MS)}}
function migrate(x){
 for(let b of x.b)if(b.name==='Data Analysis · Evening'&&b.time==='20:00'&&b.end==='21:00'){b.time='21:00';b.end='22:00'}
 return x
}
async function unlock(email,password,bytes){
 const k=await derive(email,password,bytes.slice(0,16))
 defaultPlan=JSON.parse(dec.decode(await unseal(k,unpack('OBqg30gDDN0vBzZaDdhVnHaTHlAlcTIuev31I3gcoKKv8tsg4g1PZav50rhdoH58Lhk20uK7ntpWq60nq0lWgr58xsKWQyae9X4M9PR82uRxvy8WpepOW7zevNnCZg=='))))
 const initial=await decodeBook(new Blob([await unseal(k,bytes.slice(16))]))
 raw=localStorage.getItem(key)
 const legacy='tcmone-manager-v1',old=localStorage.getItem(legacy)
 if(raw)data=JSON.parse(dec.decode(await unseal(k,unpack(raw))))
 else if(old){data=JSON.parse(old);normalize();data=mergeRecords(initial).draft}
 else data=initial
 migrate(data);normalize();sessionKey=k;cloud.id=dec.decode(await unseal(k,unpack('6sV9ZYFOQM1yWH6z/6HibTurn5zOBXvkyGIuXTrIfhHAm38yZzlPRJ5ShlK/+PSQw31GSsVNKlxEpCuD2QMnnjnZcRChgeDw')))
 if(!raw)await persist(JSON.stringify(data))
 if(old&&!localStorage.getItem(legacy+'-before-merge'))localStorage.removeItem(legacy)
 if(old&&localStorage.getItem(legacy+'-before-merge')){
 const backup=localStorage.getItem(legacy+'-before-merge'),iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(backup))
 localStorage.setItem(key+'-legacy-backup',packed(new Uint8Array([...iv,...new Uint8Array(cipher)])))
 localStorage.removeItem(legacy+'-before-merge');localStorage.removeItem(legacy)
 }
}
if(location.hash)history.replaceState(null,'',location.pathname+location.search)
document.querySelector('#sign').onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,button=f.querySelector('button'),error=document.getElementById('error')
 button.disabled=true;button.textContent='Unlocking…';error.textContent=''
 try{
 const res=await fetch('records.bin?v=assets1',{cache:'no-store'})
 if(!res.ok)throw Error('Download failed')
 await unlock(f.elements.email.value,f.elements.password.value,new Uint8Array(await res.arrayBuffer()))
 f.reset();render();if(localStorage.getItem('tcm-sheets-client'))loadIdentity().catch(()=>{});document.getElementById('gate').hidden=true;document.body.classList.remove('locked');activity()
 }catch(err){sessionKey=null;data=null;error.textContent=err.name==='OperationError'?'Unable to unlock. Check your email and password.':'Could not load records. Check your connection and browser storage.'}
 finally{button.disabled=false;button.textContent='Unlock dashboard'}
}
for(const event of ['pointerdown','keydown','scroll'])addEventListener(event,activity)
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
addEventListener('beforeunload',e=>{if(saving||cloud.pending){e.preventDefault();e.returnValue=''}})

const cloud={id:'',token:'',expiry:0,head:null,safeMode:false,pending:0,queue:Promise.resolve(),issue:'',label(){return this.issue|| (this.pending?'Saving to Google Sheets…':this.head&&Date.now()<this.expiry?(handle?'Excel + Google Sheets · Synced':'Google Sheets · Synced'):this.safeMode&&this.token&&Date.now()<this.expiry?'Google Sheet · Safe import mode':handle?'Excel connected · Google Sheets off':'Local only · Connect Google Sheets')}}
function showSync(msg=''){
 cloud.issue=msg
 const el=document.getElementById('cloudState')
 if(el)el.textContent=cloud.label()
}
function cloudPanel(){
 const client=localStorage.getItem('tcm-sheets-client')||''
 return box(headingRow('Google Sheets',link('https://docs.google.com/spreadsheets/d/'+cloud.id+'/edit','Open sheet'))+
 '<p class=sub>Sign in with the Google account that owns the workbook. Sync runs while this tab is open and authorized. Google authorization can expire separately; reconnect Google without signing out of the dashboard. The dashboard locks after 4 hours of inactivity.</p><br>'+
 (cloud.token&&Date.now()<cloud.expiry?btn('Disconnect','disconnectCloud()','outline')+(cloud.safeMode?btn('Reconcile full sync','connectCloud()','primary'):''):btn('Connect Google','connectCloud()','primary'))+
 '<details '+(!client?'open':'')+'><summary style="margin:16px 0;cursor:pointer">Google setup</summary><p class=muted>Enable Google Sheets API, configure OAuth consent and add your account as a test user if required. Create a Web application client ID with this authorized JavaScript origin. <a href="https://developers.google.com/workspace/sheets/api/quickstart/js" target=_blank rel=noopener>Google setup guide</a></p><p style="overflow-wrap:anywhere">'+esc(location.origin)+'</p>'+field('Web client ID (public ID only)','googleClient',client,'text','id=googleClient placeholder="…apps.googleusercontent.com"')+'<br>'+btn('Save client ID','saveClient()','outline')+'<small>Never enter a client secret. Store the same public client ID on each device. Google authorization permits access to spreadsheets. This app uses only the linked workbook.</small></details>')+'<br>'
}
function saveClient(){
 const v=document.getElementById('googleClient').value.trim()
 if(!/^[0-9]+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(v))return alert('Enter a valid Google Web OAuth client ID.')
 localStorage.setItem('tcm-sheets-client',v);disconnectCloud();loadIdentity().catch(()=>showSync('Google sign-in unavailable'))
}
function disconnectCloud(){
 cloud.token='';cloud.head=null;cloud.safeMode=false;cloud.expiry=0;if(official.source==='sheet'){official.source='';official.events=[];official.from='';official.to='';official.issue=''}showSync();if(page===7)render()
}
function loadIdentity(){
 if(window.google?.accounts?.oauth2)return Promise.resolve()
 return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='https://accounts.google.com/gsi/client';el.onload=resolve;el.onerror=reject;document.head.append(el)})
}
function connectCloud(){
 const client_id=localStorage.getItem('tcm-sheets-client')
 if(!client_id)return alert('Save a Web client ID in Google setup first.')
 if(!window.google?.accounts?.oauth2){loadIdentity().then(()=>showSync('Ready · Click Connect Google again')).catch(()=>showSync('Could not load Google sign-in'));return}
 google.accounts.oauth2.initTokenClient({client_id,scope:'https://www.googleapis.com/auth/spreadsheets',include_granted_scopes:false,
 error_callback:()=>showSync('Sign-in cancelled · Local only'),callback:async r=>{
 if(!r.access_token)return showSync('Google authorization required')
 cloud.token=r.access_token;cloud.head=null;cloud.safeMode=false;cloud.expiry=Date.now()+(Number(r.expires_in)-60)*1000
 try{showSync('Checking spreadsheet…');const local=tables(),remote=await readCloud()
 if(!sameRows(local,tables()))throw Error('Local data changed. Reconnect.')
 await refreshSheetCalendar();
 if(sameRows(local,remote.rows)){cloud.head=remote;showSync();render()}
 else chooseVersion(remote)
 }catch(err){pauseSync(err)}
 }}).requestAccessToken()
}
function pauseSync(err){
 disconnectCloud();showSync('Sync paused · '+(err?.message||'Reconnect Google')+' · Saved locally')
}
async function sheetAPI(path,body){
 if(!cloud.token||Date.now()>=cloud.expiry)throw Error('Reconnect Google')
 const res=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+cloud.id+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+cloud.token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'})
 if(!res.ok)throw Error('Google Sheets '+res.status+' · Check account and permissions')
 return res.json()
}
const tabNames=Object.keys(schema)
function canonical(rows){return JSON.stringify(rows.map((a,i)=>[0,10,11].includes(i)?[]:(i===2?[...a].sort((x,y)=>String(x[0]).localeCompare(String(y[0]))):a).map(r=>schema[tabNames[i]].split('|').map((_,j)=>i===2&&j>=9&&j<=11||i===13&&(j===6||j===7||j>=11)?'':String(r[j]??'')))))}
const sameRows=(a,b)=>canonical(a)===canonical(b)
async function readCloud(){
 const q=new URLSearchParams({valueRenderOption:'UNFORMATTED_VALUE',dateTimeRenderOption:'SERIAL_NUMBER'})
 for(const n of tabNames)q.append('ranges',"'"+n+"'!A:"+String.fromCharCode(64+schema[n].split('|').length))
 const result=await sheetAPI('/values:batchGet?'+q)
 let rows=result.valueRanges.map(({values},i)=>{
 const n=tabNames[i],h=schema[n].split('|')
 if(!values||values[0].join('|')!==schema[n])throw Error('Check columns in '+n)
 return values.slice(1).map(r=>h.map((_,j)=>{
 let v=r[j]??''
 if(typeof v==='number'&&['Date','Due date','Enrolled','Due','From','Through','Checked on','Received date','Follow-up','Converted date'].includes(h[j]))v=add('1899-12-30',Math.round(v))
 if(typeof v==='number'&&['Start time','End time'].includes(h[j]))v=new Date(Math.round(v*1440)*60000).toISOString().slice(11,16)
 return String(v)
 }))
 })
 let parsed=fromRows(structuredClone(rows))
 return {rows,parsed}
}
function importMissing(remote){
 const n=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
 const draft=structuredClone(data), studentMap=new Map(), notes=[];
 let batches=0,students=0,leads=0;
 for(const b of remote.parsed.b){
  let local=draft.b.find(x=>n(x.name)===n(b.name));
  if(!local){local={...structuredClone(b),students:[]};draft.b.push(local);batches++}
  for(const st of b.students){
   const matches=draft.b.flatMap(x=>x.students).filter(x=>x.id===st.id||n(x.name)===n(st.name));
   if(matches.length===1){studentMap.set(st.id,matches[0].id);continue}
   if(matches.length>1){notes.push('Duplicate student name: '+st.name);continue}
   local.students.push(structuredClone(st));studentMap.set(st.id,st.id);students++;
   for(const receipt of remote.parsed.receipts.filter(r=>r.ref===st.id))draft.receipts.push(structuredClone(receipt))
  }
 }
 for(const l of remote.parsed.leads||[]){
  if(draft.leads.some(x=>x.id===l.id||x.phone===l.phone))continue;
  const student=l.student?studentMap.get(l.student):'';
  if(l.student&&(!student||draft.leads.some(x=>x.student===student))){notes.push('One converted lead requires manual review');continue}
  draft.leads.push({...structuredClone(l),student});leads++
 }
 return {draft,batches,students,leads,notes}
}
function chooseVersion(remote){
 const snapshot=tables(),a=remote.parsed
 showSync('Different records · Choose a version')
 form('Choose a version','<p>Google Sheets and this browser differ. Compare both before replacing either copy.</p><p>Google Sheets · '+a.b.flatMap(b=>b.students).length+' students · '+money(sum(a.receipts))+' received · '+money(sum(a.costs))+' spent</p><p>This browser · '+people().length+' students · '+money(sum(data.receipts))+' received · '+money(sum(data.costs))+' spent</p><p>Leads: Google Sheets '+(a.leads||[]).length+' · This browser '+data.leads.length+'. Choosing this browser preserves unmatched leads from the sheet. To keep your existing records and import only new batches, students and leads, choose Merge missing records.</p>'+btn('Download local backup','exportBook()','outline')+select('Which records should both devices use?','choice',[['','Choose…'],['remote','Sheet replaces this browser'],['merge','Merge missing records (safe import only)'],['local','This browser replaces sheet records']],''),
 v=>{if(!v.choice||!sameRows(snapshot,tables()))return false;
 if(v.choice==='merge'){
  const result=importMissing(remote);
  if(!confirm('Import '+result.leads+' new leads, '+result.batches+' new batches and '+result.students+' new students? Existing local records stay unchanged. Google Sheet will not be overwritten.'))return false;
  if(raw)localStorage.setItem(key+'-before-cloud',raw);
  data=result.draft;current=0;period='';normalize();if(sameRows(tables(),remote.rows)){cloud.head=remote;cloud.safeMode=false;showSync()}else{cloud.head=null;cloud.safeMode=true;showSync('Missing records imported · Safe import mode')}
  if(result.notes.length)alert(result.notes.join('\n'));
  return
 }
 if(!confirm('Replace the selected destination and start sync?'))return false
 let mergedLeads=[...data.leads];
 if(v.choice==='local'){
  for(const l of remote.parsed.leads||[]){
   if(mergedLeads.some(o=>o.id===l.id||o.phone===l.phone))continue;
   if(l.student&&(!people().some(({s})=>s.id===l.student)||mergedLeads.some(o=>o.student===l.student))){alert('A remote converted lead has a different student record. Reconcile the lead before replacing the sheet.');return false}
   mergedLeads.push(l)
  }
 }
 localStorage.setItem(key+'-before-cloud',raw);cloud.head=remote;showSync()
 if(v.choice==='remote'){data=remote.parsed;current=0;period=''}else{data.leads=mergedLeads}
 })
 modal.querySelector('button[type=button]').addEventListener('click',disconnectCloud)
}
function cellValue(v){
 if(v==null||v==='')return {}
 if(typeof v==='object'&&typeof v.formula==='string')return {userEnteredValue:{formulaValue:'='+v.formula}}
 return {userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}}
}
function requestsFor(meta,old,nowRows){
 const requests=[]
 for(let i=1;i<tabNames.length;i++){
 const n=tabNames[i],p=meta.sheets.find(x=>x.properties.title===n)?.properties
 if(!p)throw Error('Missing tab '+n)
 const width=schema[n].split('|').length
 const len=Math.max(old[i].length,nowRows[i].length)
 if(!len)continue
 if(len+1>p.gridProperties.rowCount)requests.push({appendDimension:{sheetId:p.sheetId,dimension:'ROWS',length:len+1-p.gridProperties.rowCount}})
 for(let j=0;j<len;j++){
 const current=nowRows[i][j]||[],previous=old[i][j]||[]
 if(i!==2&&i!==10&&i!==11&&i!==13&&Array.from({length:width},(_,k)=>String(previous[k]??'')===String(current[k]??'')).every(Boolean))continue
 requests.push({updateCells:{start:{sheetId:p.sheetId,rowIndex:j+1,columnIndex:0},rows:[{values:Array.from({length:width},(_,k)=>cellValue(current[k]))}],fields:'userEnteredValue'}})
 }
 }
 const overview=meta.sheets.find(s=>s.properties.title==='Overview').properties.sheetId
 requests.push({updateCells:{start:{sheetId:overview,rowIndex:11,columnIndex:1},rows:[{values:[cellValue({formula:'SUMIF(Students!O2:O,"",Students!L2:L)'})]}],fields:'userEnteredValue'}})
 return requests
}
function queueCloud(){
 if(!cloud.head)return
 const snapshot=tables(),auth=cloud.token
 cloud.pending++;showSync()
 cloud.queue=cloud.queue.then(async()=>{
 if(!cloud.head||cloud.token!==auth)return
 const meta=await sheetAPI('?fields=sheets(properties(sheetId,title,gridProperties(rowCount)))')
 const fresh=await readCloud()
 if(!sameRows(fresh.rows,cloud.head.rows))throw Error('Sheet changed. Compare on reconnect')
 if(cloud.token!==auth)return
 if(!sameRows(snapshot,fresh.rows)){
 await sheetAPI(':batchUpdate',{requests:requestsFor(meta,fresh.rows,snapshot)})
 const after=await readCloud()
 if(!sameRows(snapshot,after.rows))throw Error('Verify sheet changes')
 cloud.head=after
 }
 }).catch(pauseSync).finally(()=>{cloud.pending--;showSync(cloud.issue)})
}
setInterval(async()=>{
 if(!cloud.head||cloud.pending||saving||modal.open||document.hidden)return
 const previous=cloud.head
 try{
 const currentCloud=await readCloud()
 if(previous!==cloud.head||cloud.pending||saving||modal.open||sameRows(previous.rows,currentCloud.rows))return
 if(!sameRows(tables(),previous.rows))throw Error('Local edits detected')
 cloud.head=currentCloud;data=currentCloud.parsed;current=0;period='';page=page===8?1:page;normalize();await persist(JSON.stringify(data));render()
 }catch(e){pauseSync(e)}
},60000)

let expenseScope='day',expenseCategory=''
function moreMenu(){
 modal.className='menu'
 modal.innerHTML=headingRow('More',btn(icon(15),'modal.close()','round').replace('<button','<button aria-label="Close"'))+'<div class=menulist>'+join([2,5,9,12,10,4,6,7].map(i=>btn(icon(i===13?2:i===12?5:i)+names[i],'modal.close();go('+i+')')))+btn('Sign out','lockApp()','danger')+'</div>'
 modal.showModal()
}
function dailyView(){spendDay=today;expenseScope='day';expenseCategory='';go(11)}
function quickExpense(category){spendDay=today;expenseScope='day';expenseCategory=category||'';entry(2)}
function expenseShortcuts(){return box(headingRow('Quick kharcha')+'<small>Choose a category, enter the amount and save. Today is selected automatically.</small><div class="flex wrap" style="margin-top:12px">'+join(['Food','Travel','Personal spending','Meta Ads','Software','Office supplies','Other'].map(n=>btn(esc(n),act(()=>quickExpense(n)),'outline')))+btn('Mentor payment','entry(1)','outline')+btn('Personal EMI',act(()=>quickExpense('Personal EMI')),'outline')+'</div>')}

function cashStrip(){
 const list=data.costs.filter(r=>r.date===today)
 return '<section class=cash>'+btn('<div><small>Kharcha today</small><b>'+money(sum(list))+'</b><small>'+list.length+' expenses · View details</small></div>','dailyView()','cashlink')+btn(icon(8)+'Add expense','quickExpense()','primary')+'</section>'
}
function chooseDay(d){if(!d||d>today)return;spendDay=d;expenseCategory='';render()}
function expenses(){
 const month=spendDay.slice(0,7),match=r=>expenseScope==='day'?r.date===spendDay:expenseScope==='month'?r.date.startsWith(month):true
 const rows=data.costs.filter(match).sort((a,b)=>b.date.localeCompare(a.date)),pay=data.payroll.filter(match),total=sum(rows)
 const groups=[...new Set(rows.map(r=>r.ref))].map(n=>[n,sum(rows.filter(r=>r.ref===n))]).sort((a,b)=>b[1]-a[1])
 if(!groups.some(([n])=>n===expenseCategory))expenseCategory=''
 const list=rows.filter(r=>!expenseCategory||r.ref===expenseCategory)
 const scope='<div class=seg>'+join(['day','month','all'].map((s,i)=>btn(['Daily','Monthly','All time'][i],act(()=>{expenseScope=s;expenseCategory='';render()}),expenseScope===s?'chosen':'')))+'</div>'
 const picker=expenseScope==='all'?'':'<div class="flex datepick">'+(expenseScope==='day'?'<input aria-label="Expense date" type=date value="'+spendDay+'" max="'+today+'" onchange="chooseDay(this.value)">':'<input aria-label="Expense month" type=month value="'+month+'" max="'+today.slice(0,7)+'" onchange="if(this.value)chooseDay(this.value+\'-01\')">')+btn(expenseScope==='day'?'Today':'This month','chooseDay(today)','outline')+'</div>'
 const report=box(headingRow('Where it went',expenseCategory?btn('Clear filter',"expenseCategory='';render()",'link'):'')+'<small>Select a category to see its payments.</small>'+join(groups.map(([n,v])=>btn('<div class=grow><div class="flex spread"><span>'+esc(n)+'</span><b>'+money(v)+'</b></div><div class=bar><i style="width:'+100*v/(total||1)+'%"></i></div></div>',act(()=>{expenseCategory=expenseCategory===n?'':n;render()}),'row '+(n===expenseCategory?'active':''))))+(!groups.length?empty('No expenses for this period.'):''))
 const entries=box(headingRow(esc(expenseCategory||'Expense history'),money(sum(list)))+'<small>Tap an entry to edit or remove it.</small>'+join(list.map(r=>row(esc(r.note||r.ref)+'<small>'+esc(r.ref)+' · '+esc(r.date)+'</small>',act(()=>entry(2,r)),money(r.amount),tile(5,4))))+(!list.length?empty('Add an expense to start tracking.'):''))
 return '<div class=stack>'+expenseShortcuts()+ '<div class="flex spread wrap">'+scope+picker+'</div><section class=cash><div><small>Expenses · '+rows.length+' entries</small><b>'+money(total)+'</b></div>'+btn(icon(8)+'Add expense','entry(2)','primary')+'</section><div class="notice flex spread wrap"><span>Salary paid separately <b>'+money(sum(pay))+'</b></span><span>Total outflow <b>'+money(total+sum(pay))+'</b></span>'+btn('Budget & account balance','go(12)','link')+'</div><div class=grid>'+entries+report+'</div></div>'
}


const leadStates=['New','Contacted','Interested','Demo scheduled','Follow-up','Converted','Not interested'];
let leadSource='',leadStatus='',leadQuery='';
function normalizePhone(v){
 let n=String(v||'').replace(/[\s().-]/g,'');
 if(/^\d{10}$/.test(n))n='+91'+n;
 else if(/^91\d{10}$/.test(n))n='+'+n;
 return /^\+[1-9]\d{7,14}$/.test(n)?n:''
}
function sourceMatches(l){return !leadSource||l.source===leadSource}
function linkedLeadStudent(l){return people().find(({s})=>s.id===l.student)?.s}
function leadMetrics(list){
 let converted=list.filter(l=>l.status==='Converted'&&linkedLeadStudent(l));
 let linked=new Set(converted.map(l=>l.student));
 return {newCount:list.filter(l=>within(l.received)).length,converted:converted.filter(l=>within(l.converted)).length,booked:sum(converted.filter(l=>within(l.converted)&&linkedLeadStudent(l).fee!==''),l=>net(linkedLeadStudent(l))),received:sum(data.receipts.filter(r=>linked.has(r.ref)&&within(r.date))),due:sum(converted,l=>due(linkedLeadStudent(l)))}
}
function leadCRM(){
 let sources=[...new Set(data.leads.map(l=>l.source))].sort(),base=data.leads.filter(sourceMatches),m=leadMetrics(base);
 let q=leadQuery.toLowerCase().trim();
 let list=base.filter(l=>within(l.received)&&(!leadStatus||l.status===leadStatus)&&(!q||[l.name,l.phone,l.course,l.source,l.notes].some(v=>String(v||'').toLowerCase().includes(q))));
 let card=(name,value)=>'<div class=metric><div>'+esc(name)+'<b>'+esc(value)+'</b></div></div>';
 return '<div class=stack>'+headingRow('Admissions CRM',btn('Sync leads','go(7)','outline')+btn('Add lead','leadForm()','primary'))+filterBar()+box(headingRow('Lead filters')+pair(select('Source','leadSource',[['','All sources'],...sources.map(s=>[s,s])],leadSource).replace('<select','<select onchange="leadSource=this.value;render()"'),select('Status','leadStatus',[['','All statuses'],...leadStates.map(s=>[s,s])],leadStatus).replace('<select','<select onchange="leadStatus=this.value;render()"'))+field('Search phone, name or course','leadQuery',leadQuery,'search','onchange="leadQuery=this.value;render()"')+btn('Clear filters',"leadSource='';leadStatus='';leadQuery='';period='';render()",'outline'))+
 '<div class=cards>'+card('Leads received',m.newCount)+card('Conversions',m.converted)+card('Booked fees',money(m.booked))+card('Actual collections',money(m.received))+card('Lifetime dues',money(m.due))+'</div><small>Lead counts use received dates; conversions and booked fees use conversion dates; collections use actual receipt dates. Undated payments appear only in All time. Source totals ignore status and search filters to keep accounting consistent.</small>'+
 box(headingRow('Revenue by referral source')+(join(sources.filter(s=>!leadSource||s===leadSource).map(s=>{let x=leadMetrics(data.leads.filter(l=>l.source===s));return '<div class=row><div class=grow><b>'+esc(s)+'</b><small>'+x.newCount+' leads · '+x.converted+' conversions · Booked '+money(x.booked)+'</small></div><b>'+money(x.received)+'</b></div>'}))||empty('No sources yet')))+
 box(headingRow('Leads ('+list.length+')')+(join(list.sort((a,b)=>b.received.localeCompare(a.received)).map(l=>row(esc(l.name||l.phone)+'<small>'+esc(l.phone)+' · '+esc(l.source)+' · '+esc(l.course||'Course not specified')+' · '+esc(l.received)+(l.followup?' · Follow-up '+esc(l.followup):'')+'</small>',act(()=>leadForm(l)),tag(l.status),batchIcon(1))))||empty('No matching leads')))+
 box(headingRow('Follow-ups due')+(join(base.filter(l=>l.followup&&l.followup<=today&&!['Converted','Not interested'].includes(l.status)).sort((a,b)=>a.followup.localeCompare(b.followup)).map(l=>row(esc(l.name||l.phone)+'<small>'+esc(l.source)+' · '+esc(l.followup)+'</small>',act(()=>leadForm(l)),tag(l.status))))||empty('No due follow-ups')))+'<div class=notice>Convert a lead by linking an existing student record. If not enrolled yet, create the student in Batches first. Record actual fees in Payments; referral revenue is calculated from those receipts, never entered twice.</div></div>'
}
function leadForm(l){
 let x=l||{received:today,status:'New'},opts=[['','Not linked'],...people().filter(({s})=>!data.leads.some(o=>o!==l&&o.student===s.id)).map(({s,i})=>[s.id,s.name+' · '+B()[i].name])];
 form(l?'Edit lead':'Add lead',pair(field('Phone','phone',x.phone,'tel','required'),field('Name (optional)','name',x.name))+pair(field('Source / referrer','source',x.source,'text','required'),field('Course interest','course',x.course))+pair(field('Date received','received',x.received,'date','required'),select('Status','status',leadStates.map(s=>[s,s]),x.status))+field('Next follow-up','followup',x.followup,'date')+'<label>Notes<textarea name=notes rows=3>'+esc(x.notes)+'</textarea></label>'+select('Link enrolled student','student',opts,x.student)+field('Conversion date','converted',x.converted,'date')+'<small>Link one student only. Revenue comes from that student’s receipts.</small>',v=>{
  v.phone=normalizePhone(v.phone);v.source=v.source.trim();v.name=v.name.trim();
  if(!v.phone||!v.source||data.leads.some(o=>o!==l&&o.phone===v.phone)){alert('Enter a valid, unique phone number and source.');return false}
  if(v.status==='Converted'){
   if(!v.student||!people().some(({s})=>s.id===v.student)||data.leads.some(o=>o!==l&&o.student===v.student)||!v.converted||v.converted<v.received||v.converted>today){alert('Select a unique enrolled student and valid conversion date.');return false}
  }else{v.student='';v.converted=''}
  if(l)Object.assign(l,v);else data.leads.push({...v,id:id()});
 },l&&l.status!=='Converted'?()=>{data.leads=data.leads.filter(o=>o!==l)}:null)
}

/* Official calendar read-only integration. No student details are published in the repository. */
const official={token:'',expiry:0,events:[],from:'',to:'',issue:'',loading:false,source:''};
const calendarCovers=d=>official.from<=d&&d<official.to&&((official.source==='sheet'&&cloud.token&&Date.now()<cloud.expiry)||(official.source==='live'&&official.token&&Date.now()<official.expiry));
function calendarControls(){
 let connected=calendarCovers(today),sheets=cloud.token&&Date.now()<cloud.expiry;
 return box(headingRow('Official Google Calendar',connected||sheets?btn('Refresh','refreshOfficial()','outline'):btn('Connect Sheets','go(7)','primary'))+
 '<small>'+esc(official.issue||(connected?'Read-only · Confirmed Google events · IST':'Not connected · Local schedule is an estimate.'))+'</small>'+
 (official.source==='live'?btn('Disconnect live calendar','disconnectOfficial()','link'):'<small>Connect your private Google Sheet to load its daily CalendarSync snapshot. Direct Calendar connection is optional.</small>')+btn('Connect live Calendar','connectOfficial()','link'));
}
function disconnectOfficial(){official.token='';official.source='';official.events=[];official.from='';official.to='';official.issue='';if(cloud.token&&Date.now()<cloud.expiry)refreshSheetCalendar();else render()}
function connectOfficial(){
 const client_id=localStorage.getItem('tcm-sheets-client');
 if(!client_id){go(7);alert('Save the Google Web OAuth client ID in Google setup, then connect Calendar.');return}
 if(!window.google?.accounts?.oauth2){loadIdentity().then(()=>{official.issue='Google sign-in ready · Click Connect Calendar again';render()}).catch(()=>alert('Could not load Google sign-in'));return}
 google.accounts.oauth2.initTokenClient({client_id,scope:'https://www.googleapis.com/auth/calendar.events.readonly',include_granted_scopes:false,
 error_callback:()=>{official.issue='Calendar sign-in cancelled';render()},callback:async r=>{
 if(!r.access_token){official.issue='Calendar authorization required';render();return}
 official.token=r.access_token;official.expiry=Date.now()+(Number(r.expires_in)-60)*1000;
 await refreshOfficial()
 }}).requestAccessToken();
}
function istParts(v){const t=new Date(Date.parse(v)+19800000).toISOString();return [t.slice(0,10),t.slice(11,16)]}
async function refreshOfficial(){
 if(!official.token||Date.now()>=official.expiry){if(cloud.token&&Date.now()<cloud.expiry)return refreshSheetCalendar();disconnectOfficial();return}
 if(official.loading)return;
 const auth=official.token,from=add(sel.slice(0,7)+'-01',-7),to=add(add(sel.slice(0,7)+'-01',32).slice(0,7)+'-01',7);
 official.loading=true;official.issue='Loading official class schedule…';render();
 try{
  let items=[],cursor='';
  do{
   const q=new URLSearchParams({timeMin:from+'T00:00:00+05:30',timeMax:to+'T00:00:00+05:30',singleEvents:'true',showDeleted:'false',orderBy:'startTime',timeZone:'Asia/Kolkata',maxResults:'250'});
   if(cursor)q.set('pageToken',cursor);
   const res=await fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent('thecodemunk@gmail.com')+'/events?'+q,{headers:{Authorization:'Bearer '+auth},cache:'no-store'});
   if(!res.ok)throw Error('Calendar API '+res.status+' · Check Google account, Calendar API and permissions');
   const payload=await res.json();items.push(...(payload.items||[]));cursor=payload.nextPageToken||'';
  }while(cursor);
  if(official.token!==auth)return;
  official.events=items.filter(e=>e.status==='confirmed'&&e.start?.dateTime&&e.end?.dateTime&&/TCM\s*One/i.test(e.summary||'')).map(e=>{
   const [date,time]=istParts(e.start.dateTime),[,end]=istParts(e.end.dateTime);
   return {id:e.id,date,time,end,title:e.summary,meet:e.hangoutLink||'',url:e.htmlLink||''}
  });
  official.source='live';official.from=from;official.to=to;official.issue='Updated '+clock(now().slice(11,16))+' IST · '+official.events.length+' confirmed classes';
 }catch(e){if(official.token===auth){official.from='';official.to='';official.events=[];official.issue=e.message||'Calendar sync failed'}}
 finally{official.loading=false;if(sessionKey)render()}
}
function eventRow(e){return '<div class=row>'+batchIcon(1)+'<div class=grow><b>'+esc(e.title)+'</b><small>'+fmt(e.date)+' · '+clock(e.time)+' – '+clock(e.end)+' IST</small></div><div>'+link(e.meet,'Join')+link(e.url,'Event')+'</div></div>'}
function calendarMatch(b,e){
 let n=b.name.toLowerCase(),t=e.title.toLowerCase();
 if(n.includes('ux'))return /ux design/.test(t);
 if(n.includes('usa'))return t.includes('usa batch');
 if(n.includes('group'))return t.includes('evening group batch');
 if(n.includes('ai/ml'))return t.includes('ai/ml')&&!t.includes('group');
 if(n.includes('evening'))return t.includes('data analysis')&&!t.includes('morning')&&!t.includes('usa');
 if(n==='data analysis')return t.includes('morning batch');
 return t.includes(n)
}
function officialDay(d){return official.events.filter(e=>e.date===d)}
function officialPick(d){sel=d;render();if(!calendarCovers(d)||official.from>d.slice(0,7)+'-01'||official.to<add(d.slice(0,7)+'-01',32).slice(0,7)+'-01')refreshOfficial()}
function officialSchedule(){
 let start=add(sel,-((day(sel)+6)%7));
 return box(headingRow('Official class schedule',btn('Refresh','refreshOfficial()','link'))+'<div class=week>'+join(Array.from({length:7},(_,i)=>{let d=add(start,i);return btn('<small>'+fmt(d,{weekday:'short'})+'</small>'+date(d).getUTCDate(),act(()=>officialPick(d)),d===sel?'selected':'')}))+'</div>'+headingRow(fmt(sel,{weekday:'long',day:'numeric',month:'short'}))+(officialDay(sel).map(eventRow).join('')||empty('No confirmed classes')));
}
function officialCalendar(){
 let first=sel.slice(0,8)+'01',end=new Date(Date.UTC(+sel.slice(0,4),+sel.slice(5,7),0)).getUTCDate();
 return calendarControls()+'<div class=grid>'+box(headingRow(fmt(sel,{month:'long',year:'numeric'}),'<div class=flex>'+btn('Previous',act(()=>officialPick(add(first,-1))),'outline')+btn('Today',act(()=>officialPick(today)),'link')+btn('Next',act(()=>officialPick(add(first,end))),'outline')+'</div>')+'<div class=cal>'+join('Mo Tu We Th Fr Sa Su'.split(' ').map(x=>'<small>'+x+'</small>'))+'<div></div>'.repeat((day(first)+6)%7)+join(Array.from({length:end},(_,i)=>{let d=add(first,i);return btn(i+1+'<small>'+officialDay(d).length+' live</small>',act(()=>officialPick(d)),d===sel?'selected':'')}))+'</div>')+box(headingRow(fmt(sel,{weekday:'long',day:'numeric',month:'short'}))+(officialDay(sel).map(eventRow).join('')||empty('No confirmed classes'))+taskRows(data.tasks.filter(t=>t.date===sel)))+'</div>';
}
setInterval(()=>{if(sessionKey&&(official.token&&Date.now()<official.expiry||cloud.token&&Date.now()<cloud.expiry)&&!document.hidden&&!modal.open)refreshOfficial()},300000);

async function refreshSheetCalendar(){
 if(!cloud.token||Date.now()>=cloud.expiry)return;
 if(official.source==='live'&&official.token&&Date.now()<official.expiry)return;
 const auth=cloud.token;
 try{
  const q=new URLSearchParams({valueRenderOption:'FORMATTED_VALUE'});q.append('ranges','CalendarSync!A:H');q.append('ranges','CalendarSync!J1:L2');
  const response=await sheetAPI('/values:batchGet?'+q),[events,meta]=response.valueRanges.map(v=>v.values||[]);
  if(auth!==cloud.token)return;
  if(events[0]?.join('|')!=='Event ID|Calendar title|Date IST|Start IST|End IST|Meet link|Calendar event link|Status'||meta[0]?.join('|')!=='Window start (inclusive)|Window end (exclusive)|Last successful sync UTC'||!meta[1]||!/^\d{4}-\d\d-\d\d$/.test(meta[1][0])||!/^\d{4}-\d\d-\d\d$/.test(meta[1][1])||!Number.isFinite(Date.parse(meta[1][2])))throw Error('CalendarSync headers or metadata invalid');
  const [from,to,stamp]=meta[1];if(from>=to)throw Error('CalendarSync window invalid');
  const rows=events.slice(1).filter(r=>r[0]).map(r=>{const [id,title,date,time,end,meet='',url='',status]=r;if(status!=='confirmed'||!id||!title||!/^\d{4}-\d\d-\d\d$/.test(date)||!/^\d\d:\d\d$/.test(time)||!/^\d\d:\d\d$/.test(end)||date<from||date>=to)throw Error('Invalid CalendarSync event');return {id,title,date,time,end,meet,url}});
  if(new Set(rows.map(e=>e.id)).size!==rows.length)throw Error('Duplicate CalendarSync event');
  official.source='sheet';official.events=rows;official.from=from;official.to=to;
  official.issue='Private Sheet snapshot · '+new Date(Date.parse(stamp)).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'+(Date.now()-Date.parse(stamp)>36*3600000?' · Stale, check sync task':'');
 }catch(e){if(auth===cloud.token&&official.source!=='live'){official.source='';official.from='';official.to='';official.events=[];official.issue=e.message||'Calendar Sheet read failed'}}
 finally{if(sessionKey&&!modal.open)render()}
}
let mergePolling=false;
setInterval(async()=>{
 if(!sessionKey||!cloud.safeMode||!cloud.token||Date.now()>=cloud.expiry||document.hidden||modal.open||saving||mergePolling)return;
 const auth=cloud.token;mergePolling=true;
 try{
  const remote=await readCloud();
  if(auth!==cloud.token||!cloud.safeMode||modal.open||saving)return;
  const result=importMissing(remote);
  if(result.leads||result.batches||result.students){if(raw)localStorage.setItem(key+'-before-cloud',raw);data=result.draft;normalize();await persist(JSON.stringify(data));render();}
  showSync('Google Sheet · Safe import mode'+(result.notes.length?' · Review conflicts':''));
 }catch(e){showSync('Safe import paused · '+e.message)}
 finally{mergePolling=false}
},60000);
