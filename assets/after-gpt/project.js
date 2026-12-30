// III · After GPT
{
  const project = document.getElementById('after-gpt');
  const spread = project.querySelector('#ag-spread');
  spread.addEventListener('click', () => enlarge(project.querySelector('.agConcept img[hidden]')));
  const actions = project.querySelector('.agGestures');
  const toggle = project.querySelector('.agToggle');
  const clips = [...actions.querySelectorAll('img')].map(img => ({
    img, poster:img.getAttribute('src'), loop:img.dataset.loop
  }));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motion = !reduceMotion.matches;
  let inRange = !('IntersectionObserver' in window);
  function refreshClips() {
    toggle.textContent = motion ? 'Show stills' : 'Play clips';
    const play = motion && inRange && !document.hidden && !project.hidden;
    for (const {img, poster, loop} of clips) {
      const file = play ? loop : poster;
      if (img.getAttribute('src') !== file) img.src = file;
    }
  }
  toggle.addEventListener('click', () => {
    motion = !motion;
    refreshClips();
  });
  reduceMotion.addEventListener('change', () => {
    motion = !reduceMotion.matches;
    refreshClips();
  });
  document.addEventListener('visibilitychange', refreshClips);
  if (!inRange) {
    new IntersectionObserver(([entry]) => {
      inRange = entry.isIntersecting;
      refreshClips();
    }, {rootMargin:'150px 0px'}).observe(actions);
  } else {
    new MutationObserver(refreshClips).observe(project,{attributes:true,attributeFilter:['hidden']});
  }
  refreshClips();

  // Visual timing from the portfolio plates. The bars are schematic marks, not device commands.
  const patterns = {
    controller: Array.from({length:8}, (_, i) => [i + 1, 0, 2, 8]),
    direct: [[1,0,.5,2]],
    sustained: [[1,0,2,8]],
    sequential: [[1,0,1,4], [2,1,2,4]],
    alternating: [[1,0,.5,2], [2,.5,1,2], [1,1,1.5,2], [2,1.5,2,2]],
    arm: [
      [8,.06,.61,9], [7,.73,1.29,9], [4,1.37,1.92,9],
      [2,2.06,2.61,9], [7,2.06,2.61,9], [7,2.63,3.24,10],
      [2,3.43,3.98,9], [5,4.08,4.64,9], [7,4.08,4.64,9],
      [2,4.69,5.25,9], [7,4.65,5.26,10]
    ],
    drawing: [[1,.07,.38,5], [2,.5,.75,4], [8,.8,1.35,9], [4,1.53,2.09,9], [7,2.11,2.66,9]],
    // Scene diagrams have no time axis. Horizontal positions are fractions of the plate.
    day04: [[1,.035,.325,9], [4,.36,.515,5], [6,.54,.66,4], [4,.72,.875,5], [6,.90,.975,2]],
    day18: [[1,.035,.325,9], [4,.685,.975,9]],
    day20: [[1,.035,.325,9], [5,.395,.685,9], [4,.685,.975,9]]
  };
  patterns.day08 = patterns.day04;
  const durations = {arm:6, drawing:2.66, controller:2.5};
  const frameStops = {
    arm: [0,.15,.256,.362,.468,.574,.68,.786,.893],
    drawing: [0,.082,.18,.27,.365,.455,.54,.62,.695,.766,.84,.91]
  };
  const percent = x => (x*100).toFixed(3)+'%';
  const all = (root,query) => [...root.querySelectorAll(query)];
  const playerList = [];

  // Each chart has a permanent registration grid and a separate moving signal layer.
  function makeWave(el, choice) {
    const key = el.dataset.chart;
    const scene = key.startsWith('day');
    const preset = el.closest('.agPreset');
    const kind = choice || key;
    const channels = preset ? 2 : scene ? 6 : 8;
    const timespan = scene ? 1 : durations[key] || 2.5;
    const ticks = scene ? 14 : key==='arm' ? 36 : key==='drawing' ? 18 : 10;
    const width = 1000, pitch = 20, height = pitch*channels;
    const left = s => s*width/timespan;
    let labels='', bg='', signal='', axis='';
    for (let i=0;i<channels;i++) {
      labels+='<span>CH'+(i+1)+'</span>';
      const row=i*pitch;
      for (let col=0;col<ticks;col++){
        const d=width/ticks;
        bg+='<rect x="'+(col*d+d*.045)+'" y="'+(row+5)+'" width="'+(d*.91)+'" height="10"/>';
      }
    }
    for(const [ch, start, end, bars] of patterns[kind]){
      const x=left(start), r=left(end), y=(ch-1)*pitch;
      const spacing=(r-x)/bars;
      signal+='<rect fill="white" x="'+x+'" y="'+(y+2)+'" width="'+(r-x)+'" height="16"/>';
      signal+='<path d="M'+Math.max(0,x-4)+' '+(y+16)+'H'+x+'V'+(y+3)+'H'+r+'V'+(y+16)+'H'+Math.min(width,r+4)+'"/>';
      for (let i=0;i<bars;i++){
        signal+='<rect x="'+(x+(i+.21)*spacing)+'" y="'+(y+5)+'" width="'+(.56*spacing)+'" height="11"/>';
      }
    }
    if(!scene && !preset) {
      const interval=key==='arm'?1:.5;
      for (let t=0;t<=timespan;t+=interval) {
        axis+='<span style="left:'+percent(t/timespan)+'">'+t+(t===0?' s':'')+'</span>';
      }
    }
    const svg = (cls,content) => '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none">'+content+'</svg>';
    el.style.setProperty('--channels',channels);
    el.innerHTML='<span class="agChannels">'+labels+'</span><span class="agPlot">'+
      svg('agGrid',bg)+svg('agTrace',signal)+'<span class="agNeedle"></span></span>'+
      (axis?'<span class="agTicks">'+axis+'</span>':'');
    if(!preset){
      const names=[...new Set(patterns[kind].map(s=>'CH'+s[0]))];
      el.setAttribute('role','img');
      el.setAttribute('aria-label',(key==='controller'?'Simulated controller output':scene?'Scene signal diagram':'Movement timing')+'. Active channels in order of first appearance: '+names.join(', ')+'.');
    }
  }

  function createPlayer(root) {
    const key=root.dataset.player;
    const scene=key.startsWith('day');
    const seconds=durations[key];
    const timeMs=key==='arm'?6000:key==='drawing'?4400:scene?4000:4200;
    const toggleButton=root.querySelector('[data-play]');
    const timeline=root.querySelector('.agTimeline');
    const readout=root.querySelector('.agReadout');
    const frame=root.querySelector('.agFrames');
    const main=root.querySelector('.agWave');
    const state={inView:!('IntersectionObserver' in window),playing:!reduceMotion.matches};
    let previous=0, id=0, elapsed=0, lastFrame=-1, slider;
    all(root,'.agWave').forEach(el=>makeWave(el));
    function paint(position) {
      const p=Math.max(0,Math.min(1,position));
      root.style.setProperty('--progress',percent(p));
      root.classList.toggle('agComplete',p===1);
      if (timeline) {
        const stops=frameStops[key];
        const index=stops.reduce((last,n,i)=>p>=n?i:last,0);
        if(index!==lastFrame){
          frame.style.objectPosition=percent(index/(stops.length-1))+' center';
          lastFrame=index;
        }
        const t=p*seconds;
        readout.textContent=t.toFixed(2)+' / '+seconds.toFixed(2)+' s';
        slider.value=t.toFixed(3);
        slider.setAttribute('aria-valuetext',t.toFixed(2)+' seconds');
      }
    }
    const running=()=>state.inView && state.playing && !document.hidden && !project.hidden && !document.querySelector('dialog[open]');
    function tick(now){
      id=0;
      if(!running()){previous=0;return}
      if(previous)elapsed+=Math.min(90,now-previous);
      previous=now;
      if(elapsed>timeMs+2100)elapsed=0;
      if(elapsed<timeMs+100)paint(elapsed/timeMs);
      id=requestAnimationFrame(tick);
    }
    function update() {
      if(toggleButton)toggleButton.textContent=state.playing?'Pause':'Play';
      if(running()){
        if(!id)id=requestAnimationFrame(tick);
      }else{
        if(id)cancelAnimationFrame(id);
        previous=id=0;
      }
    }
    function setPlaying(play,restart=false) {
      state.playing=play;
      if(restart || (play && elapsed>=timeMs)){elapsed=0;previous=0;paint(0)}
      update();
    }
    if(timeline){
      slider=document.createElement('input');
      slider.type='range';slider.className='agScrub';
      slider.min=0;slider.max=seconds;slider.step=.01;
      slider.setAttribute('aria-label',(key==='arm'?'Arm movement':'Drawing')+' timeline in seconds');
      slider.addEventListener('input',()=>{
        const t=Number(slider.value);
        setPlaying(false);
        elapsed=timeMs*t/seconds;
        paint(t/seconds);
      });
      timeline.append(slider);
      root.querySelector('[data-replay]').addEventListener('click',()=>setPlaying(true,true));
    }
    if(toggleButton)toggleButton.addEventListener('click',()=>setPlaying(!state.playing));
    if(key==='controller'){
      const options=all(root,'[data-mode]');
      for(const option of options)option.addEventListener('click',()=>{
        for(const btn of options)btn.setAttribute('aria-pressed',String(option===btn));
        const mode=option.dataset.mode;
        root.querySelector('.agModeLabel').textContent=option.querySelector('b')?.textContent || 'Controller output';
        makeWave(main,mode);
        if(reduceMotion.matches || !state.playing){elapsed=timeMs;paint(1);setPlaying(false)}
        else setPlaying(true,true);
      });
    }
    function reset(){
      elapsed=reduceMotion.matches?timeMs:0;
      paint(elapsed/timeMs);
      setPlaying(!reduceMotion.matches);
    }
    reset();
    if('IntersectionObserver' in window){
      new IntersectionObserver(entries=>{
        const entry=entries[entries.length-1];
        state.inView=entry.isIntersecting && entry.intersectionRatio>=.13;
        update();
      },{threshold:[0,.13]}).observe(root);
    }
    playerList.push({key,scene,reset,setPlaying,update});
  }
  all(project,'[data-player]').forEach(createPlayer);
  const dayControl=project.querySelector('#ag-day-control');
  let playDays=!reduceMotion.matches;
  function labelDays(){dayControl.textContent=playDays?'Pause signals':'Play signals'}
  labelDays();
  dayControl.addEventListener('click',()=>{
    playDays=!playDays;
    for(const player of playerList)if(player.scene)player.setPlaying(playDays);
    labelDays();
  });
  reduceMotion.addEventListener('change',()=>{
    for(const player of playerList)player.reset();
    playDays=!reduceMotion.matches;labelDays();
  });
  const syncPlayers=()=>playerList.forEach(p=>p.update());
  document.addEventListener('visibilitychange',syncPlayers);
  const watch=new MutationObserver(syncPlayers);
  watch.observe(project,{attributes:true,attributeFilter:['hidden']});
  for(const dialog of document.querySelectorAll('dialog'))watch.observe(dialog,{attributes:true,attributeFilter:['open']});
}
