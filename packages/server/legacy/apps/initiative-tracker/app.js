'use strict';
const get=id=>document.getElementById(id);
const key='vellumos:initiative:v1:'+location.pathname+':'+(new URLSearchParams(location.search).get('room')||'local');
const empty=()=>({entries:[],active:null,round:1,order:-1});
let state=empty();
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
const current=()=>state.entries.findIndex(x=>x.id===state.active);
function render(){
  const entries=state.entries;
  entries.sort((a,b)=>state.order*(a.score-b.score)||a.serial-b.serial);
  get('order').value=state.order;
  get('round').textContent='Round '+state.round;
  const i=current();
  get('next').disabled=get('clear').disabled=!entries.length;
  get('next').textContent=i<0?'Start':'Next turn';
  get('prev').disabled=i<0||(i===0&&state.round===1);
  const status=document.querySelector('output');
  status.textContent=i<0?(entries.length?'First: '+entries[0].name:'No participants'):
    'Turn: '+entries[i].name+'   /   Next: '+entries[(i+1)%entries.length].name;
  const list=document.querySelector('ol');
  list.replaceChildren();
  entries.forEach((entry,index)=>{
    const row=document.createElement('li');
    row.setAttribute('aria-current',String(index===i));
    const select=document.createElement('button');
    select.textContent=entry.name;
    select.title='Set active turn';
    select.onclick=()=>{state.active=entry.id;render()};
    const score=document.createElement('input');
    score.type='number';score.step='any';score.value=entry.score;
    score.setAttribute('aria-label','Initiative: '+entry.name);
    score.onchange=()=>{
      if(Number.isFinite(score.valueAsNumber))entry.score=score.valueAsNumber;
      render();
    };
    const remove=document.createElement('button');
    remove.textContent='\u00d7';remove.title='Remove '+entry.name;
    remove.onclick=()=>{
      entries.splice(index,1);
      if(!entries.length)state=empty();
      else if(index===i){
        if(index===entries.length)state.round++;
        state.active=entries[index%entries.length].id;
      }
      render();
    };
    row.append(select,score,remove);list.append(row);
  });
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{status.textContent+=' (not saved)'}
}
function add(){
  const name=get('name').value.trim(),score=get('score').valueAsNumber;
  if(!name)return get('name').focus();
  if(!Number.isFinite(score))return get('score').focus();
  const serial=state.entries.reduce((n,x)=>Math.max(n,x.serial),0)+1;
  state.entries.push({id:serial,serial,name,score});
  get('score').value=get('name').value='';
  get('name').focus();render();
}
get('add').onclick=add;
for(const id of ['name','score'])get(id).onkeydown=e=>{if(e.key==='Enter')add()};
get('order').onchange=e=>{state.order=Number(e.target.value);render()};
function advance(step){
  const n=state.entries.length;
  let index=current()+step;
  if(index===n){index=0;state.round++}
  if(index<0){index=n-1;state.round--}
  state.active=state.entries[index].id;render();
}
get('next').onclick=()=>advance(1);
get('prev').onclick=()=>advance(-1);
get('clear').onclick=()=>{if(confirm('Clear the encounter and reset rounds?')){state=empty();render()}};
render();
