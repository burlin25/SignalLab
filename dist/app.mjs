import {analyze,valid} from './stats.mjs';

import {scenarios,validateExperiment,scaleCounts} from './experiment.mjs';
const decisions=['Launch B','Keep Testing','Stay With A'];
const $=id=>document.getElementById(id);
const pct=x=>(x*100).toFixed(2)+'%';
const points=x=>(x*100).toFixed(2)+' pp';
const signed=(x,format)=> (x>0?'+':'')+format(x);
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const form=$('experiment');
const scale=$('scale');
let index=0;

let submitted=null;

$('scenarios').innerHTML=scenarios.map((s,i)=>`<button type="button" data-index="${i}"><b>0${i+1}</b> ${s.name}</button>`).join('');
$('choices').insertAdjacentHTML('beforeend',decisions.map((d,i)=>`<label class="option"><input type="radio" name="decision" value="${i}"> ${d}</label>`).join(''));

function reset(next) {
  index=next;
  const s=scenarios[index];
  $('custom-fields').hidden=index!==3;
  for(const id of ['custom-name','custom-minimum','custom-traffic','custom-value'])$(id).disabled=index!==3;
  submitted=null;
  form.reset();
  scale.value=1;
  $('custom-name').value='Your experiment';$('custom-minimum').value=s.minimum*100;$('custom-traffic').value=s.traffic;$('custom-value').value=s.value;
  $('results').hidden=true;
  $('hint').textContent='The analysis unlocks after you make a decision.';
  $('scenario-number').textContent=index===3?'CUSTOM EXPERIMENT':`CASE 0${index+1} / 03`;
  $('scenario-title').textContent=s.title;
  $('description').textContent=s.description;
  $('assumptions').innerHTML=`<div><dt>Value / conversion</dt><dd>${money.format(s.value)}</dd></div><div><dt>Annual traffic</dt><dd>${s.traffic.toLocaleString('en-US')}</dd></div><div><dt>Minimum lift</dt><dd>${points(s.minimum)}</dd></div>`;
  $('variants').innerHTML=['A','B'].map((letter,i)=>`<section class="variant" aria-label="Version ${letter}"><div class="variant-head"><span class="letter">${letter}</span><div><strong>Version ${letter}</strong><span>${i?'Challenger':'Control'}</span></div><output class="rate" id="rate${i}" aria-label="Version ${letter} conversion rate"></output></div><div class="fields"><label>${s.unit}<input id="n${i}" type="number" min="1" step="1" required aria-describedby="n${i}-error" value="${s.counts[2*i]}"><span class="field-error" id="n${i}-error" hidden></span></label><label>Conversions<input id="k${i}" type="number" min="0" step="1" required aria-describedby="k${i}-error" value="${s.counts[2*i+1]}"><span class="field-error" id="k${i}-error" hidden></span></label></div></section>`).join('');
  for (const button of $('scenarios').children) button.setAttribute('aria-pressed',String(Number(button.dataset.index)===index));
  update();
}

function plot(id,rows,zero,format,threshold=null) {
  const values=rows.flatMap(row=>row.slice(1));
  if(zero) values.push(0);
  if(threshold !== null) values.push(threshold);
  const min=Math.min(...values), max=Math.max(...values);
  const spread=max-min || .001;
  const x=v=>53+((v-min)/spread)*246;
  const height=rows.length*35+30;
  const thresholdLabel=threshold === null ? '' : ` Minimum worthwhile lift ${format(threshold)}.`;
  const label=rows.map(([name,p,l,h])=>`${name} ${format(p)}, interval ${format(l)} to ${format(h)}`).join('. ')+thresholdLabel;
  $(id).innerHTML=`<svg viewBox="0 0 350 ${height}" role="img" aria-label="${label}" font-family="system-ui" font-size="11" fill="#546270">
    ${zero?`<line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${height-23}" stroke="#8493a5" stroke-dasharray="3 3"/><text x="${x(0)}" y="${height-5}" text-anchor="middle">0 pp</text>`:''}
    ${threshold !== null?`<line x1="${x(threshold)}" x2="${x(threshold)}" y1="0" y2="${height-23}" stroke="#b66a2b" stroke-dasharray="4 3"/><text x="${x(threshold)}" y="${height-5}" text-anchor="middle">${format(threshold)} target</text>`:''}
    ${rows.map(([name,p,l,h],i)=>{
      const y=18+i*35, color=i===0&&!zero?'#617183':'#2452ae';
      return `<text x="0" y="${y+4}">${name}</text><line x1="${x(l)}" x2="${x(h)}" y1="${y}" y2="${y}" stroke="${color}" stroke-width="2"/>${[l,h].map(v=>`<path d="M${x(v)} ${y-5}v10" stroke="${color}"/>`).join('')}<circle cx="${x(p)}" cy="${y}" r="4.5" fill="${color}"/><text x="350" y="${y+4}" text-anchor="end">${format(p)}</text>`;
    }).join('')}
    </svg><p>${label}</p>`;
}

function update() {
  const example=scenarios[index];
  const observed=['n0','k0','n1','k1'].map(id=>$(id).valueAsNumber);
  const custom=index===3;
  const {errors,config}=validateExperiment({name:custom?$('custom-name').value:example.name,counts:observed,
    minimumPoints:custom?$('custom-minimum').valueAsNumber:example.minimum*100,
    traffic:custom?$('custom-traffic').valueAsNumber:example.traffic,value:custom?$('custom-value').valueAsNumber:example.value});
  const counts=scaleCounts(observed,Number(scale.value));
  const s=config;
  const analysis=s&&counts?analyze(...counts,s.minimum):null;
  for(const id of ['n0','k0','n1','k1','custom-name','custom-minimum','custom-traffic','custom-value']){
    $(id).setAttribute('aria-invalid',String(Boolean(errors[id])));
    $(id+'-error').textContent=errors[id]||'';$(id+'-error').hidden=!errors[id];
  }
  for(let i=0;i<2;i++)$('rate'+i).textContent=valid(observed[2*i],observed[2*i+1])?pct(observed[2*i+1]/observed[2*i]):'—';
  if(custom)$('scenario-title').textContent=$('custom-name').value.trim()||'Your experiment';
  $('assumptions').innerHTML=s?`<div><dt>Value / conversion</dt><dd>${money.format(s.value)}</dd></div><div><dt>Annual traffic</dt><dd>${s.traffic.toLocaleString('en-US')}</dd></div><div><dt>Minimum lift</dt><dd>${points(s.minimum)}</dd></div>`:'';
  $('error').hidden=Boolean(analysis);
  $('error').textContent=counts?'Check the highlighted fields before analyzing.':'Scaled counts exceed the safe number range. Reduce the multiplier or observed counts.';
  $('submit').disabled=!analysis || !form.elements.decision.value;
  $('results').hidden=submitted===null || !analysis;
  $('multiple').textContent=scale.value+'×';
  $('sample-context').textContent=Number(scale.value)===1?'Analysis uses your observed counts.':`Hypothetical ${scale.value}× sample: A ${counts?.[1].toLocaleString()} / ${counts?.[0].toLocaleString()}, B ${counts?.[3].toLocaleString()} / ${counts?.[2].toLocaleString()} conversions / visitors. Observed input fields are unchanged.`;
  if($('results').hidden) return;
  const {a,b,lift,relative,lo,hi,p,choice,weak,ranges}=analysis;
  const same=submitted===choice;
  $('verdict').textContent=same?'Your call is supported':submitted===1?'Your call is reasonable but cautious':'Your call is unsupported by the decision rule';
  $('result-title').textContent=decisions[choice];
  const evidence=weak?'Expected or observed outcome counts are below five. The normal approximation can be unreliable, so gather more data.':
    hi<0?'The interval is below zero. The evidence favors A.':
    lo<=0?'The interval includes zero. The evidence remains inconclusive.':
    choice===2?`The interval is above zero, but the observed gain falls below the ${points(s.minimum)} practical threshold.`:
    `The interval is above zero and the observed gain meets the ${points(s.minimum)} practical threshold.`;
  $('explanation').textContent=`The observed change is ${signed(lift,points)}. ${evidence}`;
  const metrics=[['A conversion rate',pct(a)],['B conversion rate',pct(b)],['Absolute lift',signed(lift,points)],['Relative lift',relative===null?'Undefined':signed(relative,pct)],['95% lift interval',`${points(lo)} to ${points(hi)}`],['Two-sided p-value',p<.0001?'&lt; 0.0001':p.toFixed(4)],['Estimated annual impact',money.format(lift*s.traffic*s.value)]];
  $('metrics').innerHTML=metrics.map(([label,value])=>`<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join('');
  plot('rate-plot',ranges.map((range,i)=>['AB'[i],...range]),false,pct);
  plot('lift-plot',[['B − A',lift,lo,hi]],true,points,s.minimum);
  $('multiple').textContent=scale.value+'×';
}

$('scenarios').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button) reset(Number(button.dataset.index));
});
$('reset-scenario').addEventListener('click',()=>reset(index));
form.addEventListener('input',event=>{
  scale.value=1;
  submitted=null;
  $('hint').textContent='The analysis unlocks after you make a decision.';
  update();
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if($('submit').disabled) return;
  submitted=Number(form.elements.decision.value);
  $('hint').textContent=`Your analyzed call: ${decisions[submitted]}`;
  update();
  $('result-title').focus();
});
scale.addEventListener('input',()=>{
  update();
});
document.querySelector('.method-link').addEventListener('click',()=>{$('method').open=true;});
reset(0);
