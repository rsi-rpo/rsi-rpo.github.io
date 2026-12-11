/* Illustrations authored for this project; geometry is schematic. */
(function(){
'use strict';
const modes={
direct:{title:'One edit, applied immediately.',description:'The improver reads the current instructions and the graded batch, then adds or revises one rule. The edit is applied without further tests.',proposal:'One edit',result:'Updated instructions'},
gated:{title:'Two candidate edits, tested before one is accepted.',description:'Each candidate is run on up to 16 earlier training requests, up to eight failed and eight passed. The better edit is accepted only if it improves on the current instructions. These tests cost extra executor runs.',proposal:'Two candidate edits',result:'Better edit, if it helps'},
memory:{title:'One edit, informed by past edits.',description:'As in direct, one edit is applied without tests. The improver also reads its earlier edits, the reason for each, and the grader verdicts that followed.',proposal:'One edit',result:'Updated instructions'}
};
const buttons=Array.from(document.querySelectorAll('[data-strategy]'));
function box(x,y,w,title,fill,stroke){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="52" rx="8" fill="'+fill+'" stroke="'+stroke+'"/><text x="'+(x+w/2)+'" y="'+(y+31)+'" text-anchor="middle" font-size="15" font-weight="600" fill="#152638">'+title+'</text>';}
function show(key){
const m=modes[key];buttons.forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.strategy===key));b.tabIndex=b.dataset.strategy===key?0:-1;});
document.getElementById('strategy-panel').setAttribute('aria-labelledby','tab-'+key);
document.getElementById('strategy-title').textContent=m.title;document.getElementById('strategy-description').textContent=m.description;
let svg='<svg viewBox="0 0 980 226" role="img" aria-label="'+m.title+' '+m.description+'"><defs><marker id="strategy-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#8296a8"/></marker></defs>';
svg+=box(8,30,220,'Current instructions','#fff','#c8d3dd')+box(8,114,220,'Graded batch','#f1f7ee','#a9c49d');
svg+=box(290,72,164,'Improver','#dce6f0','#1c476b');
svg+=box(496,72,230,m.proposal,key==='gated'?'#f1f7ee':'#fff',key==='gated'?'#4e8a3e':'#c8d3dd')+box(774,72,198,m.result,'#fff4d1','#b08a1e');
if(key==='memory'){svg+=box(290,166,164,'Edit history','#eef3f8','#1c476b')+'<path d="M372 166V130" fill="none" stroke="#8296a8" marker-end="url(#strategy-arrow)"/>';}
if(key==='gated'){svg+='<path d="M611 124V150" fill="none" stroke="#4e8a3e" stroke-dasharray="3 3"/><text x="611" y="172" text-anchor="middle" font-size="13.5" fill="#3f6f33">run on up to 16 earlier requests</text>';}
svg+='<path d="M228 56H260V140H228" fill="none" stroke="#8296a8"/>'+['M260 98H287','M454 98H493','M726 98H771'].map(d=>'<path d="'+d+'" fill="none" stroke="#8296a8" marker-end="url(#strategy-arrow)"/>').join('');
document.getElementById('strategy-diagram').innerHTML=svg+'</svg>';
}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>show(b.dataset.strategy));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%3;if(e.key==='ArrowLeft')j=(i+2)%3;if(e.key==='Home')j=0;if(e.key==='End')j=2;if(j!==undefined){e.preventDefault();buttons[j].focus();show(buttons[j].dataset.strategy);}});});show('direct');
document.querySelectorAll('#settoggle button').forEach(b=>{b.setAttribute('aria-pressed',String(b.classList.contains('on')));b.addEventListener('click',()=>document.querySelectorAll('#settoggle button').forEach(t=>t.setAttribute('aria-pressed',String(t===b))));});
})();