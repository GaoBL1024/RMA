/* Eq. (5). The same scene is used on the paper page and in Playground.
   Keep the measured sampling grids separate from the rotary coordinates. */
(() => {
 'use strict';
 const active=new WeakMap(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(n,h));
 const mix=(a,b,p)=>a+(b-a)*p;
 // Exact critically damped response. A new destination conserves both position and speed.
 function spring(p,paint,settled,rate=17){
   let dest=p,v=0,frame=0,last=0;
   function tick(now){
     const dt=Math.max(0,(now-last)/1000),d=p-dest,c=v+rate*d,k=Math.exp(-rate*dt);
     p=dest+(d+c*dt)*k; v=(v-rate*c*dt)*k; last=now;
     if(reduced.matches||Math.abs(p-dest)+Math.abs(v)/rate<.002){
       frame=0;v=0;p=dest;paint(p);settled?.(dest);return;
     }
     paint(p);frame=requestAnimationFrame(tick);
   }
   return {
     to(goal){
       if(goal===dest)return;
       dest=goal;
       if(!frame){last=performance.now();tick(last)}
     },
     stop(){cancelAnimationFrame(frame);frame=0}
   };
 }
 function timeline(params,t){
   const {model,variant,bridge,reverse,mode}=params;
   const generic=model==='overview',pose=model==='pose',me=model==='me',audio=model==='audio';
   const paired=generic||bridge,continuous=generic||pose,early=variant==='early'&&!audio;
   const both=model==='fast'&&variant==='both';
   const isEarly=v=>both?v.early:early;
   const lags=audio?({adjacent:[1],short:[1,2,4],wide:[1,2,4,8,16,24,32,48]}[mode]||[1,2,4,8,16]):null;
   const defaults=generic?{ke:4.6,ks:2.55,e:6.2,s:1.65}
     :pose?{ke:-.052,ks:.059,e:0,s:0}
     :audio?{ke:16,ks:Math.min(8,lags.at(-1)),e:75,s:0}
     :me?{ke:early?0:16,ks:8,e:11,s:4}
     :{ke:early?0:32,ks:16,e:22,s:0};
   const domain=generic?[0,10,5]:pose?[-.24,.06,5]:me?[-1,16,4]:audio?[0,8,4]:[0,32,4];
   const frequency=generic?1:pose?.2:audio?.0125:me?.15:.1;
   const label=generic?t('Continuous time','连续时间'):pose?t('Continuous · seconds','连续时间 · 秒')
     :audio?t('Discrete · frames / audio tokens','离散采样 · 帧 / 音频位置'):t('Discrete · control steps','离散采样 · 控制步');
   const units=generic?t('Drag the solid anchor e or move the hollow endpoint to change span s.','拖动实心锚点改变 e，拖动空心端点改变有向跨度 s。')
     :pose?t('Example timestamps in seconds. Each endpoint is measured from τ in 20 ms units.','示意时间戳以秒计，两个端点分别与 τ 比较，旋转单位 20 ms。')
     :me?t('One prediction step spans 180 ms, or three tactile sampling periods.','推理示例中每个预测步为 180 ms，覆盖三个触觉采样周期。')
     :audio&&variant==='early'?t('EarlyQ swaps the visual inputs. Timing still uses the later frame and a positive span.','EarlyQ 交换视觉输入，时间编码仍以后帧为锚点，跨度为正。')
     :audio?t('8 fps example. Audio token c is centered at 16 + 32c ms.','以 8 fps 示意。音频位置 c 的中心时刻为 16 + 32c 毫秒。')
     :variant==='same'?t('Q, K and V come from the later frame. Readout keeps the original pair’s span and anchor.','同帧构造的 Q、K、V 都来自后帧，读取时保留原帧对的跨度和锚点。')
     :(variant==='pair'?t('LateQ example. ','以 LateQ 为例。'):'')+t('Visual latents at steps 0, 16 and 32. The action query picks one of 32 steps.','视觉潜表示位于第 0、16、32 步，动作查询可选 32 个执行步。');
   // Step controls operate on sample indices. Physical units are applied only once.
   function fields(v,ii){
     if(continuous)return pose?
       {ke:[-.13,-.005],ks:[Math.max(-.10,v.ke),.1],e:[0,.06],s:[0,0]}:
       {ke:[3,7],ks:[-3,3],e:[3,7],s:ii?[-3,3]:[0,0]};
     if(audio)return {ke:[1,63],ks:lags.filter(k=>k<=v.ke),e:[0,249],s:[0,0]};
     const last=me?16:32,early=isEarly(v);
     const pair=(at,step)=>[early?[0,last-step,step]:[step,last,step],[step,Math.max(step,early?last-at:at),step]];
     const tactile=at=>[early?[-1,15]:[0,16],[1,early?16-at:at+1]];
     const [ke,ks]=me&&(ii?reverse:v.touch)?tactile(v.ke):pair(v.ke,last/2);
     const [e,s]=ii?(reverse?pair(v.e,8):tactile(v.e)):[[v.flow?0:1,last,v.flow?16:1],[0,0]];
     return {ke,ks,e,s};
   }
   function coords(v,ii){
     const direction=isEarly(v)?-1:1;
     let ke=audio?v.ke/8:v.ke,ks=audio?v.ks/8:v.ks*direction;
     let e=audio?.016+.032*v.e:v.e,s=ii?v.s*direction:0;
     if(me&&(ii||v.touch)){
       // First tactile history sample is illustrated 60 ms before step 0.
       const time=i=>i<0?-1/3:i;
       if(!ii||reverse){ks=time(ke)-time(ke-ks);ke=time(ke)}
       else {s=time(e)-time(e-s);e=time(e)}
     }
     const unit=audio?.032:1;
     return {ke,ks,e,s,a:pose?(ke-ks)/.02:ks/unit,b:pose?e/.02:s/unit,
       c:pose?ke/.02:(ke-(audio?.016:0))/unit,d:pose?e/.02:audio?v.e:e/unit};
   }
   return {paired,continuous,early,both,pose,audio,generic,me,defaults,domain,frequency,label,units,fields,coords};
 }
 function create(root,svg,params,initial,clock,instant){
   const {model,zh,reverse,variant,mode}=params;
   const t=(en,cn)=>zh?cn:en;
   const {paired,continuous,early,both,pose,audio,generic,me,defaults,domain,frequency,label,units,fields,coords}=timeline(params,t);
   const family=[model,mode,variant,reverse].join('/');
   const saved=clock?.family===family?clock:null;
   let interval=paired&&initial==='interval';
   const v={...(saved?.values||defaults)};
   const lane=()=>both?(v.early?'early':'late'):model==='flow'?(v.flow?'flow':'action'):null;
   function selectLane(next){
     if(next===lane())return false;
     if(both&&(next==='early'||next==='late')){
       // Keep the physical pair fixed. Reversing the read moves the
       // anchor to the opposite endpoint and negates its signed span.
       v.early=next==='early';
       v.ke+=v.early?-v.ks:v.ks;
     }else if(model==='flow'&&(next==='flow'||next==='action')){
       v.flow=next==='flow';v.e=v.flow?16:defaults.e;
     }else return false;
     return true;
   }
   selectLane(clock?.lane);
   let other=saved?.other||null;
   if(me&&saved&&saved.interval!==interval){
     other={...v};Object.assign(v,saved.other||defaults);
     v.touch=saved.other?.touch||false;
   }
   const view=document.createElement('section');
   view.className='dt-lab';view.dataset.sampling=continuous?'continuous':'discrete';
   view.setAttribute('aria-label',t('Δ-RoPE time matching','Δ-RoPE 时间匹配'));
   const dial=(name,id)=>`<div class="dt-plane">
     <h5>${name}</h5>
     <div class="dt-sub" data-calc="${id}"></div>
     <svg viewBox="0 0 120 120" aria-hidden="true" class="dt-dial dt-${id}">
       <circle cx="60" cy="60" r="49" fill="#ffffffdb" stroke="#dcd8ea"/>
       ${Array.from({length:24},(_,i)=>`<path d="M60 12v${i%6?'4':'8'}" transform="rotate(${15*i} 60 60)" stroke="#d4cce7" stroke-width="1.4"/>`).join('')}
       <path d="M60 60H107" stroke="#c7bed8" stroke-dasharray="3 4"/>
       <path class="dt-arc" fill="#8052c81b" stroke="none" />
       <path class="dt-sweep" stroke="#8955cc" stroke-width="3" stroke-linecap="round" fill="none"/>
       <g class="dt-arm-k"><path d="M60 60H101" stroke="#2576ac" stroke-width="3"/><circle cx="101" cy="60" r="4" fill="#2576ac"/></g>
       <g class="dt-arm-q"><path d="M60 60H94" stroke="#118981" stroke-width="3"/><circle cx="94" cy="60" r="4.2" fill="#118981"/></g>
       <circle cx="60" cy="60" r="3" fill="#344353"/>
     </svg>
     <div class="dt-value">${RMAFormula.difference(pose,id)}</div>
     <div class="dt-numbers" data-operands="${id}"><span></span> − <span></span></div>
   </div>`;
   const control=id=>`<label class="dt-range" data-field="${id}"><span><b></b><output data-number="${id}"></output></span>
      <input type="range" step="${continuous?'any':'1'}" data-range="${id}"></label>`;
   const option=(ii)=>`<button type="button" data-choice="${ii?'interval':'point'}"><span>${ii?t('Relation → Relation','关系 → 关系'):t('Relation → Native','关系 → 原生')}</span><b>${pose?'Δ-RoPE':ii?'Δ-RoPE II':'Δ-RoPE I'}</b></button>`;
   const row=(key,y,color)=>`<g class="dt-track-${key}" fill="${color}" transform="translate(0 ${y})">
     <text x="8" y="6" font-size="21" font-weight="650">${key}</text>
     <path d="M42 0H478" stroke="#dce5eb" stroke-width="2"/>
     <path class="dt-shaft" stroke="${color}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
     <circle class="dt-tail" r="5.5" fill="white" stroke="${color}" stroke-width="2.5"/>
     <circle class="dt-head" r="6"/>
     <text class="dt-stamp" text-anchor="middle" y="-9" font-size="13.5" font-weight="600"></text>
     <circle class="dt-grip dt-grip-s" data-handle="${key==='K'?'ks':'s'}" r="17" fill="transparent"/>
     <circle class="dt-grip dt-grip-e" data-handle="${key==='K'?'ke':'e'}" r="17" fill="transparent"/>
   </g>`;
   const [lo,hi,steps]=domain;
   // Translate the clock, never resample the inputs. The last grid interval
   // leaves room for a common shift even at a slider's upper bound.
   const offset=me?4:(hi-lo)/steps;
   const x=n=>42+436*(n-lo)/(hi-lo+offset);
   const ticks=me?[0,4,8,12,16,20]:Array.from({length:steps+2},(_,n)=>lo+n*offset);
   let shifted=saved?.shifted||false,relative=saved?.relative??true;
   let translation=shifted?1:0,reference=relative?1:0;
   view.innerHTML=`<div class="dt-header">
      <h4><strong></strong><span></span></h4>
      <div class="dt-meta">${label}</div>
      <button type="button" class="dt-reset" title="${t('Reset times','重置时间')}" aria-label="${t('Reset times','重置时间')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/></svg>${t('Reset','重置')}</button>
     </div>
     <div class="dt-grid">
      <div class="dt-clock">
       <div class="dt-legend"><span class="dt-k"></span><span class="dt-q"></span></div>
       <svg viewBox="0 -4 504 137" class="dt-axis" aria-hidden="true">
         ${ticks.map(i=>`<path d="M${x(i)} 9V101" stroke="#dbe2ed" stroke-dasharray="3 4"/><text x="${x(i)}" y="121" text-anchor="middle" font-size="16" fill="#526274">${+i.toFixed(2)}</text>`).join('')}
         <g class="dt-ghost" opacity="0" stroke-linecap="round" stroke-width="3" stroke-dasharray="3 5"><path stroke="#427ba6"/><path stroke="#138681"/></g>
         <path class="dt-link" fill="none" stroke="#8560b6" stroke-width="1.6" stroke-dasharray="4 3"/>
         <g class="dt-tag"><rect x="-56" y="-12" width="112" height="24" rx="10" fill="#f0eafb"/><text class="rma-symbols" y="5.5" text-anchor="middle" font-size="17" fill="#6840a3">Δ${pose?RMAFormula.svgIndex('t','j'):'𝑒'} = <tspan data-offset=""></tspan></text></g>
         ${row('K',22,'#226e9f')+row('Q',88,'#087c74')}
       </svg>
       <p class="dt-hint">${units}</p>
      </div>
      <div class="dt-controls">${['ke','ks','e','s'].map(control).join('')}</div>
      <div class="dt-chart">
        <div class="dt-frames" role="group" aria-label="${t('Rotation reference','旋转参考系')}">
          <button type="button" data-frame="shared">${t('Q and K rotations','Q、K 各自旋转')}</button>
          <button type="button" data-frame="relative">${t('Relative to Q','以 Q 为参照')}</button>
        </div>
        <div class="dt-dials">
          ${dial(pose?t('Endpoint i','端点 i'):t('Span difference','跨度差'),'s')}
          ${dial(pose?t('Endpoint j','端点 j'):t('Anchor offset','锚点差'),'e')}
        </div>
        <p class="dt-hint dt-frequency"></p>
      </div>
      <div class="dt-result">
        <div class="dt-result-top">
          <h5>${pose?t('Relative endpoint rotations','端点相对旋转'):t('Relative time encoding','相对时间编码')}</h5>
          <button type="button" class="dt-shift" aria-pressed="false"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="M2 6h15l-4-4M18 14H3l4 4"/></svg><span></span></button>
        </div>
        <div class="dt-equation" role="math">${RMAFormula.score(pose)}</div>
        <p class="dt-reading" aria-live="polite" aria-atomic="true"></p>
      </div>
      <div class="dt-dock">
        <button type="button" class="dt-return" data-action="stage" data-key="2" title="${t('Back to Stage 2','返回阶段 2')}"><i>2</i>${t('Relation interaction','关系交互')}<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M2 6V2h4m4 12h4v-4M2 2l4.5 4.5M14 14l-4.5-4.5"/></svg></button>
        <div class="dt-opts" role="group" aria-label="${t('Query type','查询类型')}">${paired?option(true):''}${option(false)}</div>
      </div>
     </div>`;
   root.append(view);
   const $=sel=>view.querySelector(sel);
   const controls=Array.from(view.querySelectorAll('input'));
   const fmt=(n,digits=pose?3:2)=>Number(n.toFixed(digits)).toString().replace('-','−');
   const signed=n=>(+n.toFixed(2)>0?'+':'')+fmt(n,2);
   const point=angle=>[60+33*Math.cos(angle),60-33*Math.sin(angle)];
   const plane=id=>{
     const node=$('.dt-'+id),key=node.querySelector('.dt-arm-k'),query=node.querySelector('.dt-arm-q'),arc=node.querySelector('.dt-arc'),sweep=node.querySelector('.dt-sweep');
     return (k,q)=>{
       const deg=-180/Math.PI;
       key.setAttribute('transform',`rotate(${deg*k} 60 60)`);
       query.setAttribute('transform',`rotate(${deg*q} 60 60)`);
       const [a,b]=point(q),[c,d]=point(k);
       const path=`M${a} ${b}A33 33 0 ${Math.abs(k-q)>Math.PI?1:0} ${k<q?1:0} ${c} ${d}`;
       const visible=Math.abs(k-q)>1e-6;
       sweep.setAttribute('d',visible?path:'');
       arc.setAttribute('d',visible?path+'L60 60Z':'');
     };
   };
   const track=key=>{
     const g=$('.dt-track-'+key),shaft=g.querySelector('path.dt-shaft'),tail=g.querySelector('.dt-tail'),head=g.querySelector('.dt-head');
     const stamp=g.querySelector('.dt-stamp');
     const gripS=g.querySelector('.dt-grip-s'),gripE=g.querySelector('.dt-grip-e');
     return (e,s)=>{
       const a=x(e-s),b=x(e),len=Math.abs(a-b),arrow=Math.sign(a-b)*Math.min(7,len*.45);
       shaft.setAttribute('d',`M${a} 0H${b}m${arrow} -5L${b} 0l${arrow} 5`);
       stamp.setAttribute('x',clamp(b,50,473));stamp.textContent=fmt(e,pose||audio?3:2);
       tail.setAttribute('cx',a);head.setAttribute('cx',b);
       gripS.setAttribute('cx',a);gripE.setAttribute('cx',b);
       gripE.setAttribute('r',s?clamp(len*.47,6,17):17);
       const opacity=clamp(len/13);
       tail.style.opacity=shaft.style.opacity=opacity;
       head.setAttribute('r',7-opacity*3.8);
     };
   };
   const moveK=track('K'),moveQ=track('Q'),spanPlane=plane('s'),timePlane=plane('e');
   const tag=$('.dt-tag'),link=$('.dt-link');
   let pos=null,goal=null;
   // Eq. (5): the operator in the dot product sees K minus Q, after
   // conversion to a common clock. Keep these differences independent of
   // both animation state and the choice of time origin.
   function describe(c){
     const ds=c.a-c.b,de=c.c-c.d;
     const differences=[signed(ds),signed(de)];
     for(const [i,k] of ['s','e'].entries()){
       const next=differences[i];
       const output=$('[data-rotation='+k+']');
       const term=output.parentElement;
       if(output.textContent!==next&&output.textContent&&!reduced.matches){
         term.getAnimations().forEach(a=>a.cancel());
         term.animate([{backgroundColor:'#dcd0f980'},{backgroundColor:'transparent'}],{duration:280,easing:'ease-out'});
       }
       $('[data-diff='+k+']').textContent=output.textContent=next;
     }
     const [left,right]=pose?['i','j']:['s','e'];
     $('.dt-equation').setAttribute('aria-label','q̃ᵀ k̃ = qᵀ [ R_'+left+'('+differences[0]+') ⊕ R_'+right+'('+differences[1]+') ] k');
     tag.querySelector('[data-offset]').textContent=differences[1];
     const when=(n)=>+n.toFixed(2)===0?t('The anchors coincide','两者锚点重合'):
       t('K is anchored '+fmt(Math.abs(n))+(Math.abs(+n.toFixed(2))===1?' unit ':' units ')+(n<0?'before':'after')+' Q','K 的锚点比 Q '+(n<0?'早 ':'晚 ')+fmt(Math.abs(n))+' 个单位');
     const span=interval?
       (+ds.toFixed(2)===0?t('Equal signed spans','有向跨度相同'):t('Signed spans differ by '+fmt(Math.abs(ds)),'K 的有向跨度比 Q '+(ds>0?'大 ':'小 ')+fmt(Math.abs(ds)))):
       t('Q has zero span','Q 是一个点，跨度为 0');
     const aligned=Math.abs(ds)<1e-9&&Math.abs(de)<1e-9;
     const text=aligned?t('Both differences vanish. The relative rotation is the identity, leaving qᵀk.','两个差值都为零，相对旋转为恒等变换，匹配项回到 qᵀk。'):pose?t('Relative to τ, the two endpoints are at ','相对 τ，两个端点分别位于 ')+signed(ds*20)+' ms '+t('and ','和 ')+signed(de*20)+' ms':
       span+t('. ','，')+when(de)+t('.','。');
     const by=fmt(offset,3)+(pose||audio?' s':generic?'':t(' steps',' 步'));
     const status=t('The common shift of '+by+' cancels out. Both relative rotations stay fixed.','整体平移的 +'+by+' 在相减时抵消，相对旋转不变。');
     const reading=$('.dt-reading'),msg=shifted?status:text;
     if(reading.textContent!==msg)reading.textContent=msg;
     $('.dt-shift span').textContent=shifted?t('Undo shift','撤销平移'):t('Shift both','同时平移');
     $('.dt-shift').setAttribute('aria-pressed',String(shifted));
     $('.dt-shift').title=t('Shift all timestamps by ','所有时间戳同时平移 +')+by;
     view.dataset.frame=relative?'relative':'shared';
     view.dataset.shifted=String(shifted);
     for(const b of view.querySelectorAll('[data-frame]'))b.setAttribute('aria-pressed',String((b.dataset.frame==='relative')===relative));
     const hint=$('.dt-frequency');
     if(hint.dataset.frame!==view.dataset.frame){
       hint.dataset.frame=view.dataset.frame;
       hint.innerHTML=(relative?t('Q fixed at zero','以 Q 为零点'):t('Shared clock','共用时间轴'))+'  ·  '+t('Example','示例')+' '+RMAFormula.inline('ω = '+frequency);
     }
     if(clock)Object.assign(clock,{family,interval,values:{...v},other,relative,shifted,lane:lane()});
   }
   // The diagram can move to Q's rotating frame. Both arrows turn by the
   // same amount, leaving the shaded phase difference invariant.
   const origin=offset/(audio?.032:pose?.02:1);
   const ghosts=$('.dt-ghost'),ghostPaths=ghosts.querySelectorAll('path');
   const factors=['s','e'].map(id=>Array.from($('[data-operands='+id+']').children));
   function subtract(i,k,q){
     const [a,b]=factors[i];
     a.textContent=fmt(k,2);
     b.textContent=+q.toFixed(2)<0?'('+fmt(q,2)+')':fmt(q,2);
   }
   const translatedKey=key=>continuous&&(key==='e'||key==='ke');
   const displayOffset=key=>translatedKey(key)?offset*translation:0;
   function paint(c){
     if(!c)return;
     pos=c;
     const dt=translation*offset,du=translation*origin,ds=pose?du:0;
     moveK(c.ke+dt,c.ks);moveQ(c.e+dt,c.s);
     // Numeric operands use rotary units. During a grid change they stay
     // snapped to the chosen samples, just like the two score arguments.
     subtract(0,goal.a+ds,goal.b+ds);subtract(1,goal.c+du,goal.d+du);
     // Sample selectors keep their original indices. Continuous controls
     // display the shifted timestamps used above, without quantizing a drag.
     if(continuous)for(const id of ['ke','e']){
       const input=$('[data-range='+id+']'),[min,max]=fields(v,interval)[id];
       input.min=min+dt;input.max=max+dt;input.value=goal[id]+dt;
       const value=(goal[id]+dt).toFixed(pose?3:2).replace('-','−');
       $('[data-number='+id+']').textContent=value;
       input.setAttribute('aria-valuetext',value);
     }
     ghosts.setAttribute('opacity',translation*.52);
     for(const [i,e,s,y] of [[0,c.ke,c.ks,22],[1,c.e,c.s,88]]){
       ghostPaths[i].setAttribute('d',`M${x(e-s)} ${y}H${x(e)}m0 -4v8`);
     }
     const spanQ=(c.b+ds)*(1-reference),anchorQ=(c.d+du)*(1-reference);
     spanPlane((c.a-c.b+spanQ)*frequency,spanQ*frequency);
     timePlane((c.c-c.d+anchorQ)*frequency,anchorQ*frequency);
     const ke=x(c.ke+dt),qe=x(c.e+dt);
     link.setAttribute('d',`M${ke} 22V55H${qe}V67`);
     tag.setAttribute('transform',`translate(${clamp((ke+qe)/2,62,442)} 55)`);
   }
   const shiftMotion=spring(translation,p=>{translation=p;paint(pos)},null,11);
   const frameMotion=spring(reference,p=>{reference=p;paint(pos)},null,13);
   function stopMotion(){shiftMotion.stop();frameMotion.stop();morph?.stop()}
   // Only the illustration interpolates. Readouts always show a legal sample.
   let morph;
   function render(animate){
     // An anchor selection constrains the span slider that follows it.
     for(const input of controls){
       const key=input.dataset.range,range=fields(v,interval)[key];
       const lag=audio&&key==='ks',disabled=key==='s'&&!interval;
       const [min,max,step=1]=lag?[0,range.length-1]:range;
       input.min=min;input.max=max;
       input.step=continuous?'any':step;
       input.disabled=disabled||min===max;
       $('[data-handle='+key+']').classList.toggle('dt-enabled',!input.disabled);
       if(lag){
         const index=range.findLastIndex(k=>k<=v.ks);
         input.value=Math.max(index,0);v.ks=range[+input.value];
       }else{
         const value=disabled?0:clamp(v[key],min,max);
         input.value=continuous?value:min+Math.round((value-min)/step)*step;
         if(!disabled)v[key]=Number(input.value);
       }
     }
     const c=coords(v,interval);
     const numbers=audio?{...v,s:0}:c;
     const names=audio?[t('Video frame j','视频帧 j'),t('Frame lag','相隔帧数'),t('Audio token c','音频位置 c'),t('Span','跨度')]:
       [t('Anchor e','锚点 e'),t('Span s','跨度 s'),pose?t('Query τ','查询 τ'):t('Anchor e','锚点 e'),t('Span s','跨度 s')];
     controls.forEach((input,i)=>{
       const id=input.dataset.range;
       const term=(!continuous&&!audio&&(id==='ke'||id==='e'))?(id==='ke'||interval?t('Anchor step','锚点步'):t('Query step','查询步')):id==='e'&&!interval&&!pose&&!audio?t('Query time u','查询时刻 u'):names[i];
       const name=(i<2?'K':'Q')+' · '+term,n=numbers[id];
       const val=continuous?n.toFixed(pose?3:2).replace('-','−'):fmt(n);
       input.previousElementSibling.firstChild.textContent=name;
       input.setAttribute('aria-label',name);input.setAttribute('aria-valuetext',val);
       input.previousElementSibling.lastChild.textContent=val;
       const f=(+input.value-input.min)/(input.max-input.min||1);
       input.style.setProperty('--progress',(100*f)+'%');
     });
     describe(c);
     morph?.stop();goal=c;
     if(!animate||!pos||reduced.matches){paint(c);return}
     const start=pos;
     morph=spring(0,p=>{
       const frame={};
       for(const k in goal)frame[k]=mix(start[k],goal[k],p);
       paint(frame);
     },null,25);
     morph.to(1);
   }
   function updateLegend(){
     $('[data-calc=s]').innerHTML=RMAFormula.inline(pose?'(t_i − τ) / 0.02':interval?'s_K − s_Q':'s_K − 0');
     $('[data-calc=e]').innerHTML=RMAFormula.inline(pose?'(t_j − τ) / 0.02':interval?'e_K − e_Q':'e_K − u');
     const vision=t('Visual relation','视觉关系'),touch=t('Tactile relation','触觉关系');
     const pick=(key,a,b)=>`<span class="dt-pick">${[a,b].map((name,i)=>`<button type="button" data-grid="${key}" data-index="${i}" aria-pressed="${Number(!!v[key])===i}">${name}</button>`).join('')}</span>`;
     $('.dt-k').innerHTML='K · '+(generic?t('Source relation','源端关系'):pose?t('Pose pair','位姿对'):both?pick('early','LateQ','EarlyQ'):me&&!interval?pick('touch',t('Vision','视觉'),t('Touch','触觉')):interval&&reverse?touch:vision);
     $('.dt-q').innerHTML='Q · '+(generic?(interval?t('Receiver relation','接收端关系'):t('Native token','原生 token')):pose?t('Motion query','运动查询'):audio?t('Audio token','音频 token'):interval?(reverse?vision:touch):model==='flow'?pick('flow',t('Action','动作'),t('Flow','光流')):t('Action token','动作 token'));
     $('.dt-clock .dt-hint').textContent=both?(v.early?
       t('EarlyQ anchors the pair at the earlier frame. Its signed span is negative.','EarlyQ 以前帧为锚点，有向跨度为负。'):
       t('LateQ anchors the pair at the later frame. Its signed span is positive.','LateQ 以后帧为锚点，有向跨度为正。')):
       v.flow?t('Flow queries and RGB relations use the same steps, 0, 16 and 32.','光流查询与 RGB 关系共用第 0、16、32 步。'):units;
     if(lane()){
       const source=both?(v.early?'EarlyQ':'LateQ'):'RGB';
       $('[data-choice=point] span').textContent=source+' → '+(v.flow?t('Flow','光流'):t('Action','动作'));
     }
   }
   function notify(){
     view.dispatchEvent(new CustomEvent('timingchange',{bubbles:true,detail:{interval,lane:lane()}}));
   }
   function choose(on,animate=true){
     if(on!==interval&&me){
       const prev={...v};
       Object.assign(v,other||defaults);
       v.touch=other?.touch||false;
       if(!reverse&&!v.touch&&!prev.touch){v.ke=prev.ke;v.ks=prev.ks}
       other=prev;
     }
     interval=on;
     view.dataset.query=on?'interval':'point';
     for(const b of view.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String((b.dataset.choice==='interval')===on));
     const h=$('h4');
     h.querySelector('strong').textContent=pose?'Δ-RoPE':on?'Δ-RoPE II':'Δ-RoPE I';
     h.querySelector('span').textContent=pose?t('Endpoint matching','端点匹配'):on?t('Interval query','区间查询'):t('Point query','单时刻查询');
     updateLegend();
     if(animate&&!reduced.matches){
       for(const el of [h,$('.dt-legend')]){
         el.getAnimations().forEach(a=>a.cancel());
         el.animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:250,easing:'cubic-bezier(.2,.72,.27,1)'});
       }
     }
     render(animate);
     notify();
   }
   // Both handles manipulate the same range controls used by the keyboard.
   // Search the allowed grid for discrete observations (including nonuniform lags).
   const axis=$('.dt-axis');
   const timeAt=event=>{
     const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(axis.getScreenCTM().inverse());
     return lo+(p.x-42)*(hi-lo)/436;
   };
   const handleTime=(c,k)=>k==='ks'?c.ke-c.ks:k==='s'?c.e-c.s:c[k];
   let drag;
   axis.onpointerdown=event=>{
     const grip=event.target.closest('.dt-grip.dt-enabled');
     if(!grip||event.button!==0||drag)return;
     const key=grip.dataset.handle;
     drag={key,id:event.pointerId,offset:handleTime(goal,key)-timeAt(event)};
     grip.setPointerCapture(event.pointerId);
     grip.classList.add('dt-held');
   };
   axis.onpointermove=event=>{
     if(!drag||event.pointerId!==drag.id)return;
     const {key}=drag,target=timeAt(event)+drag.offset;
     const input=$('[data-range='+key+']');
     let value=key==='ks'?v.ke-target:key==='s'?v.e-target:target;
     if(!continuous){
       let best=Infinity;
       for(let i=+input.min;i<=+input.max;i+=Number(input.step)){
         const sample=audio&&key==='ks'?fields(v,interval).ks[i]:i;
         const time=handleTime(coords({...v,[key]:sample},interval),key);
         const distance=Math.abs(time-target);
         if(distance<best){value=i;best=distance}
       }
     }
     const before=input.value;
     input.value=clamp(value+displayOffset(key),+input.min,+input.max);
     if(input.value!==before)input.dispatchEvent(new Event('input',{bubbles:true}));
   };
   axis.onlostpointercapture=event=>{
     if(event.pointerId===drag?.id){drag=null;event.target.classList.remove('dt-held')}
   };
   view.oninput=event=>{
     const input=event.target,k=input.dataset.range;
     if(!k)return;
     v[k]=audio&&k==='ks'?fields(v,interval).ks[+input.value]:+input.value-displayOffset(k);
     render(!continuous);
   };
   view.onclick=event=>{
     if(event.target.closest('.dt-shift')){
       shifted=!shifted;describe(goal);shiftMotion.to(shifted?1:0);return;
     }
     const frame=event.target.closest('button[data-frame]');
     if(frame){
       relative=frame.dataset.frame==='relative';
       describe(goal);frameMotion.to(relative?1:0);return;
     }
     const b=event.target.closest('[data-choice]');
     if(b&&b.getAttribute('aria-pressed')==='false')choose(!interval);
     const grid=event.target.closest('[data-grid]');
     if(grid&&grid.getAttribute('aria-pressed')==='false'){
       const key=grid.dataset.grid,next=grid.dataset.index==='1',focus=grid.matches(':focus-visible');
       if(key==='touch'){v.touch=next;v.ke=next?(early?4:12):defaults.ke;v.ks=next?4:defaults.ks}
       if(key==='flow')selectLane(next?'flow':'action');
       if(key==='early')selectLane(next?'early':'late');
       updateLegend();render(true);notify();
       if(focus)$('.dt-pick [aria-pressed=true]')?.focus({preventScroll:true});
     }
     if(event.target.closest('.dt-reset')){
       Object.assign(v,defaults,{flow:false,touch:false,early:false});other=null;
       shifted=false;relative=true;shiftMotion.to(0);frameMotion.to(1);
       updateLegend();render(true);notify();
     }
   };
   choose(interval,false);
   // The compact comparison dialog reuses the same time controls without
   // constructing a second architecture diagram behind them.
   if(!svg){
     const back=$('.dt-return');
     back.disabled=true;back.removeAttribute('title');back.removeAttribute('data-action');
     back.querySelector('svg').remove();
     return ()=>{stopMotion();view.remove()};
   }
   // Fly the actual Stage 2 artwork into the corner, then hand it off to
   // full-size HTML controls. The architecture remains mounted for the return.
   const dock=$('.dt-dock');
   const portrait=svg.dataset.layout==='portrait';
   const clip=portrait?[25,191,370,152]:[344,5,512,222];
   const fly=document.createElementNS(svg.namespaceURI,'svg');
   fly.setAttribute('class','dt-flight');
   fly.setAttribute('aria-hidden','true');
   fly.setAttribute('viewBox',clip.join(' '));fly.setAttribute('preserveAspectRatio','none');
   const copy=svg.querySelector('.rma-p2').cloneNode(true);
   copy.removeAttribute('class');
   copy.querySelectorAll('.rma-wire circle, .receiver-timing, .plain-choice').forEach(el=>el.remove());
   for(const el of [copy,...copy.querySelectorAll('[data-action],[data-read]')]){
     for(const key of ['data-action','data-key','data-read'])el.removeAttribute(key);
   }
   fly.append(copy);root.append(fly);
   root.classList.add('dt-host');
   let progress=instant?1:0,layout,opened=false;
   function measure(){
     const parent=root.getBoundingClientRect(),from=svg.getBoundingClientRect();
     const to={left:dock.offsetLeft+view.offsetLeft+view.clientLeft,top:dock.offsetTop+view.offsetTop+view.clientTop,width:dock.offsetWidth,height:dock.offsetHeight};
     const ratio=from.width/svg.viewBox.baseVal.width;
     const [x,y,w,h]=clip.map(n=>n*ratio);
     layout={x:x+from.left-parent.left,y:y+from.top-parent.top,w,h,
       tx:to.left,ty:to.top,tw:to.width,th:to.height,
       h1:from.height,h2:view.offsetHeight};
     fly.style.width=w+'px';fly.style.height=h+'px';
     draw(progress);
   }
   function draw(p){
     progress=p;
     const a=layout,focus=clamp(p*2.5),end=clamp((p-.84)/.15);
     const dx=mix(a.x,a.tx,p),dy=mix(a.y,a.ty,p),w=mix(a.w,a.tw,p),h=mix(a.h,a.th,p);
     const rise=(1-p)*14;
     root.style.height=mix(a.h1,a.h2,p)+'px';
     svg.style.opacity=1-focus;
     view.style.opacity=clamp((p-.33)*2.05);
     view.style.transform=p===1?'none':`translateY(${(1-p)*14}px)`;
     dock.style.opacity=end;
     dock.style.transform=p===1?'none':`translate3d(${dx-a.tx}px,${dy-a.ty-rise}px,0) scale(${w/a.tw},${h/a.th})`;
     fly.style.opacity=Math.min(clamp(p*15),1-end);
     fly.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${w/a.w},${h/a.h})`;
   }
   const observer=new ResizeObserver(measure);
   const travel=spring(progress,draw,p=>{if(!p)dispose() },16);
   function dispose(){
     travel.stop();stopMotion();observer.disconnect();
     view.remove();fly.remove();
     root.classList.remove('dt-host');root.style.removeProperty('height');
     svg.style.removeProperty('opacity');svg.removeAttribute('aria-hidden');svg.classList.remove('dt-active');
     active.delete(root);
   }
   measure();observer.observe(svg);observer.observe(view);
   return {dispose,show(open,type){
     if(open&&paired&&(type==='interval')!==interval)choose(type==='interval');
     if(open&&selectLane(clock?.lane)){updateLegend();render(true);notify()}
     if(open===opened)return;
     opened=open;
     svg.classList.toggle('dt-active',open);
     svg.setAttribute('aria-hidden',String(open));view.inert=!open;
     travel.to(open?1:0);
   }};
 }
 function present(root,svg,params,initial,clock,show,instant){
   let scene=active.get(root);
   if(show&&!scene){
     scene=create(root,svg,params,initial,clock,instant);
     active.set(root,scene);
   }
   scene?.show(show,initial);
 }
 window.RMATiming={present,dispose:root=>active.get(root)?.dispose(),
   compare:(node,params,query,values)=>create(node,null,params,query,values,true)
 };
})();
