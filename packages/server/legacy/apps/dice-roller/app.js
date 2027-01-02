const get=s=>document.querySelector(s);
const input=get('input'),form=get('form');
for(const n of [4,6,8,10,12,20,100]){
  const button=document.createElement('button');
  button.textContent='d'+n;
  button.onclick=()=>{input.value=button.textContent;roll()};
  get('nav').append(button);
}
get('#clear').onclick=()=>get('ol').replaceChildren();
const submit=form.querySelector('button');
submit.type='button';
submit.onclick=roll;
input.onkeydown=event=>{
  if(event.key==='Enter'){event.preventDefault();roll()}
};
function roll(){
  try{
    const {total,calculation,diceRolls}=rollLocalDice(input.value);
    get('output').value=total;
    get('p').textContent=diceRolls.join(', ');
    const row=document.createElement('li');
    row.textContent=calculation+'   ['+diceRolls.join(', ')+']';
    get('ol').prepend(row);
    if(get('ol').children.length>50)get('ol').lastChild.remove();
  }catch(error){get('output').value='-';get('p').textContent=error.message}
};
