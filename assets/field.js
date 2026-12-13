/* Figure 1a. The unmodified illustration and the SVG share a 1448 × 1086
   coordinate system. The moving traces explain the analogy, not measured anatomy. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const svg = $('tracts'), figure = svg.closest('figure'), play = $('motion');
  const switches = [...$('pathways').querySelectorAll('button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isCN = () => document.documentElement.lang.startsWith('zh');
  const native = '#198895', amber = '#d47b31';
  const caOutline = 'M346 444 C337 367 483 324 630 327 C770 324 983 376 991 456 C998 533 907 535 819 521 C707 499 693 498 598 519 C492 545 351 525 346 444Z';
  const icons = {
    pose:'<path d="M-21 21 0 3V-24M0 3H25M-14 22h-8l1-9M-6-18l6-6 6 6M20-3l6 6-6 6"/><circle cx="0" cy="3" r="4" fill="currentColor"/>',
    flow:'<path d="m-25-6 12-12m-10 0h10v10M-6-6 6-18m-10 0H6v10m7 2 12-12m-10 0h10v10M-25 6l12 12m-10 0h10V8M-6 6 6 18m-10 0H6V8m7-2 12 12m-10 0h10V8"/>',
    sound:'<path d="M-24 -4V4M-16-10V10M-8-19V19M0-26V26M8-14V14M16-20V20M24-5V5"/>',
    touch:'<path d="M-5 12-3-17C-3-25 6-25 6-17L7-3 20 0Q24 1 23 7L19 24H-4L-19 10Q-21 0-13 5L-5 12M-12-11A15 15 0 1 1 16-11"/>',
    vision:'<rect x="-24" y="-17" rx="5" width="48" height="34"/><path d="M-6-8 8 0-6 8Z" fill="currentColor" stroke-width="2"/>',
    action:'<path d="M-25 23H7V14H-25ZM-18 13V-3L-1-19 15-10 23 2M14 8 22 2 28 9"/><circle cx="-18" cy="-3" r="5" fill="white"/><circle cx="0" cy="-19" r="5" fill="white"/><circle cx="15" cy="-10" r="4" fill="white"/>',
    motion:'<path d="M-18-15C-1-32 20-20 20-4 20 12 0 17-9 7S-5-11 3-6M-17-23l-2 9 10 1M-22 22H21M14 16l7 6-7 5"/>'
  };
  const modalities = [
    ['pose',169,387,'Pose','位姿'], ['flow',367,151,'Optical flow','光流'],
    ['sound',732,97,'Audio','音频'], ['touch',1068,236,'Touch','触觉'],
    ['vision',1202,474,'Vision','视觉'], ['action',1013,807,'Action','动作'],
    ['motion',219,615,'Motion','运动']
  ];
  // Each curve starts at the corresponding modality and ends on its loop.
  const caBranches = [
    'M169 387 C252 369 298 430 353 435',
    'M367 151 C370 272 475 265 503 340',
    'M732 97 Q654 204 608 329',
    'M1068 236 C1005 246 985 352 852 363',
    'M1202 474 C1109 477 1084 425 990 447',
    'M1013 807 C942 702 745 779 782 514',
    'M219 615 C304 648 349 557 484 528'
  ];
  const additional = [
    'M169 387 C206 339 240 340 301 339',
    'M367 151 C437 167 452 234 489 237',
    'M732 97 Q772 151 738 194',
    'M1068 236 Q984 236 945 259',
    'M1202 474 Q1152 549 1044 525',
    'M1013 807 C964 736 832 696 845 622',
    'M219 615 Q359 635 437 586'
  ];
  // Both closed paths start at twelve o'clock and run clockwise. Each
  // branch lands on a point of its loop, including the two lower RMA bends.
  const core = 'M665 329 Q770 333 852 363 C923 389 984 409 990 447 C1001 529 910 533 782 514 C657 496 592 534 484 528 C409 524 348 500 353 435 C357 385 417 356 503 340 Q554 331 608 329 Q638 328 665 329Z';
  const rim = 'M705 194 Q722 193 738 194 C812 198 888 221 945 259 C1034 319 1096 441 1044 525 C1005 581 898 583 857 614 Q843 626 845 622 C862 568 841 537 797 537 C695 537 694 674 603 721 Q590 728 599 716 C666 614 592 606 437 586 C267 564 201 454 301 339 C347 286 411 263 489 237 Q607 197 705 194Z';
  const path=(d,c,width=2,opacity=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}"/>`;
  const junctions=(branches,color)=>branches.map((d,i)=>`
    <g class="exchange" data-modality="${modalities[i][0]}" color="${color}" opacity=".54">
      <path class="guide" d="${d}" fill="none" stroke="none"/>
    </g>`).join('');
  const orbitRail=(d,color)=>path(d,'white',9,.78)+path(d,color,4.7);
  // Paint the circulating markers last so crossings never cover their rims.
  const orbit=(d,color)=>`<g class="orbit" color="${color}">
    <path class="guide" d="${d}" fill="none" stroke="none"/>
  </g>`;
  const tracks=[];
  // Grade the orbit in short sections. A single gradient across the sharp
  // lower bend would brighten the old end as it folds back near the head.
  // Luminous near the bead, then saturated against the pale brain image.
  // Consecutive sections share exact colors and opacity at each join.
  const orbitStops={
    cyan:['#89fff9','#00dce8','#009ff4','#0076dd','#0076dd'],
    orange:['#fff296','#ffad08','#ff6100','#ef3e02','#ef3e02']
  };
  function comet(id,start=1,end=0,from='currentColor',to=from){
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse">
      <stop stop-color="${from}" stop-opacity="${start}"/>
      <stop offset="1" stop-color="${to}" stop-opacity="${end}"/>
    </linearGradient><path class="trail" fill="url(#${id})"/>`;
  }
  function tail(points,at,span,loop,gradients){
    const count=points.length-1,extent=loop?span:Math.min(at,span);
    const steps=loop?32:10,section=steps/gradients.length;
    let left='',right='',gradient;
    for(let i=0;i<=steps;i++){
      const t=i/steps,raw=at-extent*t;
      const index=raw<0&&loop?count+raw:Math.max(0,raw);
      const k=Math.min(count-1,Math.floor(index)),f=index-k;
      const a=points[k],b=points[k+1],dx=b.x-a.x,dy=b.y-a.y;
      const x=a.x+f*dx,y=a.y+f*dy;
      const r=(loop?10.5:6)*(1-t*t)/Math.max(.001,Math.hypot(dx,dy));
      const l=(x-r*dy).toFixed(1)+' '+(y+r*dx).toFixed(1)+' ';
      const h=(x+r*dy).toFixed(1)+' '+(y-r*dx).toFixed(1)+' ';
      if(i%section===0){
        if(i){
          gradient.x2.baseVal.value=x;gradient.y2.baseVal.value=y;
          gradient.nextElementSibling.setAttribute('d','M'+left+l+h+right+'Z');
        }
        if(i===steps)break;
        gradient=gradients[i/section];
        gradient.x1.baseVal.value=x;gradient.y1.baseVal.value=y;
        left='';right='';
      }
      left+=l;right=h+right;
    }
  }
  // A filled bead marks a message. A larger hollow bead stays on the loop.
  function pulse(group,points,offset,loop){
    const halo=group.getAttribute('color')===native?'cyan':'orange';
    const ink=loop?(halo==='cyan'?'#097c88':'#cc6418'):'currentColor';
    const id='comet-'+tracks.length;
    const opacity=[1,1,.94,.53,0],colors=orbitStops[halo];
    group.insertAdjacentHTML('beforeend',`<g class="pulse" color="${ink}">
      ${loop?opacity.slice(1).map((end,i)=>comet(id+'-'+i,opacity[i],end,colors[i],colors[i+1])).join(''):comet(id)+comet(id+'-wake')}
      <g class="head">
        ${loop?`<circle r="41" fill="url(#${halo}-halo)"/><circle r="23" fill="white"/><circle r="15.5" stroke="currentColor" stroke-width="9" fill="white"/>`
              :'<path class="direction" d="M11 -7.5 18 0 11 7.5" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/><circle r="9.2" stroke="white" stroke-width="2.8" fill="currentColor"/>'}
      </g>
    </g>`);
    const marker=group.lastElementChild;
    const gradients=Array.from(marker.querySelectorAll('linearGradient'));
    const wakeGradient=loop?null:gradients.pop();
    const span=loop?70:36;
    // A just-arrived tail dissipates while the return signal is already
    // departing. Its geometry stays fixed and only needs to be built once.
    if(!loop)tail(points,points.length-1,span,false,[wakeGradient]);
    tracks.push({points,offset,loop,span,gradients,wake:wakeGradient?.nextElementSibling,
      relation:halo==='orange',head:marker.lastElementChild});
  }
  function connect(group){
    const guide=group.querySelector('.guide'),length=guide.getTotalLength();
    const node=guide.getPointAtLength(0);
    // Trim to the visible edge of the modality icon. Travel under an icon
    // would delay the apparent launch by a different amount on every branch.
    let low=0,high=length;
    for(let i=0;i<14;i++){
      const m=(low+high)/2,p=guide.getPointAtLength(m);
      if(Math.hypot(p.x-node.x,p.y-node.y)<47)low=m;
      else high=m;
    }
    const steps=100;
    const axis=Array.from({length:steps+1},(_,i)=>guide.getPointAtLength(high+(length-high)*i/steps));
    const lanes=[1,-1].map(side=>axis.map((p,i)=>{
      const a=axis[Math.max(0,i-1)],b=axis[Math.min(steps,i+1)];
      const dx=b.x-a.x,dy=b.y-a.y;
      const shift=side*12*Math.sin(Math.PI*i/steps)/Math.hypot(dx,dy);
      return {x:p.x-shift*dy,y:p.y+shift*dx};
    }));
    const lines=lanes.map(lane=>'M'+lane.map(p=>p.x.toFixed(2)+' '+p.y.toFixed(2)).join('L')).join(' ');
    guide.setAttribute('d',lines);
    guide.setAttribute('stroke','white');
    guide.setAttribute('stroke-width','5.6');
    guide.setAttribute('opacity','.76');
    group.insertAdjacentHTML('beforeend',path(lines,'currentColor',2.4,.73));
    const end=axis[steps];
    group.insertAdjacentHTML('beforeend',`<circle class="activation" cx="${end.x}" cy="${end.y}" r="11" fill="none" stroke-width="3" stroke="currentColor"/>`);
    // Reversing only the second lane keeps the messages on opposite sides
    // as they meet and guarantees identical endpoints and flight times.
    pulse(group,lanes[0],0,false);
    pulse(group,lanes[1].reverse(),0,false);
  }
  function circulate(group){
    const guide=group.querySelector('.guide'),length=guide.getTotalLength();
    // Fractions of each outline at top, right, bottom and left. Interpolate
    // the small arc-length corrections so both beads pass each axis together.
    const stops=group.getAttribute('color')===native
      ? [0,.247,.505,.757,1]
      : [-.017,.21,.477,.76,.983];
    const points=Array.from({length:801},(_,i)=>{
      const q=Math.min(3,Math.floor(i/200)),u=i/200-q;
      const phase=stops[q]+u/4+(stops[q+1]-stops[q]-.25)*u*u*(3-2*u);
      return guide.getPointAtLength(length*((phase+1)%1));
    });
    for(const offset of [0,.5])pulse(group,points,offset,true);
    return points;
  }
  const whiteFibres=Array.from({length:7},(_,i)=>{
    const y=(i-3)*1.6;
    const d=`M342 ${437+y*2} C371 ${332+y*4} 613 ${303+y*4} 761 ${341+y*3} S958 ${378+y*3} 991 ${454+y*1.8}`;
    const d2=`M348 ${447+y*1.5} C417 ${562+y*4} 539 ${522+y*4} 671 ${507+y*3} S924 ${571+y*4} 990 ${457+y*1.9}`;
    return path(d,i%3===0?'white':native,1.8,i%3===0?.85:.23)+path(d2,i%3===0?'white':native,1.6,i%3===0?.83:.23);
  }).join('');
  const extraFibres=Array.from({length:5},(_,i)=>{
    const y=(i-2)*1.6;
    return path(`M420 ${580+y*2} C217 ${520+y*10} 233 ${372+y*5} 395 ${288+y*8} C565 ${190+y*6} 789 ${144+y*9} 964 ${279+y*5} C1168 ${457+y*8} 1003 ${576+y*3} 872 ${597+y*3}`,i%2?'#fff':'#e69450',2,.38);
  }).join('');
  // Keep the original brain still. Signal packets, branch glows and the outer
  // relation pathway are animated as distinct vector layers.
  svg.innerHTML=`<defs>
    <path id="relation-title-arc" d="M302 420 C410 266 866 214 1018 415"/>
    <radialGradient id="nativeFill" cx=".45" cy=".47" r=".66">
      <stop offset=".17" stop-color="#f6ffff"/><stop offset=".56" stop-color="#d5f3f2"/>
      <stop offset="1" stop-color="#8ad4d2"/></radialGradient>
    <radialGradient id="relationFill" cx=".5" cy=".47" r=".62">
      <stop stop-color="#fffbf2"/><stop offset=".6" stop-color="#ffedd3"/><stop offset="1" stop-color="#efb779"/></radialGradient>
    <radialGradient id="cyan-halo"><stop stop-color="#128685" stop-opacity=".95"/><stop offset="1" stop-color="#4fbbbd" stop-opacity="0"/></radialGradient>
    <radialGradient id="orange-halo"><stop stop-color="#e88230"/><stop offset="1" stop-color="#efa966" stop-opacity="0"/></radialGradient>
    <radialGradient id="nodeHalo"><stop stop-color="white"/><stop offset=".54" stop-color="#fff"/><stop offset="1" stop-color="#b0cfcf" stop-opacity="0"/></radialGradient>
    <filter id="blurFlow" x="-.25" y="-.45" width="1.5" height="1.9"><feGaussianBlur stdDeviation="12"/></filter>
    </defs>
    <g class="enhancement" id="shell" fill="url(#relationFill)" stroke="white" stroke-width="10">
      <path id="envelope" d="${rim}"/>
      <use href="#envelope" fill="none" stroke="${amber}" stroke-width="5"/>
      <g id="outer-fibres">${extraFibres}</g>
    </g>
    <g id="base-fibres">
      <path d="${caOutline}" fill="#48acb5" opacity=".47" filter="url(#blurFlow)"/>
      <path d="${caOutline}" fill="url(#nativeFill)" stroke="${native}" stroke-width="4"/>
      ${whiteFibres}
      ${orbitRail(core,native)}
    </g>
    ${modalities.map(([key,x,y,word])=>`<g transform="translate(${x} ${y})">
      <title>${word}</title>
      <circle r="74" fill="url(#nodeHalo)"/>
      <circle r="45" fill="#fffefa" stroke="#afc3c5" stroke-width="2.5"/>
      <circle class="activation" r="48" fill="none" stroke-width="3" stroke="${native}"/>
      <g fill="none" stroke="currentColor" stroke-width="4.4" transform="scale(1.09)" style="color:#31565d">${icons[key]}</g>
    </g>`).join('')}
    <g id="ca-exchange">${junctions(caBranches,native)}</g>
    <g class="enhancement" id="rma-exchange">${junctions(additional,amber)}</g>
    ${orbit(core,native)}
    <g class="enhancement" id="relation-orbit">${orbit(rim,amber)}</g>
    <g text-anchor="middle" font-weight="600" lang="en">
      <text x="665" y="452" id="ca-label" fill="#075a63" font-size="65">Cross Attention</text>
      <text id="relation-label" class="enhancement" fill="#8f4111" font-size="52" stroke="#ffefd8" stroke-width="6" paint-order="stroke"><textPath href="#relation-title-arc" startOffset="50%">+ Relation-Mediated Attention</textPath></text>
    </g>`;
  svg.querySelectorAll('.exchange').forEach(connect);
  const [inner,outer]=Array.from(svg.querySelectorAll('.orbit'),circulate);
  const shell=$('shell'),envelope=$('envelope'),outerFibres=$('outer-fibres');
  const relationLabel=$('relation-label'),relationOrbit=$('relation-orbit'),relationLinks=$('rma-exchange');
  const lights=Array.from(svg.querySelectorAll('.activation'),el=>({el,r:el.r.baseVal.value}));
  const lead=.75,grow=.85,flight=2.1,lap=4;
  let active='rma',playing=!reduced.matches,visible=true,raf=0,last=0;
  let opening=playing,elapsed=playing?0:flight*.25,amount=playing?0:1,wait=playing?lead:0;

  // The two contours share 800 phase samples. Move the outer rail and its
  // markers out together, without changing the native CA path or its clock.
  let spread=-1,contour=outer;
  const smooth=t=>t*t*(3-2*t);
  function expand(){
    const next=smooth(amount);
    if(next===spread)return;
    spread=next;
    const details=smooth(Math.max(0,(spread-.68)/.32));
    shell.setAttribute('opacity',Math.min(1,spread*4));
    relationOrbit.setAttribute('opacity',Math.min(1,spread*2.5));
    for(const el of [outerFibres,relationLinks])el.setAttribute('opacity',details);
    // Reveal the name only as its band reaches full width.
    relationLabel.setAttribute('opacity',smooth(Math.max(0,(spread-.9)/.1)));
    if(spread===0)return;
    if(spread===1){
      contour=outer;
      envelope.setAttribute('d',rim);
      return;
    }
    contour=outer.map((p,i)=>({
      x:inner[i].x+(p.x-inner[i].x)*spread,
      y:inner[i].y+(p.y-inner[i].y)*spread
    }));
    let d='M';
    for(let i=0;i<800;i+=3)d+=contour[i].x.toFixed(1)+' '+contour[i].y.toFixed(1)+' ';
    envelope.setAttribute('d',d+'Z');
  }
  function position(track,t){
    const {loop,head,span,gradients,wake}=track;
    const points=loop&&track.relation?contour:track.points;
    const count=points.length-1,at=t*count;
    const k=Math.min(count-1,Math.floor(at)),u=at-k;
    const a=points[k],b=points[k+1];
    const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
    // Orient each exchange tip along its own lane, including the return trip.
    const turn=loop?'':` rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`;
    // Let the bead alone touch the destination so the tip stays outside each icon.
    if(!loop){
      head.firstElementChild.setAttribute('opacity',Math.min(1,t*15,(1-t)*8));
      wake.setAttribute('opacity',Math.max(0,1-at/span)**3);
    }
    head.setAttribute('transform',`translate(${x} ${y})${turn}`);
    tail(points,at,span,loop,gradients);
  }
  function draw(){
    expand();
    if(opening&&amount>=.5){
      opening=false;
      markSelection(active);
    }
    // Both lanes share their endpoints. Wrapping this clock hands off
    // every signal directly to the return lane, without a resting frame.
    const cycle=elapsed%flight,progress=cycle/flight;
    const phase=(elapsed/lap+.069)%1;
    for(const track of tracks){
      if(track.relation&&spread===0)continue;
      position(track,track.loop?(phase+track.offset)%1:progress);
    }
    const wave=Math.min(1,cycle/.46);
    lights.forEach(({el,r})=>{
      el.setAttribute('r',r+wave*17);
      el.setAttribute('opacity',.53*(1-wave));
    });
  }
  function frame(now){
    if(!playing||!visible||document.hidden){raf=last=0;return}
    if(!last||now-last>=15){
      const dt=last?Math.min(.25,(now-last)/1000):0;last=now;elapsed+=dt;
      const step=Math.max(0,dt-wait);
      wait=Math.max(0,wait-dt);
      amount=active==='rma'?Math.min(1,amount+step/grow):Math.max(0,amount-step/.54);
      draw();
    }
    raf=requestAnimationFrame(frame);
  }
  function loop(){
    if(playing&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);
  }
  function labels(){
    const zh=isCN(), enhanced=figure.dataset.pathway==='rma';
    $('brain-caption').innerHTML=enhanced
      ? (zh?'在 <b>CA</b> 的特征通路旁，<b>RMA</b> 新增了关系通路。':'<b>CA</b> transfers features.<br> <b>RMA</b> adds a pathway for relations.')
      : (zh?'白质连接脑区，<b>CA</b> 在模态间传递特征。':'<b>CA</b> links modalities<br> as white matter links brain regions.');
    $('field').setAttribute('aria-label',zh
      ? '青色内环是原生交叉注意力。'+(enhanced?'RMA 保留 CA，并增加橙色的关系通路。':'')+'实心点表示各模态与白质之间的双向交换，空心圈沿环路顺时针转动。'
      : 'The teal loop is native cross-attention. '+(enhanced?'RMA keeps this loop and adds the orange path for relations. ':'')+'Solid dots exchange signals in both directions. Hollow rings circulate clockwise.');
    switches[0].title=zh?'只显示原生交叉注意力':'Show native cross-attention';
    switches[1].title=zh?'在交叉注意力上增加关系通路':'Extend cross-attention with a relation pathway';
    svg.querySelectorAll('title').forEach((el,i)=>el.textContent=modalities[i][zh?4:3]);
    play.dataset.play=playing?'on':'off';
    play.title=playing?(zh?'暂停动画':'Pause animation'):(zh?'播放动画':'Play animation');
    play.setAttribute('aria-label',play.title);
    loop();
  }
  function finish(){
    amount=active==='rma'?1:0;wait=0;draw();
  }
  function markSelection(mode){
    figure.dataset.pathway=mode;
    switches.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.pathway===mode)));
    labels();
  }
  switches.forEach(button=>button.addEventListener('click',()=>{
    opening=false;
    active=button.dataset.pathway;wait=0;
    markSelection(active);
    if(!playing)finish();
  }));
  play.addEventListener('click',()=>{
    playing=!playing;
    if(!playing)finish();
    labels();
  });
  reduced.addEventListener('change',event=>{playing=!event.matches;finish();labels()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;loop()}).observe(figure);
  document.addEventListener('visibilitychange',loop);
  document.addEventListener('languagechange',labels);
  draw();markSelection(opening?'ca':'rma');
})();
