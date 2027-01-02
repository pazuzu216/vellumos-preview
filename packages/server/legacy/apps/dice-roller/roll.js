// Local rolls only. Do not publish these as TSim results.
window.rollLocalDice = function(expression) {
  const input=expression.trim().replace(/\s/g,'').toLowerCase().replaceAll('t','d');
  if(input.length>100 || !/^[+-]?(?:\d{0,3}d\d{1,5}|\d{1,6})(?:[+-](?:\d{0,3}d\d{1,5}|\d{1,6}))*$/.test(input))
    throw new Error('Use dice and modifiers, e.g. 2d6+3.');
  const diceRolls=[];
  const sample=new Uint32Array(1);
  let total=0;
  for(const [,sign,value] of input.matchAll(/([+-]?)([^+-]+)/g)){
    const factor=sign==='-'?-1:1;
    if(!value.includes('d')){total+=factor*Number(value);continue}
    const [count,sides]=value.split('d');
    const n=Number(count||1),faces=Number(sides);
    if(!n||n+diceRolls.length>100||faces<2)throw new Error('Use up to 100 dice with 2 or more sides.');
    const limit=2**32-(2**32%faces);
    for(let i=0;i<n;i++){
      do crypto.getRandomValues(sample);while(sample[0]>=limit);
      const die=1+sample[0]%faces;
      diceRolls.push(die);
      total+=factor*die;
    }
  }
  if(!diceRolls.length)throw new Error('Include at least one die.');
  return {success:true,total,diceRolls,calculation:input+' = '+total};
};
