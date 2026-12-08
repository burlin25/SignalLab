export const scenarios=[
  {name:'Checkout button',title:'Ship the new checkout button?',description:'An online retailer tested a more visible checkout button. The goal is to turn more store visits into completed orders.',counts:[10000,800,10000,960],traffic:240000,value:42,minimum:.005,unit:'Visitors'},
  {name:'Email subject line',title:'Use the new subject line?',description:'A marketing team tested a shorter subject line for its weekly newsletter. The conversion is a click through to the featured offer.',counts:[1800,119,1800,135],traffic:94000,value:3,minimum:.005,unit:'Recipients'},
  {name:'Pricing page',title:'Roll out the new pricing page?',description:'A software company simplified its pricing page to encourage trial signups. The team needs enough extra signups to justify maintaining the redesign.',counts:[200000,10000,200000,10400],traffic:600000,value:25,minimum:.005,unit:'Visitors'},
  {name:'Custom experiment',title:'Your experiment',description:'Enter your observed counts and assumptions, then make your call.',counts:[10000,800,10000,960],traffic:240000,value:42,minimum:.005,unit:'Visitors'}
];
export function validateExperiment({name,counts,minimumPoints,traffic,value}) {
  const errors={};
  if(typeof name!=='string'||!name.trim()||name.trim().length>120)errors['custom-name']='Enter a name of 1–120 characters.';
  for(let i=0;i<2;i++){
    const n=counts[2*i],k=counts[2*i+1];
    if(!Number.isSafeInteger(n)||n<=0)errors['n'+i]='Enter a positive whole count within the safe number range.';
    if(!Number.isSafeInteger(k)||k<0||k>n)errors['k'+i]='Enter a whole conversion count from zero to the visitor count.';
  }
  if(!Number.isFinite(minimumPoints)||minimumPoints<0)errors['custom-minimum']='Enter a finite, nonnegative lift in percentage points.';
  if(!Number.isSafeInteger(traffic)||traffic<0)errors['custom-traffic']='Enter a nonnegative whole annual visitor count.';
  if(!Number.isFinite(value)||value<0)errors['custom-value']='Enter a finite, nonnegative USD value.';
  if(Number.isFinite(value)&&Number.isFinite(traffic)&&!Number.isFinite(value*traffic))errors['custom-value']='These assumptions are too large to calculate annual impact.';
  return {errors,config:Object.keys(errors).length?null:{name:name.trim(),counts:[...counts],minimum:minimumPoints/100,traffic,value}};
}
export function scaleCounts(counts,multiplier){
  if(!Number.isInteger(multiplier)||multiplier<1||multiplier>10)return null;
  const scaled=counts.map(n=>n*multiplier);
  return scaled.every(Number.isSafeInteger)?scaled:null;
}
