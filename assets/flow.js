/* Figure 2. One renderer for Method and the five measured model families.
   Routes show data flow from values to queries, not sampled attention weights. */
(() => {
 'use strict';
 const blue='#347faf', teal='#168a86', amber='#dc7b26', violet='#6240a6', mauve='#b576c8';
 const ink='#23384b', muted='#536b80', burnt='#a75111', ocean='#176695', pine='#076d68';
 const icons={
  vision:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m3 17 5-4 3 2 5-6 5 6"/>',
  touch:'<path d="M6.3 10.8A5.8 5.8 0 1 1 17.5 8M3 9a9 9 0 1 1 18 0M8.7 19 5 15.3a1.9 1.9 0 0 1 2.5-2.8l2.8 2V8.6a1.7 1.7 0 0 1 3.4 0v3.8l4.8.8c1.5.4 1.6 1.9 1.4 3.4L19 21H10z"/>',
  action:'<path d="M3 21h13v-3H3zm3-3v-5m2-3 5-5m3 0 3 4m-3.5 4 3.5-3 3 3M6 18l2-5"/><circle cx="6.5" cy="11.5" r="2.4"/><circle cx="14" cy="4" r="2.2"/>',
  flow:'<path d="M2 6q5-4 10 0t9 0m-4.4-.7L21.5 6 20.8 2M2 12q5-4 10 0t9 0m-4.4-.7 4.9.7-.7-4M2 18q5-4 10 0t9 0m-4.4-.7 4.9.7-.7-4"/>',
  audio:'<path d="M2 10v4m4-8v12M10 2v20m4-16v12m4-10v8m4-6v4"/>',
  pose:'<path d="M9 15V2m-3 3 3-3 3 3m-3 10h13m-3-3 3 3-3 3M9 15l-6 6m0-4v4h4"/><circle cx="9" cy="15" r="2" fill="currentColor"/>',
  motion:'<path d="M3 19a10 10 0 1 1 18 0M6 14h1m1-5 1 1m3-3v1m5 6h1M12 16l6-8"/><circle cx="12" cy="16" r="2"/>'
 };
 const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[k]||icons.vision}</svg>`;
 const glyph=(key,x,y,c,size=30)=>`<g transform="translate(${x} ${y}) scale(${size*1.1/24}) translate(-12 -12)" color="${c}" stroke="${c}" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</g>`;
 const box=(x,y,w,h,r,fill,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const txt=(x,y,t,size=18,c=ink,weight=600,cls='',anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" class="${cls}" dominant-baseline="central" text-anchor="${anchor}">${t}</text>`;
 const dot=(x,y,r,c,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const line=(d,c,w=1.6,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const ribbon=(x,y,c,sz=1)=>`<g transform="translate(${x} ${y}) scale(${sz})">${[0,1,2,3].map(i=>`<rect x="${i*16-30}" y="-13" width="11" height="26" rx="3" stroke="${c}" stroke-width="1.2" fill="${c}" fill-opacity="${.14+.16*i}"/>`).join('')}</g>`;
 const bank=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${[-6,0,6].map((off,i)=>`<path d="M-21 ${off}l21 -9 21 9 -21 9z" fill="white" stroke="${c}" stroke-width="1.3"/><path d="M-21 ${off}l21 -9 21 9 -21 9z" fill="${c}" opacity="${.15+i*.28}"/>`).join('')}</g>`;
 const layer=(n,s,part=n)=>`<g class="rma-part rma-p${part}" data-action="stage" data-key="${n}">${s}</g>`;
 const colors=[blue,teal,amber,violet,muted];
 function layout(o,mobile){
  const {model,mode,zh,bridge,reverse,rotate,variant}=o;
  const t=(en,cn)=>zh?cn:en;
  const multi=model==='me',flow=model==='flow',audio=model==='audio',pose=model==='pose';
  // A construction describes the three computations together. Benchmark
  // scores and training checkpoints alone do not change the architecture.
  const play=!!o.playground,fast=model==='fast',dual=fast&&variant==='both';
  const parallel=play&&(dual||flow),early=variant==='early',same=variant==='same';
  const directed=early?'EarlyQ':'LateQ';
  const lagTitle=audio?({adjacent:'Adjacent1',short:'Short3',main:'Main5',wide:'Wide8'})[mode.split('-')[0]]:'';
  const count=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const gate=t('Gate','门控');
  const routeLabel=reverse?t('Reverse','反向假设'):bridge?t('Bridge','桥接'):t('Direct','直接');
  const address=early?t('s < 0 · early anchor','s < 0 · 前帧锚点'):t('s > 0 · late anchor','s > 0 · 后帧锚点');
  const timing=pose?(rotate?t('Both endpoints relative to τ','两端点分别相对 τ'):t('Unrotated query and keys','查询与键不旋转'))
   :audio?lagTitle+' · '+count(o.tokens)+t(' tokens',' 个关系')
   :multi?directed+' · '+address
   :mode==='index'?t('s = 0 · e = token index','s = 0 · e 为序列索引')
   :same?t('Same-frame content · cross-frame time','同帧内容 · 跨帧时间')
   :variant==='pair'?t('3 frame pairs × 98 slots','3 个帧对 × 98 个空间位置')
   :directed+' · '+address;
  const receiverNote=pose?t('Motion reads intervals','运动查询读取区间')
   :audio?t('Audio · late anchor','音频 · 后帧锚点')
   :multi?t('One joint softmax','一次联合 softmax')
   :mode==='index'?t('Action · index time','动作 · 序列索引')
   :same?t('Action · late anchor','动作 · 后帧锚点')
   :t('Action reads vision','动作读取视觉');
  const changeLabel=audio?lagTitle:multi?routeLabel:same?t('Same frame','同帧'):mode==='index'?t('Index RoPE','索引 RoPE'):variant==='pair'?t('Visual pairs','视觉帧对'):directed;
  const integrationNote=flow?t('Two separate updates','两路独立更新'):dual?t('Two gates, one update','两路门控，一次更新')
   :multi?(reverse?t('Updated vision + touch','更新后视觉与触觉'):bridge?t('Vision + updated touch','视觉与更新后触觉'):t('Vision + touch','视觉与触觉'))
   :audio?t('Shared output projection','复用音频输出投影'):pose?(rotate?t('Endpoint readout','端点式读取'):t('Unrotated readout','无旋转读取'))
   :t('One gate per head','逐头门控');
  const subscript=RMAFormula.svgIndex;
  const source=pose?'pose':'vision',receiver=pose?'motion':audio?'audio':'action';
  const srcName=multi?t('Vision &amp; touch','视觉与触觉'):pose?t('Pose','位姿'):t('Vision','视觉');
  const dstName=flow?t('Flow &amp; action','光流与动作'):audio?t('Audio','音频'):pose?t('Motion','运动'):t('Action','动作');
  const input=multi?(reverse?['touch','vision']:['vision','touch']):[source];
  const target=flow?['flow','action']:[receiver];
  const mods={vision:t('Vision','视觉'),touch:t('Touch','触觉'),pose:t('Pose','位姿'),action:t('Action','动作'),motion:t('Motion','运动'),audio:t('Audio','音频'),flow:t('Flow','光流')};
  const labelIn=multi?t('Vision & touch','视觉与触觉'):srcName,labelOut=flow?t('Flow & action','光流与动作'):dstName;
  const key=o.id;
  const measureWire=document.createElementNS('http://www.w3.org/2000/svg','path');
  function wire(d,c,delay=0,dashed=false){
   const marker=colors.indexOf(c);
   // Taper each moving dot as it meets the tip, especially on the short
   // portrait connectors. Measure once per layout, never on animation frames.
   measureWire.setAttribute('d',d);
   const length=measureWire.getTotalLength(),short=length<32;
   const end=Math.max(.48,1-(short?7:9)/length);
   const times=[0,end-.23,end,1].join(';');
   return `<g class="rma-wire"><path d="${d}" fill="none" marker-end="url(#${key}-a${marker})" stroke="${c}" stroke-width="${short?1.65:1.9}" ${dashed?'stroke-dasharray="5 5"':''}/><circle r="4.15" fill="${c}" stroke="white" stroke-width="1.25"><animateMotion dur="2.8s" begin="-${delay}s" path="${d}" repeatCount="indefinite" calcMode="paced"/><animate attributeName="r" values="4.15;4.15;0;0" keyTimes="${times}" dur="2.8s" begin="-${delay}s" repeatCount="indefinite"/></circle></g>`;
  }
  const defs=`<defs>${colors.map((c,i)=>`<marker id="${key}-a${i}" refX="7.4" refY="4" markerWidth="5.5" markerHeight="5.5" viewBox="0 0 8 8" orient="auto"><path d="M0 0L8 4 0 8Z" fill="${c}"/></marker>`).join('')}</defs>`;
  
  function operator(x,y,width,ii=false){
    const text=rotate?(pose?'Δ-RoPE':'Δ-RoPE '+(ii?'II':'I')):mode==='index'?t('Index RoPE','索引 RoPE'):t('No rotation','无旋转');
    const c=!rotate?muted:ii?violet:mauve;
    let fragment=box(x-width/2,y-14,width,28,8,c)+txt(x+(rotate?10:0),y,text,mobile?14.6:18,'white',500,'rma-operator-text');
    if(rotate){
      fragment+=`<g transform="translate(${x-width/2+16} ${y})">${line('M-6 1A6 6 0 1 1 4.6 4.1M-7 -3L-6 1 -2 0','white',1.5)}${line('M0 -3V0L3 2','white',1.4)}</g>`;
    }
    return rotate?layer(4,fragment,4):fragment;
  }
  const direction=variant==='both'?t('Both directions','双向配对'):variant==='same'?t('Same frame','同帧配对'):variant==='early'?'EarlyQ':variant==='late'?'LateQ':t('Feature pairs','特征配对');
  const attributes=audio?({adjacent:'1',short:'1, 2, 4',wide:'1 … 48',main:'1, 2, 4, 8, 16'}[mode.split('-')[0]]):null;
  const constNote=t('Frame lags ','帧间隔 ')+attributes;
  const bankNote=pose?t('Pose intervals','位姿区间'):audio?({adjacent:'441',short:'1,295',main:'2,023',wide:'2,639'}[mode.split('-')[0]]+t(' tokens',' 个标记')):flow?t('Shared bank','共享关系库'):(variant==='both'?588:294)+t(' tokens',' 个标记');
  const srcDetail=pose?t('9-D pose history','九维位姿历史'):multi?t('Two sensory streams','两路感知输入'):audio?t('7 slots per frame','每帧 7 个特征槽'):flow?t('RGB features','RGB 特征'):t('3 slices × 98 slots','3 组 × 98 个空间位置');
  const dstDetail=pose?t('Velocity query','速度查询'):flow?t('Two query streams','两条查询流'):audio?t('32 ms grid','32 毫秒网格'):multi?t('0.18 s time unit','时间单位 0.18 秒'):t('Control steps','控制步');
  function nativeLabel(x,y){
    const size=mobile?(pose?14.5:16.5):pose?19:21;
    const label=(key,name)=>txt(x,y,name,size,pine,600,'ca-label ca-'+key);
    return label('default',pose?t('CA · Index RoPE','CA · 索引 RoPE'):t('Cross Attention','交叉注意力'))
      +(model==='fast'?label('expanded',t('Expanded CA','扩展交叉注意力')):'')
      +(pose?label('point',t('CA · Point RoPE','CA · 时间点 RoPE')):'');
  }
  // Pose2Motion reads relations directly into its prediction head. The CA
  // comparator uses the same head and replaces the relation readout.
  function posePath(native,readout=''){
    return '<g class="pose-native">'+native+'</g><g class="pose-direct">'+readout+'</g>';
  }
  function predictionHead(y){
    const path=mobile?`M197 ${y}H121`:`M846 ${y}H930`;
    const head=expression(mobile?275:740,y,mobile?155:212,t('Motion head','运动预测头'),burnt,lOrange,'#e7af79',mobile?16:18);
    const out=mobile?txt(74,y,t('Velocity','速度'),16,pine):txt(1045,y,t('Linear velocity','线速度'),20,pine);
    return '<g class="native-result pose-result">'+head+posePath(wire(path,teal,.8),wire(path,amber,.8))+out+'</g>';
  }
  const generic=model==='overview',both=generic||(multi&&bridge);
  const relationMode=t('Receiver relations','接收端关系');
  const ts=generic?t('Source','源端'):labelIn,tr=generic?t('Receiver','接收端'):labelOut;
  const title1=t('Relation construction','关系构造'),title2=t('Relation interaction','关系交互'),title3=t('Update integration','更新融合');
  const lBlue='#edf6fb',lTeal='#ecf8f5',lOrange='#fff5ea';
  const first=multi&&reverse?'touch':source,second=multi&&reverse?'vision':'touch';
  const small=(x,y,text,color=muted,size=14)=>txt(x,y,text,size,color,530,'rma-sans');
  const caption=(x,y,n,word,sz=19)=>dot(x,y,mobile?10:11,amber)+txt(x,y,n,mobile?12:13,'white',660,'rma-sans')+txt(x+18,y,word,sz,ink,600,'','start');
  const list=(x,y,c,sz=1,n=7)=>`<g transform="translate(${x} ${y}) scale(${sz})">${Array.from({length:n},(_,i)=>`<rect x="${(i-(n-1)/2)*19-6.5}" y="-14" width="13" height="28" rx="3.4" fill="${c}" fill-opacity="${.12+.55*i/n}" stroke="${c}" stroke-width="1.25"/>`).join('')}</g>`;
  function card(x,y,w,left){
   const c=left?blue:teal,pc=left?ocean:pine;
   const items=left?(multi?['vision','touch']:[source]):target;
   const name=left?ts:tr,detail=left?srcDetail:dstDetail;
   const h=mobile?69:78, edge=x-w/2;
   let s=box(edge,y-h/2,w,h,mobile?12:15,left?lBlue:lTeal,left?'#bdd9eb':'#b6ddd7',1.15);
   if(generic){
    if(mobile)return s+txt(x,y-18,name,17,pc)+list(x-40,y+9,c,.48,5)+txt(x+28,y+9,t('Native tokens','原生特征'),12.8,pc);
    const dx=left?0:8;
    return s+txt(x-76+dx,y-11,name,23,ink)+txt(x-76+dx,y+14,t('Native tokens','原生特征'),16.3,pc,400)+list(x+63+dx,y,c,1,7);
   }
   if(mobile){
    const double=items.length===2;
    s+=glyph(items[0],x-(double?14:0),y-21,c,18);
    if(double)s+=glyph(items[1],x+14,y-21,c,18);
    return s+txt(x,y+1,name,16,ink)+list(x,y+21,c,.47,7);
   }
   const ix=edge+29;
   const double=items.length===2;
   s+=glyph(items[0],ix,y,c,27);
   if(double)s+=glyph(items[1],ix+29,y,c,25);
   return s+txt(ix+(double?51:23),y-10,name,double?20.5:21.5,ink,600,'','start')
     +txt(ix+(double?51:23),y+15,detail,15.5,pc,400,'','start')
     +list(x+(double?110:100),y,c,double?.78:.83,5);
  }
  // One independently constructed bank per side. ME-Dex supplies two sensory
  // banks to a third, action, query. Single-source models skip the second Φ.
  function bankLabel(left){
    if(generic)return left?t('Source relations','源端关系'):relationMode;
    if(multi)return mods[left?first:second]+t(' relations','关系');
    return pose?t('Pose intervals','位姿区间'):flow?t('Shared RGB bank','共享 RGB 关系库'):t('Visual relations','视觉关系');
  }
  const bankCard=(x,y,left)=>{
    const c=left?blue:teal;
    const w=mobile?162:262,h=mobile?43:54;
    if(play&&dual)return box(x-w/2,y-h/2,w,h,12,'white','#94bedd',1.3)+[0,1].map(i=>{
      const by=y+(i?1:-1)*(mobile?9:12);
      return bank(x-(mobile?57:86),by,blue,mobile?.43:.6)+txt(x+(mobile?12:15),by,(i?'LateQ':'EarlyQ')+' · 294',mobile?13:16.5,ocean);
    }).join('');
    return box(x-w/2,y-h/2,w,h,12,'white',left?'#94bedd':'#85cfc3',1.3)
       +bank(x-(mobile?59:97),y,c,mobile?.71:1.06)+txt(x+(mobile?16:22),y,bankLabel(left),mobile?14.8:19,left?ocean:pine);
  };
  function constructor(x,y,left){
    const short=mobile;
    const text=generic?t('Pair tokens','特征配对'):play&&audio?lagTitle+' · '+directed:pose?t('Offsets ±1 … ±5','偏移 ±1 … ±5'):direction;
    const showPair=!generic&&!audio&&!mobile&&['late','early'].includes(variant);
    const width=short?(play&&audio?141:128):192;
    return box(x-width/2,y-18,width,36,10,'#fffdf9','#e8b680',1.1)
      +txt(x-(short?48:69),y,'Φ',short?18:22,burnt)+line(`M${x-(short?33:48)} ${y-10}v20`,'#f0cca7',1)
      +txt(x+(short?15:showPair?-8:21),y,text,short?(play&&audio?11.8:13.6):play&&audio?15:17,ink)
      +(showPair?txt(x+59,y,variant==='early'?'a ← b':'a → b',16,left?ocean:pine):'');
  }
  const coloredPart=(kind,body)=>`<g class="channel channel-${kind}">${body}</g>`;
  function readBlock(ii,x,y,w=392,h=59,lane=''){
   const name=lane==='flow'?t('RGB → Flow','RGB → 光流'):lane==='action'?t('RGB → Action','RGB → 动作'):lane==='early'?t('EarlyQ → Action','EarlyQ → 动作'):lane==='late'?t('LateQ → Action','LateQ → 动作'):ii?t('Relation → Relation','关系 → 关系'):t('Relation → Native','关系 → 原生');
   const route=ii?'relation':'native';
   const wop=mobile?110:143;
   const explain=generic||multi||play;
   const fn=lane?(flow?t('Own projections','独立读取投影'):t('Separate softmax','独立 softmax')):play&&!ii?receiverNote:play&&ii?(reverse?t('Touch updates vision','触觉更新视觉'):t('Vision updates touch','视觉更新触觉')):ii?(multi?(reverse?t('Refine vision','更新视觉关系'):t('Refine touch','更新触觉关系')):t('Update the receiver bank','更新接收端关系库'))
    :(multi?t('Action reads both banks','动作联合读取两组关系'):t('A native query reads relations','原生查询读取关系'));
   const xop=x+w/2-wop/2-(mobile?8:12);
   let s=box(x-w/2,y-h/2,w,h,13,'white','#e9af75',1.35)
      +txt(x-(wop/2+4),y-(explain?(mobile?8:10):0),name,mobile?15.8:20,burnt,600,'route-name')
      +(explain?txt(x-(wop/2+4),y+(mobile?10:12),fn,mobile?12.7:15.4,muted,400):'')
      +operator(xop,y,wop,ii);
   return `<g class="rma-read channel channel-${route}" ${lane?'data-lane="'+lane+'"':''} ${generic?'data-read="'+route+'"':''}>${s}</g>`;
  }
  const expression=(x,y,w,label,c,background,edge,size=18)=>box(x-w/2,y-23,w,46,11,background,edge,1.1)+txt(x,y,label,size,c);
  // In the framework ℐθ combines two inputs (Eq. 3). A gated sum is one
  // implementation (Eq. 4). Use an explicit path for the paper's calligraphic I
  // so its shape does not depend on mathematical fonts installed on the device.
  function integrate(x,y,scale=1){
    return `<g transform="translate(${x} ${y}) scale(${scale})" aria-label="ℐθ"><title>ℐθ</title>${
      dot(0,0,22,'white',ink,1.65)+line('M-12 -4C-11 -14 5 -13 10 -14C0 -11 0 2 -5 7C-9 11 -16 8 -12 4M-3 -8Q2 -11 8 -13',ink,1.8)+txt(7,7,'θ',16,ink,600)
    }</g>`;
  }
  function stageSummary(y){
    if(mobile){
      const compact=multi?routeLabel+' · '+directed:audio?lagTitle+' · '+directed:pose?(rotate?'Δ-RoPE':t('No rotation','无旋转')):parallel?integrationNote:t('Per-head gate','逐头门控');
      return txt(parallel?261:pose?307:205,y-48,compact,12.5,muted,570);
    }
    const result=flow?t('Flow and action','光流与动作'):audio?t('Audio update','音频更新'):t('Action update','动作更新');
    const tag=multi?directed+' · '+routeLabel:audio?lagTitle+' · '+directed:dual?'EarlyQ + LateQ':flow?'RGB · EarlyQ':pose?'Pose2Motion':changeLabel;
    let s=txt(56,y+22,tag,16,muted,520,'','start');
    if(!pose)s+=txt(1040,y-11,result,18,ink,650)+txt(1040,y+14,integrationNote,15.5,muted,520);
    else s+=txt(437,y,integrationNote,16,muted,540);
    return '<g class="stage-output">'+s+'</g>';
  }
  function merge(y){
    const x=mobile?208:634,base=mobile?106:514,hx=mobile?315:768;
    const left=mobile?121:150,right=mobile?128:166;
    const native=generic?t('Native output','原生输出'):t('CA output','原生输出');
    const nativeBox=play&&fast
      ?box(base-left/2,y-23,left,46,11,lTeal,'#93cfc0',1.1)
       +txt(base,y,native,mobile?14.5:18,pine,600,'ca-label ca-default')
       +txt(base,y,t('CA + G(extra)','原生 + G(额外读出)'),mobile?13.5:16,pine,600,'ca-label ca-expanded')
      :expression(base,y,left,native,pine,lTeal,'#93cfc0',mobile?14.5:18);
    const relationBox=expression(hx,y,right,play?changeLabel+' · '+gate:t('RMA readout','关系读出'),burnt,lOrange,'#e7af79',mobile?(play?13.3:14.5):play?16:18);
    const mark=integrate(x,y,mobile?.84:1),r=mobile?19:23;
    return `<g class="native-result" data-action="stage" data-key="0">${nativeBox}</g>`+
     `<g class="update-op">${relationBox}${mark}${
       wire(`M${base+left/2} ${y}H${x-r}`,teal,.79)+wire(`M${hx-right/2} ${y}H${x+r}`,amber,.8)
     }</g>`;
  }
  // Research reuses the same architecture and its stage focus. Only the
  // constructor inset changes with the endpoint or set of temporal lags.
  function directionInset(){
    const two=variant==='both',sub=subscript;
    const q=early?'a':'b',kv=early?'b':'a';
    function branch(flip,y){
      const end=(x,isQ,index,c)=>{
        const tint=isQ?lOrange:lBlue,edge=isQ?'#df9758':'#88b9dc';
        return box(x-55,y-24,110,48,11,tint,edge,1.4)
          +txt(x-29,y,sub('X',index),21,c)+txt(x+20,y,isQ?'Q':'K, V',18.5,c);
      };
      return end(68,flip,'a',flip?burnt:ocean)+end(362,!flip,'b',flip?ocean:burnt)
        +wire(flip?`M305 ${y}H125`:`M125 ${y}H305`,flip?blue:amber,.85)
        +txt(215,y-16,flip?'EarlyQ':'LateQ',19.5,ink)
        +txt(215,y+17,mode==='index'?t('Index time','按索引'):flip?'𝑠 < 0':'𝑠 > 0',18,muted,500,mode==='index'?'':'rma-symbols');
    }
    return txt(215,19,t('Φ · Choose the query endpoint','Φ · 选择查询端点'),20,ink)
      +(two?branch(true,66)+branch(false,139):branch(early,88))
      +(two?'':txt(215,151,`𝐶 = Attn(${sub('Q',q)}, ${sub('K',kv)}, ${sub('V',kv)})`,22,burnt,400,'rma-symbols'))
      +txt(215,193,two?t('Two independent reads','两次独立读取'):mode==='index'?t('Read at (0, index)','用 (0, 索引) 读取'):`𝑠 = ${sub('t',q)} − ${sub('t',kv)} · 𝑒 = ${sub('t',q)}`,19,muted,500,two||mode==='index'?'':'rma-symbols');
  }
  function spanInset(){
    const gaps=[1,2,4,8,16,24,32,48],n=play?o.gaps.length:o.gapCount;
    const rail=line('M23 128H410','#a5bdcf',1.8);
    const marks=gaps.map((g,i)=>{
      const x=77+46*i,on=play?o.gaps.includes(g):i<n,h=62+i*13;
      const color=on?amber:'#bfc8d1';
      return `<g class="rq-gap" data-gap="${g}" opacity="${on?1:.62}">${
        line(`M23 128Q${(23+x)/2} ${128-h} ${x} 128`,color,on?2.45:1.15,on?'':'3 4')
        +dot(x,128,on?4.9:3.2,color)+txt(x,151,String(g),17.5,on?burnt:muted)
      }</g>`;
    }).join('');
    return txt(215,19,t('Φ · Selected frame gaps','Φ · 选取视频帧间隔'),20,ink)
      +rail+marks+dot(23,128,6,blue)+txt(23,151,'0',17,ocean)
      +txt(215,192,play?(early?'Q ← K, V':'K, V → Q')+'   ·   '+o.framePairs+t(' frame pairs',' 个帧对'):o.spanTitle,18,muted,500);
  }
  function modalityPairs(){
    const row=(mod,y,i)=>{
      const c=i?teal:blue,pc=i?pine:ocean;
      const endpoint=(x,idx,isQuery)=>box(x-52,y-20,104,40,9,isQuery?lOrange:'white',isQuery?'#df9758':c)
        +txt(x-27,y,subscript('X',idx),18,pc)+txt(x+16,y,isQuery?'Q':'K, V',16,isQuery?burnt:pc);
      return glyph(mod,18,y,c,22)+txt(40,y,mods[mod],17,pc,600,'','start')
       +endpoint(156,'a',early)+endpoint(369,'b',!early)
       +wire(early?`M314 ${y}H210`:`M210 ${y}H314`,c,.47)
       +txt(262,y-15,mod==='vision'?t('Slots','空间位置'):t('Heads','注意力头'),15,pc);
    };
    return txt(215,18,t('Φ · Two separate banks','Φ · 分别构造两组关系'),20,ink)
     +row(first,68,0)+row(second,140,1)
     +txt(215,192,directed+' · '+address,17,muted,500);
  }
  function posePairs(){
    let arcs='',points='';
    for(let offset=-5;offset<=5;offset++){
      const x=215+37*offset,h=42+Math.abs(offset)*19;
      if(offset)arcs+=line(`M${x} 118Q${(x+215)/2} ${118-h} 215 118`,offset<0?blue:amber,1.85);
      points+=dot(x,118,offset?4:6,offset?blue:amber)+txt(x,142,offset>0?'+'+offset:offset||'i',16,offset?muted:burnt);
    }
    return txt(215,18,t('Φ · Neighbors on both sides','Φ · 在观测点两侧配对'),19,ink)
     +line('M16 118H414','#94bedd')+arcs+points
     +txt(215,185,t('Keep each ','保留每一项 ')+subscript('α','ij')+' '+subscript('V','j')+t(' · up to 610 pairs',' · 最多 610 对'),17.5,muted,500);
  }
  function sameFrame(){
    return txt(215,19,t('Φ · Use only the later frame','Φ · 只从后帧取特征'),19,ink)
      +box(18,53,124,72,12,'#fbfaf9','#dad8d4')+txt(80,75,subscript('X','a'),20,muted)
      +txt(80,103,t('Time only','仅提供时间'),15,muted)
      +box(171,53,239,72,12,lBlue,'#88b9dc')+txt(291,75,subscript('X','b'),20,ocean)
      +txt(291,103,'Q     K     V',18,burnt)
      +txt(215,157,t('Same content frame · original time pair','内容来自同帧，仍沿用原时间对'),16,muted,500)
      +txt(215,192,`𝑠 = ${subscript('t','b')} − ${subscript('t','a')} · 𝑒 = ${subscript('t','b')}`,19,ink,400,'rma-symbols');
  }
  // Fig. 2, Eq. 1. Both input groups belong to ONE modality.
  function pairDetail(){
    if(pose&&!play)return '';
    const group=(flip)=>{
     const q=flip?'a':'b',kv=variant==='same'?'b':flip?'b':'a';
     const ix=variant==='same'?'bb':flip?'ba':'ab';
     const sub=subscript;
     const labels=txt(34,80,sub('X',kv),21,ocean)+txt(34,151,sub('X',q),21,ocean)
      +txt(155,62,sub('K',kv)+', '+sub('V',kv),17,ocean)
      +txt(155,131,sub('Q',q),18,burnt)
      +txt(385,160,sub('C',ix),20,burnt);
     return `<g class="pair-${flip?'early':'late'}">${labels}</g>`;
    };
    const s=txt(215,22,t('Φ · Inside one modality','Φ · 单个模态内的配对'),20,ink)
     +list(85,80,blue,.79,4)+list(85,151,blue,.79,4)
     +box(72.4,139.7,10.2,22.6,3,'#efaa67',amber)
     +wire('M118 80H173Q188 80 188 95V97Q188 101 197 101H202',blue,.93)
     +wire('M118 151H173Q188 151 188 137V135Q188 131 197 131H202',amber,.93)
     +box(204,87,106,57,11,'white','#df9d57',1.3)+txt(257,116,t('Attention','注意力'),18,burnt)
     +wire('M311 116H349',amber,2)+bank(385,116,amber,1.12)
     +(generic?group(false)+group(true):play&&variant==='pair'?txt(34,80,'X',21,ocean)+txt(34,151,'X′',21,ocean)+txt(155,62,'K, V',17,ocean)+txt(155,131,'Q',18,burnt)+txt(385,160,'C',20,burnt):group(early))
     +txt(210,193,t('Each query slot produces one relation token.','每个查询位置得到一个关系 token。'),mobile?18:16,muted,400);
    let inset=s;
    if(play&&multi)inset=modalityPairs();
    else if(play&&pose)inset=posePairs();
    else if(play&&same)inset=sameFrame();
    else if(o.inquiry==='span'||(play&&audio))inset=spanInset();
    else if(o.inquiry==='direction'||(play&&variant!=='pair'))inset=directionInset();
    const placement=mobile?'translate(23 190) scale(.865 .74)':'translate(385 11)';
    return `<g class="pair-detail" data-action="stage" data-key="1"><g transform="${placement}">${inset}</g></g>`;
  }
  function bridgeLink(x,y,dy){
    const link=wire(`M${x} ${y}v${dy}`,amber,.32)
      +txt(x+(mobile?73:108),y+dy/2,play&&multi?(reverse?t('Gate · vision','门控 · 视觉'):t('Gate · touch','门控 · 触觉')):multi?(reverse?t('Updated vision','更新后视觉'):t('Updated touch','更新后触觉')):t('Updated relations','更新后的关系'),mobile?13:15,burnt);
    if(play&&multi)return link+txt(x-(mobile?75:110),y+dy/2,directed+' · '+(early?'s < 0':'s > 0'),mobile?12:15,muted,510);
    if(!generic)return link;
    return `<g class="plain-choice">${txt(x,y+dy/2,t('or','或'),15,muted,500,'rma-sans')}</g><g class="bridge-choice">${link}</g>`;
  }
  // The same warm band follows Stage 2 when the two columns stack on phones.
  function relationField(){
    const [x,y,w,h,r]=mobile?[3,4,414,343,16]:[6,5,1188,222,19];
    const center=mobile?'M3 191H417V331a16 16 0 0 1-16 16H19a16 16 0 0 1-16-16Z'
      :'M352 5H848V227H352Z';
    const border=mobile?'M3 191H417':'M352 5V227M848 5V227';
    return `<g class="rma-field" pointer-events="none">
      <rect class="rma-field-base" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${lOrange}" stroke="#f3d5b4"/>
      ${mobile?'':line('M352 25V209M848 25V209','#e8c297',1,'3 6')}
      <g class="rma-focus-band">
        <path d="${center}" fill="#fff1db"/>
        <path d="${border}" stroke="#e6a15c" stroke-width="1.3" stroke-dasharray="3 6" fill="none"/>
        ${mobile?'':line('M352 5H848M352 227H848','#eca560',1.5)}
      </g>
    </g>`;
  }
  // Two independent reads. Both directions query two distinct banks from
  // one action stream. Flow and action instead query the SAME RGB bank.
  const lanes=flow?['flow','action']:['early','late'];
  function parallelReads(){
    const firstY=mobile?241:85,secondY=mobile?308:177;
    const read=(lane,y)=>readBlock(false,mobile?210:600,y,mobile?302:392,mobile?48:59,lane);
    const note=flow?t('Shared bank','共用关系库'):t('Shared projections','共享投影');
    if(mobile){
      return read(lanes[0],firstY)+read(lanes[1],secondY)
       +txt(210,274,note,12.6,muted)
       +wire('M34 28H20Q10 28 10 38V231Q10 241 20 241H57',blue,.5)
       +wire(dual?'M34 45H27Q20 45 20 52V298Q20 308 30 308H57':'M10 230V298Q10 308 20 308H57',blue,1.3)
       +wire('M360 48H396Q410 48 410 62V231Q410 241 400 241H363',teal,.4)
       +wire(flow?'M360 81H390Q400 81 400 91V298Q400 308 390 308H363':'M410 230V298Q410 308 400 308H363',teal,1.24)
       +[firstY,secondY].map(y=>txt(44,y-13,'K,V',12.5,ocean)+txt(372,y-13,'Q',13,pine)).join('');
    }
    const sourceWire=dual
      ?wire('M309 73H343Q355 73 355 79Q355 85 367 85H401',blue,.44)
       +wire('M309 97H336Q348 97 348 109V165Q348 177 360 177H401',blue,1.04)
      :line('M309 85H352',blue,1.9)+dot(352,85,3.8,blue)+wire('M352 85H401',blue,.44)
       +wire('M352 85V165Q352 177 364 177H401',blue,1.04);
    const receive=flow
      ?[85,177].map((y,i)=>box(892,y-24,260,48,12,lTeal,'#8bccbf')
       +glyph(lanes[i],935,y,teal,23)+txt(1036,y,i?t('Action query','动作查询'):t('Flow query','光流查询'),17,pine)
       +wire(`M892 ${y}H799`,teal,.9+i*.6)).join('')
        +wire('M1022 246V202',teal,.48)+wire('M1122 246V230Q1122 218 1134 218H1155Q1167 218 1167 206V97Q1167 85 1155 85H1153',teal,1.1)
      :box(892,96,260,68,13,lTeal,'#8bccbf')+glyph('action',933,130,teal,26)
       +txt(1037,130,t('Action query','动作查询'),18,pine)+wire('M1022 246V166',teal,.48)
       +line('M892 130H852',teal,1.9)+dot(852,130,3.8,teal)
       +wire('M852 130V97Q852 85 840 85H799',teal,.48)
       +wire('M852 130V165Q852 177 840 177H799',teal,1.08);
    return sourceWire+'<g class="receiver-timing">'+receive
     +txt(1022,32,flow?t('Two native queries','两路原生查询'):t('One native query','同一个原生查询'),19,ink)+'</g>'
     +read(lanes[0],85)+read(lanes[1],177)+txt(600,131,note,15,muted)
     +[85,177].map(y=>txt(375,y-15,'K, V',14.5,ocean)+txt(837,y-15,'Q',15,pine)).join('');
  }
  function parallelUpdate(y){
    const mx=mobile?199:632,dx=mobile?22:24,rad=mobile?16:19;
    const names=flow?[mods.flow,mods.action]:['EarlyQ','LateQ'];
    const bx=mobile?105:515,bw=mobile?112:152,gx=mobile?301:800,gw=mobile?128:182;
    const chip=(x,yp,w,name,green)=>box(x-w/2,yp-17,w,34,10,green?lTeal:lOrange,green?'#93cfc0':'#e7af79')
     +txt(x,yp,name,mobile?14:17,green?pine:burnt);
    let original='',sum='',gates='';
    if(dual){
      original+=expression(bx,y,bw,t('CA output','原生输出'),pine,lTeal,'#93cfc0',mobile?14:18);
      sum+=integrate(mx,y,rad/22)+wire(`M${bx+bw/2} ${y}H${mx-rad}`,teal,1.1);
    }
    for(const [i,name] of names.entries()){
      const at=y+(i?dx:-dx);
      if(flow){
        original+=chip(bx,at,bw,t('Native '+name.toLowerCase(),'原生'+name),true);
        sum+=wire(`M${bx+bw/2} ${at}H${mx-rad}`,teal,1.1+i)+integrate(mx,at,rad/22);
      }
      gates+=chip(gx,at,gw,name+' · '+gate,false);
      const lineTo=flow?`H${mx+rad}`:`H${mx+rad+14}Q${mx+rad+4} ${at} ${mx+rad+2} ${y+(i?6:-6)}`;
      gates+=wire(`M${gx-gw/2} ${at}${lineTo}`,amber,.35+i);
    }
    return '<g class="native-result">'+original+'</g><g class="update-op">'+gates+sum+'</g>';
  }
  function parallelWires(y){
    const a=mobile?'M321 265V268Q321 274 328 274H371Q380 274 380 283V422':
      'M760 115V119Q760 131 772 131H804Q816 131 816 143V325';
    const upper=mobile?`${a}V${y-30}Q380 ${y-22} 372 ${y-22}H366`:`${a}V${y-42}`;
    const lower=mobile?`M269 332V349Q269 357 277 357H386Q397 357 397 368V${y+11}Q397 ${y+22} 386 ${y+22}H366`:
      `M753 207V317Q753 329 765 329H904Q916 329 916 341V${y+12}Q916 ${y+24} 904 ${y+24}H892`;
    const start=mobile?`M380 300V316M380 349V368M380 389V410`:'M816 164V191M816 272V300M816 320V343';
    return '<g class="update-wire">'+line(start,'white',6)+wire(upper,amber,.91)
      +line(mobile?'M371 357H389':'M804 329H828','white',6)+wire(lower,amber,1.61)+'</g>';
  }
  function desktop(){
    let base='',native='',one='',two='',three='';
    const y=285,ty=y+117,sx=178,rx=1022;
  
    base+=relationField();
    for(const left of [true,false]){
      const x=left?sx:rx,c=left?blue:teal;
      if(!left&&parallel)continue;
      if(!left&&!multi&&!generic){
        // The query has one timestamp. Its source may have many intervals.
        const name=flow?t('Two native queries','两路原生查询'):t('Native query','原生查询');
        const note=flow?t('Flow and action read separately','光流和动作分别读取'):audio?t('One query every 32 ms','每 32 毫秒一次查询'):pose?t('At motion time τ','运动时刻 τ'):t('At the execution step','动作执行时刻');
        two+='<g class="receiver-timing">'+txt(x,33,name,19,ink)
          +wire(`M${x} 246V159`,teal,.51)
          +box(x-130,68,260,89,13,'white','#8bccbf',1.25)
          +line(`M${x-94} 98h188`,'#aedbd7',2)
          +[0,1,2,3,4].map(i=>dot(x-88+i*44,98,i===3?7:4,i===3?teal:'#aedbd7')).join('')
          +txt(x,133,note,16,pine,500)+'</g>';
        continue;
      }
      let wing=caption(x-(zh?50:104),32,1,title1,18.5)
        +bankCard(x,85,left)+wire(`M${x} 142V114`,c,.9)
        +constructor(x,161,left);
      if(multi){
        const mod=left?first:second;
        wing+=wire(`M${x} 196V180`,c,1.65)+glyph(mod,x-60,209,c,20)+list(x-11,209,c,.58,5)+txt(x+57,209,mods[mod],15,ink);
      }else{
        wing+=wire(`M${x} 246V181`,c,.33);
        if(!generic&&(!pose&&!flow||play))wing+=txt(x+82,206,play&&pose?t('≤ 610 pairs','≤ 610 对'):bankNote,15,muted,500);
      }
      one+=left?wing:coloredPart('relation',wing);
    }
    two+=caption(zh?542:493,32,2,title2,19);
    const kLabel=(y)=>txt(374,y,'K, V',15.5,ocean),qLabel=(y)=>txt(833,y,'Q',16,pine);
    if(parallel)two+=parallelReads();
    else if(both){
      two+=line('M309 85H360',blue,1.9)+coloredPart('relation',wire('M360 85H401',blue,1.15))+kLabel(69)+dot(360,85,3.8,blue)
        +coloredPart('relation',wire('M891 85H799',teal,.72)+qLabel(69))
        +coloredPart('native',wire('M360 85V165Q360 177 372 177H401',blue,.22))
        +readBlock(true,600,85)+readBlock(false,600,177);
      two+=bridgeLink(600,115,31);
    }else{
      const mid=134;
      two+=wire('M309 85H361Q372 85 372 96V122Q372 134 384 134H401',blue,1.04)+kLabel(69)
        +readBlock(false,600,mid,392,68);
      if(multi)two+=wire('M891 85H838Q826 85 826 97V110Q826 121 815 121H799',teal,.95)+txt(827,68,'K, V',16,pine)
       +txt(600,73,play?timing:t('Independent relation banks','两组独立关系库'),17,muted,400);
      else two+=wire('M892 113H838Q826 113 826 125V126Q826 134 815 134H799',teal,.95)+qLabel(97)
       +txt(600,73,play?timing:flow?t('Shared bank, separate readouts','共享关系库，分别读取'):audio?constNote:pose?t('Endpoint matching','端点匹配'):t('Relation keys and values','关系键值'),17,muted,400);
    }
    if(multi||generic){
      const end=both?177:149;
      const path=wire(`M927 246V238Q927 226 915 226H842Q830 226 830 214V${end+12}Q830 ${end} 818 ${end}H799`,teal,.94)+qLabel(end-13);
      two+=generic?coloredPart('native',path):path;
    }
    base+=layer(0,card(sx,y,316,true)+card(rx,y,316,false),'source');
    const caX=525,cw=247;
    native+=wire(`M336 ${y}H${caX-cw/2-3}`,blue,.75)+txt((336+caX-cw/2)/2,y-18,'K, V',16,ocean)
      +wire(`M864 ${y}H${caX+cw/2+3}`,teal,1.15)+txt(parallel?795:806,y-18,'Q',16,pine)
      +box(caX-cw/2,y-25,cw,50,14,'#e5f6f0','#65b7a6',1.4)+nativeLabel(caX,y)
      +wire(pose?'M525 310V390Q525 402 537 402H632':`M${caX} ${y+25}V${ty-25}`,teal,.85);
    base+=box(6,349,1188,104,17,'#f6f8fa','#e0e7ec');
    three+=caption(38,play?ty-9:ty,3,pose?t('Motion prediction','运动预测'):title3,20);
    const exit=both?207:168;
    three+=parallel?parallelWires(ty):'<g class="update-wire">'+line('M740 275V295','white',8)+wire(`M740 ${exit}V${ty-25}`,amber,1.15)+txt(723,254,'H',18,burnt)+'</g>';
    if(pose){
      three+=predictionHead(ty);
      native=posePath(native,txt(532,y,t('Direct readout','直接读取'),19,muted));
    }else three+=parallel?parallelUpdate(ty):merge(ty);
    if(play)three+=stageSummary(ty);
    return [1200,460,base+layer(1,one)+layer(2,two)+layer(0,native,'native')+layer(3,three)];
  }
  function compact(){
    const lx=115,rx=305,y=154;
    let base='',one='',two='',three='',native='';
    base+=relationField();
    const bothSides=generic||multi;
    for(const left of [true,false]){
      const x=left?lx:rx,c=left?blue:teal;
      let wing='';
      if(left||bothSides){
        wing+=bankCard(x,35,left)+wire(`M${x} 69V58`,c,.9)
          +constructor(x,88,left)+wire(`M${x} 119V107`,c,.4)
          +dot(x-76,88,10,amber)+txt(x-76,88,'1',12,'#fff',650,'rma-sans');
        if(multi){
          const mod=left?first:second;
          wing+=box(x-80,120,160,67,12,left?lBlue:lTeal,left?'#b1d5ed':'#9ed0c7')+glyph(mod,x-34,140,c,21)
           +txt(x+15,141,mods[mod],16,ink)+list(x,168,c,.67,6);
        }
        one+=left?wing:coloredPart('relation',wing);
      }else{
        if(parallel)two+='<g class="receiver-timing">'+wire('M305 119V99',teal,.9)+[0,1].map((n)=>box(243,32+33*n,117,31,8,lTeal,'#8bccbf')+txt(301,48+33*n,flow?(n?mods.action:mods.flow)+' Q':n?t('Two reads','两次读取'):t('Action Q','动作 Q'),14,pine)).join('')+'</g>';
        else two+='<g class="receiver-timing">'+txt(x,34,t('Native query','原生查询'),17,pine)
          +line(`M${x-56} 61h112`,'#91c9bf',2)+dot(x+10,61,5.5,teal)
          +txt(x,84,dstDetail,14,muted)+wire(`M${x} 119V101`,teal,.9)+'</g>';
      }
      if(!multi)base+=layer(0,card(x,y,173,left),'source');
    }
    const a=both?241:263,b=both?308:277;
    two+=caption(zh?159:128,205,2,title2,16);
    if(parallel)two+=parallelReads();
    else{
    two+=wire(`M34 35H20Q10 35 10 45V${a-10}Q10 ${a} 20 ${a}H57`,blue,.5)
     +txt(43,a-13,'K,V',13,ocean);
    if(both){
      two+=readBlock(true,210,a,302,48)+readBlock(false,210,b,302,48)
         +coloredPart('native',wire('M10 230V298Q10 308 20 308H57',blue,1.3))
         +coloredPart('relation',wire('M386 35H399Q410 35 410 46V231Q410 241 400 241H363',teal,1.74)+txt(374,228,'Q',13,pine));
      two+=bridgeLink(210,265,18);
    }else{
      two+=readBlock(false,210,270,302,54);
      if(multi)two+=wire('M386 35H399Q410 35 410 46V246Q410 256 400 256H363',teal,1.6)+txt(379,243,'K,V',13,pine);
      if(!multi||play)two+=txt(210,225,play?timing:audio?constNote:bankNote,13.8,muted,400);
    }
    const targetQ=multi
      ?wire(`M355 377H384Q394 377 394 367V${b+10}Q394 ${b} 384 ${b}H363`,teal,.73)
      :generic?wire('M386 308H363',teal,1.61)+dot(386,308,3.5,teal)
      :wire('M361 61H399Q410 61 410 72V267Q410 277 400 277H363',teal,1.61);
    two+=coloredPart('native',targetQ+txt(373,b+(multi?14:-13),'Q',14,pine));
    }
    const cy=multi?431:395,fy=cy+109;
    base+=box(5,cy+43,410,100,14,'#f5f8fa','#e0e7ec');
    if(multi){
      native+=glyph('vision',70,377,blue,22)+glyph('touch',99,377,blue,22)+glyph('action',288,377,teal,20)
       +txt(327,377,t('Action','动作'),16,pine)
       +wire('M76 392V422Q76 431 85 431H93',blue,1.4)+wire('M323 392V421Q323 431 313 431H245',teal,.85);
    }else{
      native+=line(`M26 ${a-5}v10M386 ${(generic?a:b)-5}v10`,lOrange,6)
       +(generic?line('M26 302v12',lOrange,6):'')
       +wire('M66 189V196Q66 203 57 203H35Q26 203 26 212V383Q26 395 38 395H93',blue,.75)
       +wire('M355 189V196Q355 203 363 203H377Q386 203 386 212V383Q386 395 374 395H245',teal,.86);
    }
    native+=txt(multi?47:63,cy-14,'K, V',14,ocean)+txt(multi?348:341,cy-14,'Q',14,pine)
      +box(95,cy-21,148,42,11,'#e5f6f0','#75bfb3')+nativeLabel(169,cy)
      +wire(`M${pose?215:135} ${cy+21}V${fy-25}`,teal,1);
    three+=parallel?parallelWires(fy):'<g class="update-wire">'+line(`M275 ${cy-6}v12`,'white',7)+wire(`M275 ${both?332:297}V${fy-25}`,amber,1.12)+txt(290,cy-33,'H',16,burnt)+'</g>';
    three+=caption(18,cy+60,3,pose?t('Predict','预测'):t('Integrate','融合更新'),14);
    if(pose){
      native=posePath(native,txt(169,cy,t('Direct readout','直接读取'),16,muted));
      three+=predictionHead(fy);
    }else three+=parallel?parallelUpdate(fy):merge(fy);
    if(play)three+='<g class="stage-output">'+stageSummary(fy)+'</g>';
    return [420,fy+42,base+layer(1,one)+layer(2,two)+layer(0,native,'native')+layer(3,three)];
  }
  // Sec. 4.7 and Appendix A. Flow and action read the same RGB relations
  // through separate projections. The action stream stays outside Wan.
  function sharingMap(){
    const unified=flow,W=mobile?420:1200;
    const source=unified?'RGB':t('Video','视频'),flowLabel=t('Flow','光流'),action=t('Action','动作');
    const left=177;
    const relationName=unified?t('Shared RGB relations','共享 RGB 关系'):t('Video relations','视频关系');
    const label=(x,y,w,name,c,size=mobile?15:19)=>box(x-w/2,y-21,w,42,11,'white',c,1.25)+txt(x,y,name,size,c);
    const query=(x,y,kind,word)=>{
      const w=mobile?105:235;
      return box(x-w/2,y-21,w,42,11,lTeal,'#79c2b3')+glyph(kind,x-w/2+(mobile?17:32),y,teal,mobile?19:25)
       +txt(x+(mobile?10:12),y,word+' Q',mobile?13:18,pine);
    };
    const read=(x,y,w)=>box(x-w/2,y-22,w,44,11,'white','#e7a761',1.25)
      +txt(x-(mobile?43:76),y,t('Read','读取'),mobile?14:18,burnt)
      +operator(x+(mobile?26:41),y,mobile?91:138);
    const token=(x,y,name,kind,color)=>glyph(kind,x-(mobile?23:48),y,color,mobile?21:26)
        +txt(x+(mobile?11:16),y,name,mobile?14:19,color);
    const expert=(x,y,w,name,base,edge)=>box(x,y,w,mobile?93:91,15,base,edge)+txt(x+w/2,y+21,name,mobile?14.5:19,ink);
    const ny=mobile?309:239;
    const expertAction=t('Action expert','动作专家'),actionStream=t('Action stream','独立动作流');
    const title=unified?t('One source, two projections','共享关系，独立投影'):t('Across experts','跨专家读取');
    let s=box(5,5,W-10,mobile?286:217,18,lOrange,'#f3d5b4');
    if(!mobile){
      s+=line('M352 23V204M848 23V204','#e8c297',1.2,'3 6')
       +caption(zh?122:67,32,1,title1,19)+caption(zh?548:492,32,2,title2,19)+txt(1020,32,t('Receiver queries','接收端查询'),19,ink)
       +label(left,86,274,relationName,ocean)+wire('M177 141V108',blue,.95)
       +label(left,164,203,t('Φ · Pair frames','Φ · 帧间配对'),burnt)+wire('M177 239V186',blue,.4)
       +txt(600,70,title,18,muted,500);
      for(const [y,kind,word] of (unified?[[119,'flow',flowLabel],[183,'action',action]]:[[143,'action',action]])){
        s+=read(600,y,252)+query(1020,y,kind,word)+wire(`M902 ${y}H729`,teal,.8)
         +wire(`M314 86H374Q389 86 389 101V${y-13}Q389 ${y} 402 ${y}H472`,blue,.28)+txt(436,y-14,'K, V',15,ocean);
      }
    }else{
      s+=caption(zh?52:21,26,1,title1,14.7)+label(125,65,192,relationName,ocean,14.6)
       +wire('M125 101V87',blue,.7)+label(125,124,145,t('Φ · Pair frames','Φ · 帧间配对'),burnt)
       +wire('M105 309V300Q105 290 95 290H38Q28 290 28 280V136Q28 124 40 124H51',blue,.35)
       +caption(zh?266:224,26,2,title2,14.7)
       +txt(318,79,title,14.6,muted,500)+line('M24 159H397','#e8c297',1,'3 6');
      for(const [y,kind,word] of (unified?[[195,'flow',flowLabel],[256,'action',action]]:[[223,'action',action]])){
        s+=read(143,y,158)+query(351,y,kind,word)+wire(`M298 ${y}H224`,teal,.8)
          +wire(`M29 65H24Q14 65 14 75V${y-10}Q14 ${y} 24 ${y}H62`,blue,.28)+txt(45,y-13,'K,V',13.5,ocean);
      }
    }
    // The two query paths originate from different streams, even when
    // both receivers read the same RGB bank. White underlay at the crossing.
    const actionQ=mobile?(unified?'M351 309V278':'M351 309V245')
      :(unified?'M1020 239V205':'M1020 239V165');
    s+=wire(actionQ,teal,.6);
    if(unified){
      const flowQ=mobile?'M221 309V301Q221 290 232 290H250Q261 290 261 279V234Q261 225 270 225H337Q345 225 345 217'
        :'M749 239V226Q749 214 761 214H865Q877 214 877 202V168Q877 157 888 157H954Q966 157 966 145V141';
      s+=line(flowQ,'white',5)+wire(flowQ,teal,.12);
    }
    const x1=6,x2=mobile?267:865,w2=mobile?147:329,w1=unified?(mobile?250:825):w2;
    s+=expert(x1,ny,w1,unified?t('Wan2.2 · Unified backbone','Wan2.2 · 统一主干'):t('Video expert','视频专家'),lBlue,'#abd0e9')
      +expert(x2,ny,w2,unified?actionStream:expertAction,lTeal,'#9dcec2')
      +token(unified?(mobile?55:130):x1+w1/2,ny+59,source,'vision',ocean)
      +token(x2+w2/2,ny+59,action,'action',pine);
    if(unified){
      s+=token(mobile?207:706,ny+59,flowLabel,'flow',pine)
       +txt(mobile?133:420,ny+59,mobile?'↔':t('↔   Shared self-attention   ↔','↔   共享自注意力   ↔'),mobile?23:19,muted)
       +(mobile?txt(131,ny+79,t('Shared self-attention','共享自注意力'),12,muted):'');
    }else if(!mobile){
      s+=wire('M335 284H452',blue,.8)+wire('M865 284H748',teal,1.2)
        +label(600,284,290,t('Joint attention','联合注意力'),pine);
    }else s+=txt(211,ny+47,t('Joint attention','联合注意力'),14,pine)+txt(211,ny+67,'↔',20,teal);
    function updatePair(x,y,name){
      const r=mobile?18:22,dx=mobile?99:126,w=mobile?115:167;
      const left=mobile?name:t(name+' states',name+'特征');
      const right=mobile?t('Readout','关系读出'):t(name+' readout',name+'关系读出');
      return expression(x-dx,y,w,left,pine,lTeal,'#93cfc0',mobile?15:18)
        +wire(`M${x-dx+w/2} ${y}H${x-r}`,teal,.9)
        +expression(x+dx,y,w,right,burnt,lOrange,'#e7af79',mobile?15:18)
        +wire(`M${x+dx-w/2} ${y}H${x+r}`,amber,.9)+integrate(x,y,r/22);
    }
    const secondRow=mobile&&unified;
    s+=box(5,ny+(mobile?111:110),W-10,mobile?(secondRow?159:102):94,16,'#f6f8fa','#e0e7ec')
      +caption(mobile?24:34,mobile?442:396,3,mobile?t('Integrate','融合更新'):title3,mobile?15:19)
      +(unified?updatePair(mobile?210:454,mobile?483:396,flowLabel):'')
      +updatePair(mobile?210:unified?941:720,mobile?(secondRow?541:483):396,action);
    return [W,mobile?(secondRow?584:527):450,s];
  }
  const sharing=o.inquiry==='sharing';
  const [width,height,body]=sharing?sharingMap():mobile?compact():desktop();
  return `<svg id="${key}" class="rma-network" data-paired="${both?'yes':'no'}" data-model="${model}" data-mode="${mode||'overview'}" data-transfer="${ts} → ${tr}" data-layout="${mobile?'portrait':'wide'}" viewBox="0 0 ${width} ${height}" role="img" xmlns="http://www.w3.org/2000/svg">${defs}${body}${sharing?'':pairDetail()}</svg>`;
 }
 const mounted=new WeakMap();
 function render(node,options){
   const {stage,paused,baseline,route='both',pair='late',timeType='point',clock=null,...params}=options;
   const compact=node.clientWidth<700;
   const version=JSON.stringify([params,compact]);
   let svg=node.querySelector('svg.rma-network');
   const fromCA=svg?.dataset.focus==='ca'&&svg.dataset.model===params.model;
   const fresh=!svg||mounted.get(node)!==version;
   // Only fade changed computation layers. A CA/RMA focus change reuses the
   // existing SVG, and neither the cards nor the controls change position.
   const update=fresh&&params.playground&&svg&&svg.dataset.model===params.model
     &&svg.dataset.layout===(compact?'portrait':'wide')&&stage!==4&&stage!=='ca'
     &&!fromCA&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   const layers=el=>Array.from(el.children).filter(g=>g.matches('.rma-p1,.rma-p2,.rma-p3,.pair-detail'));
   const previous=update?layers(svg).map(g=>g.textContent):[];
   if(fresh){
     const phase=svg?.getCurrentTime()??.01;
     window.RMATiming.dispose(node);
     node.innerHTML=layout(params,compact);svg=node.firstElementChild;
     mounted.set(node,version);
     svg.setCurrentTime(phase);
     // A table row can change the construction and leave CA in one click.
     // Begin its transition with the same native path already in focus.
     if(fromCA&&stage!=='ca'){
       svg.dataset.focus='ca';
       svg.getBoundingClientRect();
     }
   }
   svg.dataset.route=route;
   svg.dataset.pair=pair;
   const ca=stage==='ca';
   svg.dataset.pathway=ca?'ca':'rma';
   svg.dataset.baseline=ca?(baseline||'ca'):'';
   const label=ca?svg.querySelector(baseline==='point'?'.ca-point':baseline==='expanded'?'.ca-expanded':'.ca-default')?.textContent
     :params.zh?'构造关系、跨模态交互、融合更新。':'Construct relations, transfer information, integrate the result.';
   svg.setAttribute('aria-label',svg.dataset.transfer+' · '+label);
   svg.dataset.focus=String(stage);
   if(update)layers(svg).forEach((g,i)=>{
     if(g.textContent===previous[i])return;
     const opacity=Number(getComputedStyle(g).opacity);
     if(!opacity)return;
     g.animate([{opacity:.3*opacity,transform:'translateY(2.5px)'},{opacity,transform:'none'}],
       {duration:275,easing:'cubic-bezier(.22,.72,.2,1)'});
   });
   const showing=stage===4&&params.rotate;
   window.RMATiming.present(node,svg,params,timeType,clock,showing,fresh);
   if(paused||showing)svg.pauseAnimations();else svg.unpauseAnimations();
 }
 window.RMAFlow={icon,render};
})();
