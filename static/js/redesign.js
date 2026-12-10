/* Illustrations authored for this project; geometry is schematic. */
(function(){
'use strict';
const modes={
direct:{title:'One edit, applied immediately.',description:'The improver reads the current instructions and the graded batch report, then adds or revises one rule.',note:'No additional executor runs. The updated rule is used by the next batch.',proposal:['One proposed edit','Add or revise a rule'],result:['Updated instructions','Apply the edit directly']},
gated:{title:'Test two edits before accepting one.',description:'Each candidate is tested on up to 16 earlier requests: up to eight failed and eight passed. The better edit is accepted only if it helps.',note:'Accept only when the net improvement is positive; otherwise keep the current instructions. These tests require extra executor runs.',proposal:['Two candidate edits','Evaluate on earlier requests'],result:['Acceptance gate','Apply the better edit if it helps']},
memory:{title:'Read the history behind each rule.',description:'The improver also sees earlier edits, their reasons, and previous grader verdicts before proposing its next change.',note:'One edit is applied directly. History adds context, without extra test runs.',proposal:['One informed edit','Use the revision history'],result:['Updated instructions','Apply the edit directly']}
};
const buttons=Array.from(document.querySelectorAll('[data-strategy]'));
function box(x,y,w,title,sub,fill,stroke){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="68" rx="8" fill="'+fill+'" stroke="'+stroke+'"/><text x="'+(x+16)+'" y="'+(y+28)+'" font-size="15" font-weight="600" fill="#152638">'+title+'</text><text x="'+(x+16)+'" y="'+(y+49)+'" font-size="12" fill="#5e6b79">'+sub+'</text>';}
function show(key){
const m=modes[key];buttons.forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.strategy===key));b.tabIndex=b.dataset.strategy===key?0:-1;});
document.getElementById('strategy-panel').setAttribute('aria-labelledby','tab-'+key);
document.getElementById('strategy-title').textContent=m.title;document.getElementById('strategy-description').textContent=m.description;document.getElementById('strategy-note').textContent=m.note;
let svg='<svg viewBox="0 0 980 240" role="img" aria-label="'+m.title+' '+m.description+'"><defs><marker id="strategy-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#8296a8"/></marker></defs>';
svg+=box(8,28,220,'Current instructions','Expert workflow + learned rules','#fff','#c8d3dd')+box(8,120,220,'Graded batch report','Failures and constraint violations','#f1f7ee','#a9c49d');
svg+='<path d="M228 62H260V108H286M228 154H260V108" fill="none" stroke="#8296a8" marker-end="url(#strategy-arrow)"/>';
svg+=box(290,74,164,'Improver','Reads and proposes','#dce6f0','#1c476b');
svg+='<path d="M454 108H490M732 108H768" fill="none" stroke="#8296a8" marker-end="url(#strategy-arrow)"/>';
svg+=box(496,74,230,m.proposal[0],m.proposal[1],key==='gated'?'#f1f7ee':'#fff',key==='gated'?'#4e8a3e':'#c8d3dd')+box(774,74,198,m.result[0],m.result[1],'#fff4d1','#b08a1e');
if(key==='memory'){svg+=box(290,166,260,'Rule and verdict history','Earlier edits, reasons and outcomes','#eef3f8','#1c476b')+'<path d="M372 166V145" fill="none" stroke="#8296a8" marker-end="url(#strategy-arrow)"/>';}
else{svg+='<text x="500" y="186" font-size="13" fill="#5e6b79">'+(key==='gated'?'Compare candidates against current instructions.':'No test between proposing and applying.')+'</text>';}
document.getElementById('strategy-diagram').innerHTML=svg+'</svg>';
}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>show(b.dataset.strategy));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%3;if(e.key==='ArrowLeft')j=(i+2)%3;if(e.key==='Home')j=0;if(e.key==='End')j=2;if(j!==undefined){e.preventDefault();buttons[j].focus();show(buttons[j].dataset.strategy);}});});show('direct');
document.querySelectorAll('#settoggle button').forEach(b=>{b.setAttribute('aria-pressed',String(b.classList.contains('on')));b.addEventListener('click',()=>document.querySelectorAll('#settoggle button').forEach(t=>t.setAttribute('aria-pressed',String(t===b))));});
})();