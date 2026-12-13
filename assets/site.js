(() => {
'use strict';
const $=id=>document.getElementById(id);
const $$=sel=>[...document.querySelectorAll(sel)];
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const locale={zh:false}, t=(en,cn)=>locale.zh?cn:en;
const originals=new Map($$('[data-zh]').map(el=>[el,el.innerHTML]));
const s={step:0,filter:'all'};
let copied;
function setLanguage(chinese){
 locale.zh=chinese;document.documentElement.lang=chinese?'zh-CN':'en';
 originals.forEach((text,el)=>{if(chinese)el.textContent=el.dataset.zh;else el.innerHTML=text});
 $('language').lastElementChild.textContent=t('中文','EN');
 const labels={language:t('切换至中文','Switch to English'),nav:t('Sections','网站导航'),'nav-button':t('Menu','导航菜单'),pathways:t('Compare pathways','对比信息传递路径'),steps:t('Method steps','方法步骤'),filters:t('Task','任务类型'),'close-lab':t('Close playground','关闭演示')};
 Object.entries(labels).forEach(([id,v])=>$(id).setAttribute('aria-label',v));
 document.dispatchEvent(new Event('languagechange'));
 renderMethod();renderResults();window.RMAResearch.render(chinese);abstract();
}
$('language').onclick=()=>setLanguage(!locale.zh);
function menu(open){
 $('nav-button').setAttribute('aria-expanded',open);
 $('nav-button').innerHTML=icon(open?'close':'menu'); $('nav').classList.toggle('open',open);
}
$('nav-button').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('nav-button'))&&$('nav').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('nav-button').focus()}});
const navlinks=$$('#nav a'), sectionElements=navlinks.map(a=>$(a.hash.slice(1)));
let navQueued=false;
function navUpdate(){
 let k=0;
 sectionElements.forEach((el,i)=>{if(el.getBoundingClientRect().top<=window.innerHeight*.28)k=i});
 if($('citation').getBoundingClientRect().top<window.innerHeight*.4)k=-1;
 navlinks.forEach((el,i)=>{if(i===k)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
 navQueued=false;
}
addEventListener('scroll',()=>{if(!navQueued){requestAnimationFrame(navUpdate);navQueued=true}},{passive:true});
window.addEventListener('resize',navUpdate);navUpdate();
document.addEventListener('click',e=>{
 const el=e.target.closest('a[data-lab]');
 if(!el||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!$('lab-dialog').showModal)return;
 e.preventDefault();
 const target=new URL(el.href);
 if(el.dataset.route)target.searchParams.set('model',el.dataset.route);
 target.searchParams.set('lang',locale.zh?'zh':'en');
 $('open-lab-tab').href=target.href;
 target.searchParams.set('embed','1');
 const frame=document.createElement('iframe');
 if(el.id==='explore-stage'&&s.step===4)frame.dataset.syncTime='true';
 frame.src=target.href;
 frame.title=t('RMA Playground','RMA 交互演示');
 $('lab-view').replaceChildren(frame);$('lab-dialog').showModal();$('close-lab').focus();
 updateDiagram();
});
addEventListener('message',e=>{
 const frame=$('lab-view').querySelector('iframe');
 const local=location.protocol==='file:'&&e.origin==='null';
 if(!frame||e.source!==frame.contentWindow||(!local&&e.origin!==location.origin)||e.data?.type!=='rma-selection')return;
 const url=new URL('playground.html',location.href);
 const params=new URLSearchParams(e.data.query);
 for(const k of ['model','study','mode','stage','metric','checkpoint','lang','query','lane']){
   const value=params.get(k);
   if(value&&/^[a-z0-9-]{1,24}$/.test(value))url.searchParams.set(k,value);
 }
 $('open-lab-tab').href=url.href;
 if(frame.dataset.syncTime&&params.get('stage')==='4'&&params.get('model')==='me'){
   const q=params.get('query');
   if(q==='point'||q==='interval')frame.dataset.lastQuery=q;
 }
});
$('close-lab').onclick=()=>$('lab-dialog').close();
$('lab-dialog').onclose=()=>{
 const query=$('lab-view').querySelector('iframe')?.dataset.lastQuery;
 $('lab-view').replaceChildren();
 if(query&&s.step===4)s.timeType=query;
 updateDiagram();
};
$('lab-dialog').onclick=e=>{
 const d=$('lab-dialog'),b=d.getBoundingClientRect();
 if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();
};
$('copy-bib').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText($('bib').textContent);ok=true}
 catch{
    const r=document.createRange();r.selectNodeContents($('bib'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(r);
    try{ok=document.execCommand('copy')}catch{}
    if(ok)selection.removeAllRanges();
 }
 const node=$('copy-bib').querySelector('span');
 node.textContent=ok?t('Copied','已复制'):t('Select and copy','请复制选中文本');
 clearTimeout(copied);
 copied=setTimeout(()=>node.textContent=t('Copy BibTeX','复制 BibTeX'),2200);
};
function abstract(){
 $('abstract-text').textContent=t(`Multimodal models commonly use cross attention to transfer information from one modality to another. However, as noted in prior work, standard cross attention matches and aggregates tokens, leaving relational information implicit in the transferred content. We introduce Relation-Mediated Attention (RMA), an extensible three-stage framework for cross-modal information transfer that supports constructing and composing relation computations alongside native cross attention. It constructs relation tokens within modalities, uses them for cross-modal interaction, and integrates the resulting readouts into native cross attention outputs or existing relation tokens. Within this framework, we construct relations across time to use dynamic cues from real-world signals. We introduce Δ-RoPE to organize these relations and their cross-modal use by encoding each relation’s time span and position on a shared physical timeline. Across five multimodal models, RMA with Δ-RoPE improves performance in robotic manipulation and multimodal generation, with results such as FastWAM’s 99.05% success on LIBERO (+0.70 pp). Ablations examine RMA’s construction and interaction choices. For example, adding the same cross-modal relation update in ME-Dex improves RoboTwin Random success for one RMA construction (+8.34 pp) but reduces it for another (−4.28 pp), compared with each configuration without the update. These results support constructing and composing relation tokens as an effective way to extend cross attention. We provide implementation details for RMA across all five models in the supplementary code and will release the corresponding model checkpoints.`,
 '多模态模型通常通过交叉注意力在模态之间传递信息。标准交叉注意力匹配并聚合 token，关系信息隐含在传递的内容中。我们提出关系介导注意力（RMA），一个可扩展的三阶段框架。RMA 在模态内构造关系 token，用这些关系进行跨模态交互，再将读取结果融合到原生交叉注意力输出或已有关系中。在这一框架下，我们构造跨时间的关系以利用真实信号中的动态线索，并引入 Δ-RoPE，在共享物理时间轴上编码每段关系的跨度和位置。RMA 与 Δ-RoPE 的组合在五个多模态模型上取得改善，其中 FastWAM 在 LIBERO 上的成功率达到 99.05%，提升 0.70 个百分点。消融实验还显示，在 ME-Dex 中，相对于各自未加更新的配置，同一个跨模态关系更新在 RoboTwin Random 上使一种构造提升 8.34 个百分点，另一种构造下降 4.28 个百分点。结果支持通过构造、组合关系 token 来扩展交叉注意力。论文提到，补充代码包含五种模型的实现细节，并计划发布相应模型权重。');
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let mapPaused=reduceMotion.matches;
Object.assign(s,{pathway:'rma',route:'both',pair:'late',timeType:'point',clock:{}});
function updateDiagram(){
 const baseline=s.pathway==='ca';
 window.RMAFlow.render($('method-figure'),{id:'rma-method-svg',model:'overview',mode:'overview',
  zh:locale.zh,baseline:false,bridge:false,rotate:true,reverse:false,variant:'pair',route:s.route,
  stage:baseline?'ca':s.step,pair:s.pair,timeType:s.timeType,clock:s.clock,paused:mapPaused||document.hidden||$('lab-dialog').open});
 const play=$('diagram-motion');
 play.dataset.play=mapPaused?'off':'on';
 play.setAttribute('aria-label',mapPaused?t('Play diagram','播放示意图'):t('Pause diagram','暂停示意图'));
 play.title=play.getAttribute('aria-label');
}
function renderMethod(){
 const baseline=s.pathway==='ca',relation=s.route==='relation';
 const buttons=[t('Construct','关系构造'),t('Interact','关系交互'),t('Integrate','更新融合'),'Δ-RoPE'];
 const steps=$('steps');
 if(steps.dataset.locale!==document.documentElement.lang){
  steps.innerHTML=buttons.map((label,k)=>{
    const i=k+1;
    return `<button data-step="${i}" aria-controls="method-figure method-caption" aria-label="${i<4?t('Stage '+i+' · ','阶段 '+i+' · '):''}${label}">${i<4?'<i>'+i+'</i>':''}<span>${label}</span></button>`;
  }).join('');
  steps.dataset.locale=document.documentElement.lang;
 }
 $('method-paths').setAttribute('aria-label',t('Attention pathway','注意力通路'));
 $('read-paths').setAttribute('aria-label',t('Choose the receiving query','选择接收端查询'));
 for(const b of $('method-paths').children)b.setAttribute('aria-pressed',String(b.dataset.key===s.pathway));
 for(const b of steps.children)b.setAttribute('aria-pressed',String(+b.dataset.step===s.step));
 for(const b of $('read-paths').children)b.setAttribute('aria-pressed',String(b.dataset.receiver===s.route));
 steps.dataset.dim=String(baseline);
 $('pair-roles').hidden=s.step!==1;
 $('pair-roles').setAttribute('aria-label',t('Query endpoint','查询端点'));
 for(const b of $('pair-roles').children)b.setAttribute('aria-pressed',String(b.dataset.pair===s.pair));
 $('read-paths').hidden=baseline||s.step===1||s.step===4;
 updateDiagram();

 const early=s.pair==='early';
 const notes=[
  [t('What does the receiver read?','接收端读到了什么？'),t('A native query can read source relations directly. Select Relation → Relation to see how a receiver can first refine its own relations, then pass them on to a native query.','原生查询可以直接读取源端关系。点选「关系 → 关系」，看接收端如何先更新自己的关系，再交给下一次原生查询。')],
  [t('1 · One pair, one set of relation tokens','1 · 一对特征组如何生成关系 token'),
    early?t('The earlier group supplies queries. Each query weights values from the later group to produce one relation token. Both sides can do this independently.','前一组特征提供查询，后一组提供键和值。每个查询按匹配权重汇总后一组的值，生成一个关系 token。左右两侧可以分别这样构造。')
     :t('The later group supplies queries. Each query weights values from the earlier group to produce one relation token. Both sides can do this independently.','后一组特征提供查询，前一组提供键和值。每个查询按匹配权重汇总前一组的值，生成一个关系 token。左右两侧可以分别这样构造。'),
    early?'C_ba = Attn(Q̄_a, K̄_b, V_b)':'C_ab = Attn(Q̄_b, K̄_a, V_a)'],
  s.route==='both'?[t('2 · Which query reads the source?','2 · 谁来读取源端关系？'),t('Both routes use source relations as keys and values. Select the receiver’s query type to follow where the information goes.','两种读取都用源端关系提供键和值。选择接收端的查询类型，看看读取结果会去哪里。'),'H = Ψ(U, C_s)']
   :relation?[t('2 · Refine a relation, then reuse it','2 · 先更新关系，再一起读取'),t('Receiver relations query the source bank. The readout updates only the receiver bank. In the bridge shown here, a native query then attends to the original source and the updated receiver relations together.','接收端关系作 Q，源端关系提供 K、V。读出只更新接收端关系库。图中以桥接为例，下一次原生查询会在原始源端关系和更新后的接收端关系上联合分配注意力。'),'C_r → Ĉ_r · [C_s, Ĉ_r] → H']
   :[t('2 · Read relations directly','2 · 原生查询直接读取关系'),t('A native receiver token supplies Q. The source relations supply K and V. This route produces a readout for the native token without first building receiver relations.','原生特征提供 Q，源端关系提供 K 和 V，读取结果交给原生通路。这里可以省去接收端的关系构造。'),'H = Ψ(Z, C_s)'],
  [t('3 · Integrate the readout','3 · 融合关系读出'),t('$ℐ_θ$ combines the current readout with a native attention output or an earlier RMA readout (Eq. 3). A learned gate followed by addition is one implementation (Eq. 4).','$ℐ_θ$ 将本次关系读出与原生注意力输出或上一次 RMA 读出融合（式 3）。论文式 4 的门控相加是其中一种实现。'),'Y = ℐ_θ(Y_native '+t('or','或')+' H_prev, H_RMA)'],
  [t('Δ-RoPE · Time relative to the query','Δ-RoPE · 以查询为参照'),t('I uses a point query $(0, u)$. II uses an interval $(s_Q, e_Q)$. The score depends on K’s span and anchor relative to Q. Shift both to see why the angles stay the same. V stays unrotated.','I 用时间点 $(0, u)$ 查询，II 用区间 $(s_Q, e_Q)$ 查询。K 相对 Q 的跨度差和锚点差分别决定两组旋转，V 不参与旋转。试试同时平移，观察两个夹角。'),'R_s(s_K − s_Q) ⊕ R_e(e_K − e_Q)']
 ];
 const ca=[t('Cross Attention · Follow the native path','Cross Attention · 原生通路'),t('The receiver supplies Q and the source supplies K and V. The highlighted path ends at the native output. Select a stage above to see what the relation pathway adds.','接收端提供 Q，源端提供 K 和 V。高亮通路到原生输出为止。点选上方任一阶段，继续查看 RMA 在这条通路上增加了什么。'),'Y_native = Attn(Q_r, K_s, V_s)'];
 const [title,body,eq]=baseline?ca:notes[s.step];
 const formula=eq?`<span class="map-equation">${RMAFormula.inline(eq)}</span>`:'';
 const description=body.replace(/\$([^$]+)\$/g,(_,notation)=>RMAFormula.inline(notation));
 $('method-caption').innerHTML=`<div><b>${title}</b>${formula}</div><p>${description}</p>`;
 const model=s.route==='native'?'fast':'me',mode=baseline?'ca':model==='me'?'bridge-'+(s.step===1?s.pair:'late'):'rma';
 $('explore-stage').dataset.route=model;
 $('explore-stage').href=`playground.html?model=${model}&mode=${mode}&stage=${s.step}&lang=${locale.zh?'zh':'en'}${s.step===4?'&query='+s.timeType:''}`;
}
function chooseStage(i,read){
 const prev=s.route;
 s.pathway='rma';
 s.step=i===s.step?0:i;
 if(s.step===4){
   if(read||prev!=='both')s.timeType=(read||prev)==='relation'?'interval':'point';
 }
 if(s.step!==3)s.route='both';
 renderMethod();
}
function selectRead(which){
 s.pathway='rma';
 s.route=which===s.route?'both':which;
 if(s.step!==3)s.step=2;
 renderMethod();
}
function selectPath(pathway){
 s.pathway=pathway;s.step=0;s.route='both';renderMethod();
}
$('method-paths').onclick=e=>{
 const b=e.target.closest('button');if(b)selectPath(b.dataset.key);
};
$('steps').onclick=e=>{const b=e.target.closest('[data-step]');if(b)chooseStage(+b.dataset.step)};
$('pair-roles').onclick=e=>{const b=e.target.closest('button');if(b){s.pair=b.dataset.pair;renderMethod()}};
$('read-paths').onclick=e=>{const b=e.target.closest('button');if(b)selectRead(b.dataset.receiver)};
$('method-figure').onclick=e=>{
 const b=e.target.closest('[data-action="stage"]'),path=e.target.closest('[data-read]');
 if(b?.classList.contains('dt-return'))selectRead(s.timeType==='interval'?'relation':'native');
 else if(path&&b?.dataset.key!=='4')selectRead(path.dataset.read);
 else if(b?.dataset.key==='0')selectPath(s.pathway==='ca'?'rma':'ca');
 else if(b)chooseStage(+b.dataset.key,path?.dataset.read);
};
$('method-figure').addEventListener('timingchange',event=>{
 s.timeType=event.detail.interval?'interval':'point';
 const target=new URL($('explore-stage').href);
 target.searchParams.set('query',s.timeType);
 $('explore-stage').href=target.href;
});
$('diagram-motion').onclick=()=>{mapPaused=!mapPaused;updateDiagram()};
reduceMotion.addEventListener('change',e=>{mapPaused=e.matches;updateDiagram()});
document.addEventListener('visibilitychange',updateDiagram);
new ResizeObserver(updateDiagram).observe($('method-figure'));
function renderResults(){window.RMAPairs.render({zh:locale.zh,filter:s.filter})}
window.RMAPairs.onChange=key=>{s.filter=key;renderResults()};
setLanguage(false);

// Use the current label's measured size in either language, including after
// the fonts load. Keyboard changes and layout adjustments apply immediately.
function trackSelection(group){
 function place(animate){
   const chosen=group.querySelector('button[aria-pressed="true"]');
   if(!chosen)return;
   const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=chosen;
   const radius=getComputedStyle(chosen).borderTopLeftRadius;
   group.classList.toggle('slide',animate&&!chosen.matches(':focus-visible'));
   for(const [key,n] of Object.entries({x,y,width:w,height:h})){
     group.style.setProperty('--tab-'+key,n+'px');
   }
   group.style.setProperty('--tab-radius',radius);
   group.classList.add('tracked');
 }
 new MutationObserver(()=>place(true)).observe(group,{
   attributes:true,attributeFilter:['aria-pressed'],childList:true,subtree:true
 });
 new ResizeObserver(()=>place(false)).observe(group);
 document.fonts.ready.then(()=>place(false));
}
trackSelection($('pathways'));


})();
