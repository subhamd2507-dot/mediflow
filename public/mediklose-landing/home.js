(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const bar=$('.nav'),links=all('nav a'),menu=$('#menuButton');
function menuOpen(open){
  bar.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close menu':'Menu');
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.onclick=()=>{menuOpen(!bar.classList.contains('expanded'));if(bar.classList.contains('expanded'))links[0].focus({preventScroll:true})};
document.addEventListener('click',ev=>{if(!menu.contains(ev.target))menuOpen(false)});
bar.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!bar.contains(ev.relatedTarget))menuOpen(false)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&bar.classList.contains('expanded')){menuOpen(false);menu.focus()}});
// These fictional examples live in this tab only. Never collect or send patient data.
const dialog=$('#portal'),panel=$('#panel');
const doctors=[
  ['Dr A. Sen','General medicine','Meadow Park Hospital'],
  ['Dr N. Kapoor','Orthopaedics','Meadow Park Hospital'],
  ['Dr R. Menon','General medicine','Lakeview Medical Centre'],
  ['Dr S. Iyer','Dermatology','Lakeview Medical Centre']
];
const times=['10:00 am','11:30 am','2:00 pm','4:30 pm'];
const records=[
  ['Orthopaedics','3 June','Dr N. Kapoor','Review appointment','An updated visit note and a follow-up plan.','The doctor reviewed the report from April. The follow-up plan is filed with this visit.'],
  ['General medicine','12 May','Dr A. Sen','Follow-up visit','A note on what changed since the first consultation.','The doctor reviewed the reports requested in March and updated the consultation summary.'],
  ['Orthopaedics','8 April','Dr N. Kapoor','Specialist visit','The specialist’s notes and a copy of the report you brought.','The doctor reviewed the report you brought to the visit. The original was returned to you.'],
  ['General medicine','6 March','Dr A. Sen','First consultation','Your consultation summary and a list of reports to bring to the next visit.','The doctor recorded your reason for visiting and requested your earlier reports for the next appointment.']
];
let current=21;
const details=d=>'<b>'+d[0]+'</b><small>'+d[1]+' · '+d[2]+'</small>';
const button=(name,target,skin='dark')=>'<button class="pill '+skin+'" data-open="'+target+'">'+name+'</button>';
function openPanel(title,body){
  panel.innerHTML='<h2 id="modalHeading" tabindex="-1">'+title+'</h2>'+body;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#modalHeading').focus({preventScroll:true})
}
function find(group){
  openPanel('Sample doctor profiles','<label>Filter by '+(group||'hospital or specialty')+'<select id="filter"><option>All doctors</option>'+
    [...new Set(doctors.flatMap(d=>group==="hospital"?[d[2]]:group==="department"?[d[1]]:d.slice(1)))].map(t=>'<option>'+t+'</option>').join('')+
    '</select></label><div id="results"></div>');
  const filter=$('#filter');
  filter.onchange=()=>{
    $('#results').innerHTML=doctors.map((d,i)=>filter.selectedIndex===0||d.includes(filter.value)?
      '<button class="row" data-profile="'+i+'">'+details(d)+'</button>':'').join('')
  };
  filter.onchange()
}
function updateQueue(){
  all('[data-current]').forEach(b=>{
    if(b.textContent!==String(current)){
      b.textContent=current;
      if(!document.documentElement.classList.contains('paused'))b.animate([{transform:'translateY(10px)',opacity:.25},{transform:'none',opacity:1}],{duration:340});
    }
  });
  all('[data-ahead]').forEach(p=>p.textContent=['2 patients ahead of you','1 patient ahead of you','You’re next in line','It’s your turn'][current-21]);
  all('[data-advance]').forEach(btn=>btn.textContent=current===24?'Restart demo':'Call next token')
}
function pastVisits(){
  openPanel('Sample medical records','<p>Select a past visit to view the sample summary.</p>'+
    records.map(([name,date,doctor],i)=>'<button class="row" data-record="'+i+'"><b>'+name+'</b><small>'+date+' · '+doctor+'</small></button>').join(''))
}
function record(i){
  const [name,date,doctor,subject,,note]=records[i];
  openPanel(name,'<p>Sample record · '+date+' · '+doctor+'</p><div class="visit-note"><b>'+subject+'</b><p>'+note+'</p><b>Prescriptions</b><p>No prescriptions attached to this sample.</p></div>'+button('All sample records','records'))
}

const guides=[
 ['Keep your appointment slip or OPD token ready on your phone.','Check the hospital’s instructions for any ID, referral or registration documents.','Bring relevant reports, recent prescriptions and a short list of questions.'],
 ['Your token is the number assigned to your visit.','“Now serving” is the number the doctor is calling. Try the queue demo to see the count change.','Check the department and room on your slip. Ask the desk if you miss your turn.'],
 ['Open your last visit and read the follow-up note.','Collect any reports the doctor asked you to bring.','Write down what has changed and what you want to ask at the next visit.'],
 ['Log in and choose Medical records.','Find the date or department of the visit you want.','Open that visit to read the consultation summary and check for any attachments.'],
 ['Show your appointment slip to the OPD reception team.','Ask where to check in and which room will call your token.','If your phone is unavailable, ask the desk to help locate your booking.']
];
function guide(id){
  const title=$('[data-guide="'+id+'"] strong').textContent;
  openPanel(title,'<ol class="instructions">'+guides[id].map(g=>'<li>'+g+'</li>').join('')+'</ol>'+
    ([1,3].includes(id)?'<button class="pill dark" id="jump">'+(id===1?'See queue example':'See sample records')+'</button>':'')+
    button('Close guide','back','outline'));
  const jump=$('#jump');
  if(jump)jump.onclick=()=>{dialog.close();location.hash=id===1?'queue-demo':'history'}
}
function profile(id){
  const [name,specialty,hospital]=doctors[id];
  openPanel(name,'<div class="preview-profile"><img src="/mediklose-landing/assets/person'+id+'.webp" alt=""><div><b>'+specialty+'</b><p>'+hospital+'</p></div></div><p>Sample appointment times</p><div class="slots">'+times.map(t=>'<span>'+t+'</span>').join('')+'</div><a class="pill dark" href="/login">Log in to book</a>'+button('All sample doctors','find','outline'))
}
const views={back:()=>dialog.close(),find:()=>find(),records:pastVisits};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const data=btn.dataset;
  if(data.open)views[data.open]();
  if('advance' in data){current=current===24?21:current+1;updateQueue()}
  if('record' in data)record(+data.record);
  if('profile' in data)profile(+data.profile);
  if('guide' in data)guide(+data.guide);
  if('browse' in data)find(data.browse)
});
document.addEventListener('sampledate',ev=>{
  const id=3-ev.detail,[,date,doctor,subject,note]=records[id];
  $('#noteBy').textContent=doctor+' · '+date;
  $('#noteTitle').textContent=subject;
  $('#noteText').textContent=note;
  $('#notepic').src='/mediklose-landing/assets/person'+doctors.findIndex(d=>d[0]===doctor)+'.webp';
  $('#note button').dataset.record=id;
});
$('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})
})();
