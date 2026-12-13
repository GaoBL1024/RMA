/* Each selection owns the diagram, its highlighted measurement and the
   Playground link. Sharing compares layouts, not benchmark scores. */
(() => {
  'use strict';
  const root=document.getElementById('research');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let zh=false,active='fast',paused=reduce.matches;
  const order=['fast','me','audio','flow'];
  const mode={fast:'early',me:'bridge-late',audio:'main-late',flow:'unified'};
  const chosen={fast:0,me:0,audio:0};
  const t = (en,cn) => zh ? cn : en;
  const text = (v,d=2) => Number(v).toFixed(d);
  const delta = n => (n>0?'+':n<0?'−':'') + text(Math.abs(n)) + ' pp';
  const arrow = '<svg aria-hidden="true"><use href="#next"/></svg>';
  const svg = (d,extra='') => `<svg viewBox="0 0 36 32" aria-hidden="true" class="rq-glyph"><path d="${d}"/>${extra}</svg>`;
  const symbol = {
    me:svg('M4 24h3C15 24 16 8 26 8h6m-5-4 5 4-5 4',
      '<path d="M4 8h4c8 0 11 16 18 16h6m-5-4 5 4-5 4" class="rq-alt"/>'),
    fast:svg('M3 10h29m-6-6 6 6-6 6','<path d="M32 22H3m6-6-6 6 6 6" class="rq-alt"/>'),
    audio:svg('M3 24Q18-15 33 24M3 27h30','<path d="M17 24Q25 3 33 24" class="rq-alt"/>'),
    flow:svg('M3 16h8c9 0 7-10 15-10h6m-4-4 4 4-4 4',
      '<path d="M11 16c9 0 7 10 15 10h6m-4-4 4 4-4 4" class="rq-alt"/>')
  };
  const me = [
    {native:56.82,late:[49.16,57.50],early:[55.48,51.20]},
    {native:87.88,late:[87.64,88.14],early:[87.88,87.98]},
    {native:72.35,late:[68.40,72.82],early:[71.68,69.59]}
  ];
  const fast=[
    ['early','EarlyQ',98.667,294],['late','LateQ',98.350,294],['both','Both',97.950,588]
  ];
  // Figure 5. Direction-aligned percentage change vs. Native, calculated
  // using reference_metrics.json at source precision. Main5 uses LateQ.
  const nativeAudio=[null,'0.9507','65.33268','0.6306'];
  const audio=[
    {id:'adjacent',name:'Adjacent1',pairs:63,gaps:[1],gains:[-1.34,-2.14,-1.26,-.85],raw:[null,'0.9711','66.15475','0.6360'],wins:0},
    {id:'short',name:'Short3',pairs:185,gaps:[1,2,4],gains:[-.87,-4.70,-.70,.74],raw:[null,'0.9954','65.78932','0.6260'],wins:2},
    {id:'main-late',name:'Main5',pairs:289,gaps:[1,2,4,8,16],gains:[.78,2.73,1.25,1.21],raw:[null,'0.9248','64.51388','0.6230'],wins:9},
    {id:'wide',name:'Wide8',pairs:377,gaps:[1,2,4,8,16,24,32,48],gains:[-.18,.17,-.60,1.07],raw:[null,'0.9491','65.72386','0.6239'],wins:4}
  ];
  const model={fast:'FastWAM',me:'ME-Dex',audio:'MMAudio',flow:'FlowWAM'};
  const modelKey=()=>active==='flow'&&mode.flow==='mot'?'fast':active;
  const modelModes=()=>({
    fast:mode.fast,me:mode.me,audio:mode.audio,flow:'rma'
  })[active];
  const gain=n=>(n>0?'+':n<0?'−':'')+text(Math.abs(n))+'%';
  const topic=()=>({
    fast:{title:t('Direction','查询方向'),question:t('Which frame supplies the query?','哪一帧提供查询？'),
      bench:'LIBERO',options:[t('Success ↑','成功率 ↑'),t('Tokens','关系数量')],table:t('Table 2','表 2'),page:6,
      next:t('Can a learned anchor outperform either endpoint with the same 294 relations?','保持 294 条关系不变，学习得到的锚点能否优于固定端点？'),
      limits:t('Mean success over three training seeds and 2,000 episodes per seed. Reversing the query changes the content, time coordinates and visibility. Both directions use separate softmaxes and gates. All settings add the same number of parameters.','成功率为三个训练种子的均值，每个种子评估 2,000 回合。交换查询端点会同时改变关系内容、时间坐标与可见范围。双向构造分别使用独立的 softmax 和门控。三种构造增加的参数量相同。')},
    me:{title:t('Composition','关系组合'),question:t('Should touch read vision before action?','动作读取前，触觉要先读视觉吗？'),
      bench:'RoboTwin',options:['Random','Clean',t('Mean','平均')],table:t('Table 3','表 3'),page:7,
      next:t('Could each tactile relation learn how much visual information to retain?','能否让每条触觉关系自行决定保留多少视觉信息？'),
      limits:t('Success is measured on the same 5,000 episodes per domain using one training seed. The final column compares Bridge with Direct at a fixed query direction. Bridge updates touch with a gated visual readout. Action then reads both banks with one joint softmax.','各设置使用同一个训练种子，每个域评估相同的 5,000 个样例。末列是同一方向下桥接相对直接读取的变化。桥接使用门控视觉读出更新触觉关系，随后动作通过一次联合 softmax 读取两组关系。')},
    audio:{title:t('Time span','时间跨度'),question:t('How far apart should frames be?','相隔多远的视频帧适合配对？'),
      bench:'VGGSound',options:[t('Mean · 9','九项均值'),'FD-VGG','FD-PASST','DeSync'],table:t('Fig. 5','图 5'),page:8,
      next:t('At a new frame rate, should the model preserve the number of frames or the duration in seconds?','切换帧率后，应该保持间隔帧数，还是保持实际时长？'),
      limits:t('Changes are relative to Native on 15,221 clips. Positive values indicate improvement, including reductions in error. The mean weights all nine metrics equally. Main5 uses LateQ. The arcs show selected gaps from one illustrative frame, equally spaced for legibility. Each valid frame pair yields seven relation tokens.','相对原生模型在 15,221 个视频片段上的变化统一按改善方向计算，正值表示改善。均值对九项指标等权计算。Main5 使用 LateQ。弧线从同一帧出发，横轴按候选间隔等距示意。每个有效帧对产生 7 个关系 token。')},
    flow:{title:t('Sharing','关系共享'),question:t('Where can a relation be reused?','一组关系可以被哪些模态复用？'),
      bench:'',options:[],table:t('Section 4.7','第 4.7 节'),page:8,
      next:t('When should receivers share a relation bank and when should each build its own?','什么时候让接收端共享关系库，什么时候分别构造更合适？'),
      limits:t('MoT denotes Mixture of Transformers. FastWAM uses separate video and action experts. In FlowWAM, RGB and flow share the Wan2.2 backbone. Action remains a separate stream. Both receivers use the same set of RGB relations with independent readout projections.','MoT 指 Mixture of Transformers。FastWAM 的视频与动作各有一个专家。FlowWAM 将 RGB 和光流放在同一个 Wan2.2 主干内，动作保留独立通路。两个接收端共用同一组 RGB 关系，各自使用独立的读取投影。')}
  });
  function experimentLink(){
    const search=new URLSearchParams({model:modelKey(),mode:modelModes(),lang:zh?'zh':'en'});
    if(active==='fast')search.set('study','abl');
    if(active!=='flow'){
      search.set('metric',({fast:0,me:[1,0,2][chosen.me],audio:[2,2,4,0][chosen.audio]})[active]);
      search.set('stage',active==='me'?2:1);
    }
    return 'playground.html?'+search;
  }
  function modalities(){
    const labels={vision:active==='flow'&&mode.flow==='unified'?'RGB':active==='audio'?t('Video','视频'):t('Vision','视觉'),touch:t('Touch','触觉'),action:t('Action','动作'),audio:t('Audio','音频'),flow:t('Flow','光流')};
    const icon=k=>`<span>${RMAFlow.icon(k)}${labels[k]}</span>`;
    return `<b>${model[modelKey()]}</b>${icon('vision')}${active==='me'?'+ '+icon('touch'):''}${arrow}${modelKey()==='flow'?icon('flow')+' + ':''}${icon(active==='audio'?'audio':'action')}`;
  }
  const config=(key,body,extra='')=>`<button type="button" data-config="${key}" aria-controls="rq-figure rq-route" aria-pressed="${mode[active]===key}" ${extra}>${body}</button>`;
  function measurements(){
    const i=chosen[active];
    if(active==='fast')return `<div class="rq-cards">${fast.map(([id,title,v,count])=>config(id,`<span>${id==='both'?t('Both','双向'):title}</span>
       <strong>${i?count:text(v,3)+'%'}</strong><small>${i?text(v,3)+'%':count+t(' tokens',' 个关系')}</small>`)).join('')}</div>`;
    if(active==='me'){
      const score=me[i];
      return `<div class="rq-matrix">
        <span aria-hidden="true"></span><small>Direct</small><small>Bridge</small><small>Δ (pp)</small>
        ${['late','early'].map(k=>`<b>${k==='late'?'LateQ':'EarlyQ'}</b>
          ${['direct','bridge'].map((path,j)=>config(path+'-'+k,text(score[k][j])+'%',`aria-label="${path} ${k}Q ${text(score[k][j])}%"`)).join('')}
          <span data-difference="${k}">${delta(score[k][1]-score[k][0]).replace(' pp','')}</span>`).join('')}
      </div>`;
    }
    if(active==='audio'){
      // All four columns use the same scale, including the zero baseline.
      const scale=[1.6,5,1.6,1.6][i];
      return `<div class="rq-bars">${audio.map(item=>{
        const v=item.gains[i];
        return config(item.id,`<span class="rq-barplot"><i style="height:${Math.abs(v)/scale*50}%" class="${v<0?'rq-negative':'rq-positive'}"></i></span>
          <strong>${gain(v)}</strong><small>${item.name}</small>`);
      }).join('')}</div>`;
    }
    return `<div class="rq-cards rq-architectures">
      ${config('mot',`<span>FastWAM</span><strong>MoT</strong><small>${t('Separate experts','独立模态专家')}</small>`)}
      ${config('unified',`<span>FlowWAM</span><strong>Unified</strong><small>${t('Shared RGB / flow backbone','RGB 与光流共用主干')}</small>`)}
    </div>`;
  }
  function finding(){
    const code=mode[active];
    if(active==='fast'){
      const [id,label,v,n]=fast.find(a=>a[0]===code);
      const h=`${label} · ${text(v,3)}%`;
      const p=id==='early'?t('The earlier frame queries the later one. With 294 relations, EarlyQ leads LateQ by 0.317 pp.','前帧查询后帧。同样构造 294 条关系，EarlyQ 比 LateQ 高 0.317 个百分点。')
        :id==='late'?t('The later frame queries the earlier one. The anchor moves to the later time and the span becomes positive.','后帧查询前帧。锚点移到较晚时刻，有向跨度为正。')
        :t('Each endpoint takes a turn as the query. Two separate reads double the relation count to 588, with lower success than either single direction.','两个端点分别作为查询，各自独立读取。关系数量翻倍至 588，成功率低于任一单向构造。');
      return [h,p];
    }
    if(active==='me'){
      const [path,dir]=code.split('-'),bridged=path==='bridge';
      const data=me[chosen.me],row=data[dir],selected=row[Number(bridged)];
      const name=(bridged?'Bridge':'Direct')+' · '+(dir==='late'?'LateQ':'EarlyQ');
      const p=bridged?t('Touch first reads vision. Action then reads both banks.','触觉先读视觉，动作再联合读取两组关系。'):t('Action reads visual and tactile relations together.','动作直接联合读取视觉和触觉关系。');
      const diff=(amount,label)=>zh?'比'+label+(Math.abs(amount)<.005?'持平':(amount>0?'高':'低')+text(Math.abs(amount))+' 个百分点'):delta(amount)+' vs. '+label;
      const comparison=bridged?diff(row[1]-row[0],' Direct '):t('Native CA ','原生 CA ')+text(data.native)+'%';
      return [name+' · '+text(selected)+'%',p+' '+comparison+' · '+diff(selected-data.native,t('Native CA','原生 CA '))];
    }
    if(active==='audio'){
      const row=audio.find(a=>a.id===code),i=chosen.audio;
      const score=i?topic().audio.options[i]+' ↓  '+nativeAudio[i]+' → '+row.raw[i]:t('Mean gain ','平均改善幅度 ')+gain(row.gains[0]);
      return [row.name+(code==='main-late'?' · LateQ':'')+' · '+row.pairs+t(' pairs',' 个帧对'),
        score+'   ·   '+row.wins+'/9'+t(' metrics improve over native CA.',' 项指标优于原生 CA。')+t(' Frame gaps ','间隔帧数 ')+row.gaps.join(zh?'、':', ')+t('.','。')];
    }
    return code==='mot'?[t('MoT · Separate experts','MoT · 模态专家'),t('Video and action use separate experts with joint attention. The action expert also reads relations built by the video expert.','视频和动作由各自的专家处理，通过联合注意力交互。动作专家还可以读取视频专家构造的关系。')]
      :[t('Unified · One RGB relation bank','Unified · 共享 RGB 关系库'),t('Flow reads RGB relations within Wan2.2. A separate action stream reads the same relations through its own projection.','光流在 Wan2.2 主干内读取 RGB 关系。主干外的动作通路复用这组关系，采用独立投影。')];
  }
  let observer;
  function plot(animate=false){
    const holder=root.querySelector('#rq-figure');
    if(!holder||!holder.clientWidth)return;
    const code=mode[active],model=modelKey(),bridge=code.startsWith('bridge');
    const variant=active==='fast'?code:active==='audio'?'late':active==='flow'?'early':code.endsWith('late')?'late':'early';
    const kind={fast:'direction',me:'composition',audio:'span',flow:'sharing'}[active];
    const stage=active==='flow'?0:active==='me'?2:1;
    const span=audio.find(item=>item.id===code);
    RMAFlow.render(holder,{id:'rq-network',model,mode:modelModes(),zh,baseline:false,bridge,rotate:true,reverse:false,variant,
      inquiry:kind,gapCount:span?.gaps.length,spanTitle:span?span.name+' · '+span.pairs+t(' frame pairs',' 个帧对'):'',stage,paused:paused||document.hidden||document.getElementById('lab-dialog').open});
    const diagram=holder.querySelector('.rma-network');
    diagram.setAttribute('aria-label',root.querySelector('.rq-modalities').innerText+' · '+finding().join(' '));
    if(!animate||reduce.matches)return;
    if(active==='audio'){
      diagram.querySelectorAll('.rq-gap[opacity="1"] path').forEach((arc,i)=>{
        const length=arc.getTotalLength();
        arc.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},
          {strokeDasharray:length+' '+length,strokeDashoffset:0}],
          {duration:330,delay:i*22,fill:'backwards',easing:'cubic-bezier(.25,.7,.25,1)'});
      });
    }
    const current=diagram.querySelector(active==='me'?'.rma-p2':'.pair-detail')||diagram;
    current.getAnimations().filter(a=>a.id==='rq-swap').forEach(a=>a.cancel());
    current.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
      {id:'rq-swap',duration:340,easing:'cubic-bezier(.2,.74,.26,1)'});
  }
  function update(animate){
    const code=mode[active];
    const board=root.querySelector('.rq-board');
    for(const b of board.querySelectorAll('[data-config]'))b.setAttribute('aria-pressed',String(b.dataset.config===code));
    for(const cell of board.querySelectorAll('[data-difference]')){
      cell.classList.toggle('picked',code.endsWith(cell.dataset.difference));
      cell.classList.toggle('negative',cell.textContent.startsWith('−'));
    }
    board.querySelector('.rq-modalities').innerHTML=modalities();
    const [result,note]=finding();
    board.querySelector('#rq-route').innerHTML=`<b>${result}</b><span>${note}</span>`;
    const link=board.querySelector('[data-lab]');
    link.dataset.route=modelKey();link.href=experimentLink();
    link.innerHTML=t('Explore '+model[modelKey()],'探索 '+model[modelKey()])+(active==='audio'&&!chosen.audio?' · FD-VGG':'')+' '+arrow;
    plot(animate);
  }
  function playback(){
    const btn=root.querySelector('.rq-pause');
    const label=paused?t('Play diagram','播放示意图'):t('Pause diagram','暂停示意图');
    btn.title=label;btn.setAttribute('aria-label',label);
    btn.innerHTML=`<svg aria-hidden="true" viewBox="0 0 20 20">${paused?'<path d="M6 4L16 10 6 16Z"/>':'<path d="M7 5V15M13 5V15" stroke-width="2.5"/>'}</svg>`;
  }
  function paint(){
    const data=topic()[active],i=chosen[active];
    for(const button of root.querySelectorAll('[data-inquiry]'))button.setAttribute('aria-pressed',String(button.dataset.inquiry===active));
    const board=root.querySelector('.rq-board');
    const sub={me:t('Success ↑ · Bridge minus Direct','成功率 ↑ · Bridge − Direct'),fast:t('Mean over three training seeds','三个训练种子的均值'),audio:t('Gain vs. native CA · higher is better','相对原生 CA 的改善幅度 · 越高越好'),flow:t('Compare architectures','切换主干架构')};
    board.dataset.study=active;
    board.innerHTML=`<div class="rq-lab">
      <div class="rq-top">
        <div class="rq-lead">
          <div class="rq-modalities"></div>
          <h3>${data.question}</h3>
          ${data.options.length?`<div class="rq-switches" role="group" aria-label="${t('Measured comparison','实测对比')}">${data.options.map((o,j)=>`<button data-reading="${j}" aria-pressed="${i===j}" aria-controls="rq-chart">${o}</button>`).join('')}</div>`:''}
        </div>
        <div class="rq-results">
          <div class="rq-label"><b>${data.bench||t('Backbone','主干')}</b><span>${sub[active]}</span></div>
          <div id="rq-chart" aria-label="${t('Choose a configuration','点选构造')}" role="group">${measurements()}</div>
        </div>
      </div>
      <div id="rq-figure"></div>
      <div class="rq-summary">
        <button class="rq-pause" aria-controls="rq-figure"></button>
        <div id="rq-route" aria-live="polite" aria-atomic="true"></div>
        <a class="inline-link" data-lab></a>
      </div>
    </div>
    <div class="rq-next"><b>${t('Open question','研究问题')}</b><span>${data.next}</span>
      <a class="inline-link" href="assets/RMA.pdf#page=${data.page}" target="_blank" rel="noopener">${data.table} <svg aria-hidden="true"><use href="#external"/></svg></a>
    </div>
    <details class="rq-details"><summary><span>${t('How to read this comparison','如何解读这组对比')}</span><svg aria-hidden="true"><use href="#expand"/></svg></summary><p>${data.limits}${active==='audio'?` <a href="assets/RMA.pdf#page=19" target="_blank" rel="noopener">${t('Table 12','表 12')} ↗</a>`:''}</p></details>`;
    playback();update(false);
    observer?.disconnect();
    observer=new ResizeObserver(()=>plot(false));observer.observe(root.querySelector('#rq-figure'));
  }
  function render(chinese){
    if(!root)return;
    zh=!!chinese;
    const data=topic();
    root.innerHTML=`
      <div class="section-id"><span>03</span><span>${t('Research','研究展望')}</span></div>
      <div class="section-head">
        <h2 id="restitle">${t('How should <em>relations travel?</em>','关系如何<em>跨模态传递？</em>')}</h2>
        <p>${t('Choose a query direction, combine relation banks or change the time span. Select a result to see the construction that produced it.','从查询方向、关系组合、时间跨度到跨模态共享。点选实验结果，观察对应的构造和信息流如何改变。')}</p>
      </div>
      <div class="rq-tabs" role="group" aria-label="${t('Research questions','研究问题')}">
        ${order.map(k=>`<button data-inquiry="${k}" aria-controls="rq-board" aria-pressed="${k===active}">${symbol[k]}<span>${data[k].title}<small>${k==='flow'?'MoT · Unified':model[k]}</small></span></button>`).join('')}
      </div>
      <div id="rq-board" class="rq-board"></div>`;
    paint();
    root.onclick=event=>{
      const b=event.target.closest('button');
      if(!b)return;
      const {inquiry,config,reading}=b.dataset;
      if(inquiry&&inquiry!==active){
        active=inquiry;paint();
      }else if(config&&mode[active]!==config){
        mode[active]=config;update(true);
      }else if(reading!=null&&+reading!==chosen[active]){
        chosen[active]=+reading;
        root.querySelectorAll('[data-reading]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        root.querySelector('#rq-chart').innerHTML=measurements();
        update(false);
      }else if(b.classList.contains('rq-pause')){
        paused=!paused;playback();plot();
      }
    };
  }
  document.addEventListener('visibilitychange',()=>plot());
  reduce.addEventListener('change',()=>{paused=reduce.matches;playback();plot()});
  window.RMAResearch={render};
})();
