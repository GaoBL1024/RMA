/* Table 1 is the common comparison. A selected route may add the corresponding
   breakdown from Appendix D or Table 12, with the same baseline as the paper. */
(() => {
  'use strict';
  const models = {
    fast: {name:'FastWAM', pair:['vision','action']},
    flow: {name:'FlowWAM', pair:['vision','flow']},
    me:   {name:'ME-Dex', pair:['vision','touch']},
    audio:{name:'MMAudio', pair:['vision','audio']},
    pose: {name:'Pose2Motion', pair:['pose','motion']}
  };
  const keys = ['all', ...Object.keys(models)];
  const playgroundMetric = {fast:0,flow:1,me:1,audio:2,pose:0};
  const words = {
    vision:['Vision','视觉'], action:['Action','动作'], flow:['Flow','光流'],
    touch:['Touch','触觉'], audio:['Audio','音频'], pose:['Pose','位姿'], motion:['Motion','运动']
  };

  // RMA_MMAudio/paper_configs/reference_metrics.json, native vs. main5_lateq.
  // Compute changes before rounding to the display precision of Tables 1 and 12.
  function audioMetric(metric,before,after,digits=5){
    const change=(after / before - 1)*100;
    const percent=(change<0?'−':'+')+Math.abs(change).toFixed(2)+'%';
    return ['audio','VGGSound · '+metric,before.toFixed(digits),after.toFixed(digits),percent];
  }
  const libero = {native:'98.35%',rma:'99.05%',gain:'+0.70 pp'};
  const main = [
    ['fast','LIBERO ↑',libero.native,libero.rma,libero.gain],
    ['fast','LIBERO-Plus ↑','62.21%','72.13%','+9.92 pp'],
    ['fast','RoboTwin 2.0 ↑','90.58%','91.35%','+0.77 pp'],
    ['flow','RoboTwin 2.0 ↑','83.30%','85.35%','+2.05 pp'],
    ['me','RoboTwin Clean ↑','87.88%','88.14%','+0.26 pp'],
    ['me','RoboTwin Random ↑','56.82%','57.50%','+0.68 pp'],
    audioMetric('DeSync ↓',0.6306155985689345,0.622994548916057,4),
    audioMetric('IB-Score ↑',0.2596627175807953,0.2600466310977936),
    audioMetric('FD-VGG ↓',0.9507289747373306,0.9247610745019159,4),
    ['pose','nuScenes · Linear RMSE ↓','1.96092 m/s','1.88656 m/s','−3.79%']
  ];
  const breakdown = {
    flow:[
      ['flow','RoboTwin Clean ↑','81.20%','85.80%','+4.60 pp'],
      ['flow','RoboTwin Random ↑','85.40%','84.90%','−0.50 pp']
    ],
    audio:[
      audioMetric('FD-PANN ↓',6.888383969898314,6.821191565032763),
      audioMetric('FD-PASST ↓',65.33268277760726,64.5138829061807),
      audioMetric('KL-PANN ↓',1.7531743049621582,1.751456379890442),
      audioMetric('KL-PASST ↓',1.6443772315979004,1.6430104970932007),
      audioMetric('ISC-PANN ↑',9.859740132415169,9.886909081197327),
      audioMetric('ISC-PASST ↑',8.903569900921514,8.92392357508532)
    ]
  };
  function details(t) {
    return {
      all: {
        source:t('Table 1 · Main comparisons','表 1 · 主实验'),
        note:t('Robot success rates use percentage points (pp). Audio metrics and motion error use relative changes. LIBERO reports the best run per method. LIBERO-Plus tests zero-shot transfer. See Appendix D for evaluation protocols.',
               '机器人成功率以百分点（pp）表示差值，音频指标和运动误差以相对变化表示。LIBERO 采用各方法的最佳单次结果，LIBERO-Plus 采用零样本评估。评测协议见附录 D。')
      },
      fast: {
        path:t('Vision → Action','视觉 → 动作'),
        source:t('Table 1 · FastWAM','表 1 · FastWAM'),
        stat:libero.rma.slice(0,-1),unit:'%',label:'LIBERO · '+libero.gain,
        story:t(`Action queries read visual changes between frames. LIBERO success rose from ${libero.native} to ${libero.rma}. The same policy reached 72.13% on LIBERO-Plus without further training.`,
                `动作查询读取帧间的视觉变化，LIBERO 成功率从 ${libero.native} 提高到 ${libero.rma}。同一策略无需额外训练，在 LIBERO-Plus 上取得了 72.13% 的成功率。`),
        note:t('LIBERO reports the best run for each method. Changes are in percentage points (pp). LIBERO-Plus covers 10,030 unseen variants. See Appendix D and Table 9.',
               'LIBERO 采用各方法的最佳单次结果，成功率变化以百分点（pp）表示。LIBERO-Plus 包含 10,030 个未见测试变体，详见附录 D 和表 9。')
      },
      flow: {
        path:t('Vision → Flow and action','视觉 → 光流与动作'),
        source:t('Table 1 · Appendix D','表 1 · 附录 D'),
        stat:'+2.05',unit:'pp',label:t('Mean action success','平均动作成功率'),
        story:t('Flow and action queries share the same visual relations. The joint model gained 4.60 points on Clean and lost 0.50 on Random, raising mean action success to 85.35%.',
                '光流和动作查询共享同一组视觉关系。完整模型的动作成功率在 Clean 上提高 4.60 个百分点，在 Random 上下降 0.50 个百分点，平均成功率升至 85.35%。'),
        note:t('The first row weights Clean and Random equally. Differences are in percentage points (pp). The experiment measures action success with both readouts active.',
               '第一行为 Clean 和 Random 的等权平均，变化以百分点（pp）表示。实验在光流和动作同时读取视觉关系时评估动作成功率。')
      },
      me: {
        path:t('Vision and touch → Action','视觉与触觉 → 动作'),
        source:t('Tables 1 & 3 · Bridge LateQ','表 1、表 3 · Bridge LateQ'),
        stat:'+0.68',unit:'pp',label:t('RoboTwin Random success','RoboTwin Random 成功率'),
        story:t('Visual relations update tactile relations. Action queries then read both sets. The full model reached 57.50% success on RoboTwin Random.',
                '触觉关系先读取视觉关系，再由动作查询同时读取原始视觉关系和更新后的触觉关系。这条完整路径在 Random 上的成功率为 57.50%。'),
        note:t('The table compares Bridge LateQ with native CA in percentage points (pp). Table 3 also compares Bridge LateQ with Direct LateQ, a different baseline.',
               '本表将 Bridge LateQ 与原生 CA 比较，变化以百分点（pp）表示。论文表 3 还提供与 Direct LateQ 的对照，两组比较的基线不同。')
      },
      audio: {
        path:t('Vision → Audio','视觉 → 音频'),
        source:t('Table 12 · Main5 (LateQ)','表 12 · Main5（LateQ）'),
        stat:'9',unit:'/ 9',label:t('Metrics improved','改善的音频指标'),
        story:t('Audio queries read visual changes across five frame intervals. DeSync fell by 1.21% and FD-VGG by 2.73%, improving both synchronization and generation quality.',
                '音频查询读取五种帧间隔内的视觉变化。DeSync 下降 1.21%，FD-VGG 下降 2.73%，音画同步性与生成质量均有改善。'),
        note:t('Arrows indicate the better direction. Relative changes use the unrounded supplementary measurements for native CA and Main5 LateQ. The table follows the paper’s display precision.',
               '箭头表示指标的优选方向。相对变化按补充材料中原生 CA 和 Main5 LateQ 的未舍入值计算，表格保留论文的显示精度。')
      },
      pose: {
        path:t('Pose → Motion','位姿 → 运动'),
        source:t('Tables 1 & 5 · nuScenes','表 1、表 5 · nuScenes'),
        stat:'−3.79',unit:'%',label:t('Linear velocity RMSE','线速度均方根误差'),
        story:t('A motion query reads relations between time-stamped poses. Across four training seeds, mean linear velocity error fell from 1.96092 to 1.88656 m/s.',
                '运动查询读取带时间戳的位姿之间的关系。四个训练种子下，线速度的平均均方根误差由 1.96092 降至 1.88656 m/s。'),
        note:t('Lower RMSE is better. Native CA uses index RoPE. RMA uses endpoint-based Δ-RoPE. The relative change averages paired runs as described in Appendix D.1.',
               '均方根误差越低越好。原生 CA 采用索引 RoPE，RMA 采用端点式 Δ-RoPE。相对变化按配对实验取平均，见附录 D.1。')
      }
    };
  }

  function pairButton(key,t,selected) {
    const model=models[key];
    let name=t('All pairs','全部组合'),subtitle=t('5 models','5 个模型');
    let icons='<svg class="pair-grid" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/><rect x="2" y="14" width="8" height="8" rx="2"/><rect x="14" y="14" width="8" height="8" rx="2"/></svg>';
    if(model){
      const [from,to]=model.pair;
      name=t(...words[from])+' &amp; '+t(...words[to]);
      subtitle=model.name;
      icons=window.RMAFlow.icon(from)+'<i>&amp;</i>'+window.RMAFlow.icon(to);
    }
    return `<button type="button" aria-pressed="${selected}" aria-controls="table" data-filter="${key}">
      <span class="pair-icons" aria-hidden="true">${icons}</span>
      <span class="pair-name">${name}</span><small>${subtitle}</small>
    </button>`;
  }
  function summary(key,info,t) {
    return `<div class="pair-insight">
      <div><strong>${info.stat}<small>${info.unit}</small></strong><span>${info.label}</span></div>
      <p>${info.story}</p>
      <a class="inline-link" data-lab data-route="${key}" href="playground.html?model=${key}&amp;metric=${playgroundMetric[key]}" aria-label="${t('Open','打开')} ${models[key].name} ${t('in Playground','交互演示')}">${t('Open Playground','打开交互演示')}<svg aria-hidden="true"><use href="#next"/></svg></a>
    </div>`;
  }
  function scores(key,copy,t){
    const rows=key==='all'?main:main.filter(row=>row[0]===key).concat(breakdown[key]||[]);
    const labels=[t('Model','模型'),t('Benchmark / metric','基准与指标'),'Native','RMA + Δ-RoPE',t('Change','变化')];
    return `<table aria-label="${copy[key].source}">
      <thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([id,metric,before,after,delta],i)=>{
        const repeat=i>0&&rows[i-1][0]===id;
        const down=metric.endsWith('↓');
        const loss=down!==delta.startsWith('−');
        if(id==='pose')metric=t(metric,'nuScenes · 线速度 RMSE ↓');
        if(key==='flow'&&i===0)metric=t('RoboTwin 2.0 · Mean ↑','RoboTwin 2.0 · 平均 ↑');
        const featured=key==='fast'&&i===playgroundMetric.fast;
        return `<tr${featured?' class="pair-featured"':''}><td class="${repeat?'repeat':''}"><b>${models[id].name}</b><small>${copy[id].path}</small></td>
          <td>${metric}</td><td>${before}</td><td>${after}</td><td${loss?' class="pair-loss"':''}>${delta}</td></tr>`;
      }).join('')}</tbody></table>`;
  }
  function render({zh=false,filter='all'}={}){
    const t=(en,cn)=>zh?cn:en,key=keys.includes(filter)?filter:'all';
    const root=document.getElementById('results');
    const get=sel=>root.querySelector(sel), tabs=get('#filters'), table=get('#table');
    const copy=details(t);
    get('#rtitle').innerHTML=t('Results by <br><em>modality pair.</em>','按模态组合查看结果。');
    get('.section-head p').textContent=t('RMA with Δ-RoPE improved all five models across three tasks. Choose a pair to see how the full model performed.',
      'RMA 与 Δ-RoPE 在三类任务上使五个模型均有提升。选择一组模态，查看完整模型在各项评测中的表现。');
    tabs.setAttribute('aria-label',t('Select a modality pair','选择模态组合'));
    // Preserve the active control and keyboard focus when only the results change.
    const lang=zh?'zh':'en';
    if(tabs.dataset.pairLang!==lang){
      tabs.innerHTML=keys.map(id=>pairButton(id,t,key===id)).join('');
      tabs.dataset.pairLang=lang;
      tabs.onclick=event=>{
        const button=event.target.closest('button[data-filter]');
        if(!button||button.getAttribute('aria-pressed')==='true')return;
        api.onChange(button.dataset.filter);
      };
    }else{
      for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.filter===key));
    }
    get('.table-id').textContent=copy[key].source;
    table.innerHTML=(key==='all'?'':summary(key,copy[key],t))+scores(key,copy,t);
    get('.footnote').textContent=copy[key].note;
  }
  const api={render,onChange:key=>render({filter:key,zh:document.documentElement.lang.startsWith('zh')})};
  window.RMAPairs=api;
})();
