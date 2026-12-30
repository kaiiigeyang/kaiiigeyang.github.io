'use strict';
// Keep native video controls, including on browsers without a service worker.
const videoParts = {
  "assets/films/frequencies.mp4": {
    "url": "assets/films/frequencies-81efb7ed29",
    "size": 40988719
  }
};
const videoLoads = new WeakMap();
const hasStream = () => navigator.serviceWorker?.controller?.scriptURL === new URL('/media-worker.js',location).href;
const workerReady = navigator.serviceWorker && !hasStream()
  ? navigator.serviceWorker.register('/media-worker.js').then(() => navigator.serviceWorker.ready).then(() => {
      if (hasStream()) return;
      return new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    }).catch(()=>{}) : Promise.resolve();
function releaseSource(el) {
  const state=videoLoads.get(el);
  state?.abort.abort();
  if (state?.blob) URL.revokeObjectURL(state.blob);
  videoLoads.delete(el);
  el.onerror=null;
}
function loadSource(el, src, ready, label) {
  releaseSource(el);
  const file=videoParts[src];
  if (!file) { el.src=src; ready(); return; }
  const state={abort:new AbortController()};
  videoLoads.set(el,state);
  const signal=state.abort.signal;
  const title=label?.textContent;
  async function join() {
    el.onerror=null;
    try {
      const segments=[];
      const block=4*1024*1024;
      for (let offset=0; offset<file.size; offset+=block) {
        if(label)label.textContent=title+' · '+Math.floor(offset/file.size*100)+'%';
        const part=file.url+'/'+String(offset/block).padStart(2,'0')+'.bin';
        const response=await fetch(part,{signal});
        const blob=await response.blob();
        if(!response.ok || blob.size!==Math.min(block,file.size-offset)) throw Error('Incomplete film');
        segments.push(blob);
      }
      if(signal.aborted)return;
      if(label)label.textContent=title;
      el.src=state.blob=URL.createObjectURL(new Blob(segments,{type:'video/mp4'}));
      ready();
    } catch(error) {
      if(signal.aborted)return;
      if(label)label.textContent=title+' · Unable to load film. Please reopen to retry.';
      else el.dispatchEvent(new Event('error'));
    }
  }
  function start() {
    if(signal.aborted)return;
    if(!hasStream()){join(); return;}
    el.addEventListener('error',event=>{event.stopImmediatePropagation();join()}, {capture:true,once:true,signal});
    el.src=src+'?stream=1';
    ready();
  }
  if(hasStream())start();
  else Promise.race([workerReady,new Promise(resolve=>setTimeout(resolve,1200))]).then(start);
}

const $ = (s,base=document)=>base.querySelector(s);
const $$ = (s,base=document)=>[...base.querySelectorAll(s)];
const media = {"epriderra-first-lines":"assets/robot-print/first-lines.mp4","epriderra-loops":"assets/robot-print/loops.mp4","epriderra-contour":"assets/robot-print/contour.mp4","epriderra-nozzle":"assets/robot-print/nozzle.mp4","1987":"assets/1987.6bf6d5b96afe.webp","1991":"assets/1991.4d4db2c9c3f7.jpg","1993":"assets/1993.78d01669568c.jpg","1995":"assets/1995.5793e34c87ee.jpg","1997":"assets/1997.371ea3f2de18.jpg","1999":"assets/1999.1af3316518c6.webp","513":"assets/513.0434f1fd93e8.webp","514":"assets/514.b77df04004f6.webp","532":"assets/532.48ab49cb5231.webp","534":"assets/534.e05f6b5aea32.webp","7990":"assets/7990.fc6fe0a9b6c2.jpg","assembly1":"assets/assembly1.35f59575db06.webp","assembly2":"assets/assembly2.568ce8670f49.webp","assembly3":"assets/assembly3.6428ee0d82e0.webp","assembly4":"assets/assembly4.0330d8f80277.webp","bend":"assets/bend.4a04fa0e302b.webp","bio-arm":"assets/bio-arm.ee6737dbe0c3.webp","bio-back":"assets/bio-back.9fdb292e304a.webp","bio-bars1":"assets/bio-bars1.8b1bcfc40049.webp","bio-bars2":"assets/bio-bars2.874d5a73646b.webp","bio-bars3":"assets/bio-bars3.0780ed8274f1.webp","bio-bars4":"assets/bio-bars4.3d38edaf0854.webp","bio-bars5":"assets/bio-bars5.511d0932c130.webp","bio-bars6":"assets/bio-bars6.667f2c5e436c.webp","bio-bars7":"assets/bio-bars7.2f6bc9623a41.webp","bio-bars8":"assets/bio-bars8.8b87e88b50ed.webp","bio-bars9":"assets/bio-bars9.5ecb3549cdbd.webp","bio-bond1":"assets/bio-bond1.11508a9678d3.webp","bio-bond2":"assets/bio-bond2.f9fbe1dd47a1.webp","bio-bond3":"assets/bio-bond3.7f2884dff427.webp","bio-cabbage":"assets/bio-cabbage.ef9c4f2d1883.webp","bio-chains":"assets/bio-chains.17705d251a9a.webp","bio-close":"assets/bio-close.7568c4f10792.webp","bio-curve":"assets/bio-curve.90a4ca2c2e49.webp","bio-cycles":"assets/bio-cycles.65a1198b69e0.webp","bio-dish":"assets/bio-dish.95e991f575e7.webp","bio-forces":"assets/bio-forces.4b2328bd72b4.png","bio-form":"assets/bio-form.c03b9a495dc5.webp","bio-gradient":"assets/bio-gradient.0a682c1cabfd.webp","bio-held":"assets/bio-held.addf960926bc.webp","bio-hero":"assets/bio-hero.4f2b261e31c6.webp","bio-icon1":"assets/bio-icon1.7fcf5e6169f7.webp","bio-icon2":"assets/bio-icon2.a9a3bc5e5d66.webp","bio-icon3":"assets/bio-icon3.8a425cf5095d.webp","bio-icon4":"assets/bio-icon4.ddd325efa319.webp","bio-in-hands":"assets/bio-in-hands.fdb7767beccb.webp","bio-indicators":"assets/bio-indicators.64a1b3ae6569.webp","bio-journey1":"assets/bio-journey1.c9af89c047ad.webp","bio-journey2":"assets/bio-journey2.9227424f20f6.webp","bio-journey3":"assets/bio-journey3.516f309cba60.webp","bio-journey4":"assets/bio-journey4.e3887958a50f.webp","bio-journey5":"assets/bio-journey5.e0876128c327.webp","bio-journey6":"assets/bio-journey6.99177a4b8820.webp","bio-light":"assets/bio-light.52f44dc35799.webp","bio-loops":"assets/bio-loops.7443a6723525.webp","bio-mesh":"assets/bio-mesh.0d0bb9e2e729.webp","bio-network":"assets/bio-network.e6860df19b2a.webp","bio-parameters":"assets/bio-parameters.b7b03b514144.webp","bio-pigment":"assets/bio-pigment.84e4e16f759b.webp","bio-plot1":"assets/bio-plot1.6fde0b52c68a.webp","bio-plot2":"assets/bio-plot2.2109401017d0.webp","bio-plot3":"assets/bio-plot3.715f4a3db0e0.webp","bio-plot4":"assets/bio-plot4.aef644a58494.webp","bio-pore1":"assets/bio-pore1.7ceca25beddc.webp","bio-pore2":"assets/bio-pore2.2187ab98578d.webp","bio-pore3":"assets/bio-pore3.dea8e74fda1a.webp","bio-pose":"assets/bio-pose.3c61dcab7d3e.webp","bio-prep1":"assets/bio-prep1.9b93b7378f1d.webp","bio-prep2":"assets/bio-prep2.e37fefaa2b81.webp","bio-prep3":"assets/bio-prep3.eaf8806fb9cc.webp","bio-prep4":"assets/bio-prep4.f9e3dabf8d5a.webp","bio-printbed":"assets/bio-printbed.58088bde77a0.jpg","bio-printer":"assets/bio-printer.7850ca56a72f.jpg","bio-stretch":"assets/bio-stretch.1cb21625e4d1.webp","bio-surface1":"assets/bio-surface1.78055504a312.webp","bio-surface10":"assets/bio-surface10.b8166ebe5353.webp","bio-surface11":"assets/bio-surface11.102f312825ce.webp","bio-surface12":"assets/bio-surface12.6de26d0f8b02.webp","bio-surface13":"assets/bio-surface13.88a0a3e28931.webp","bio-surface14":"assets/bio-surface14.f858f9f60cb5.webp","bio-surface15":"assets/bio-surface15.833417f78a3d.webp","bio-surface16":"assets/bio-surface16.4da1b3b14bac.webp","bio-surface2":"assets/bio-surface2.2a83e276cd62.webp","bio-surface3":"assets/bio-surface3.54f3061746bb.webp","bio-surface4":"assets/bio-surface4.680b028ace1d.webp","bio-surface5":"assets/bio-surface5.c17d4d82e899.webp","bio-surface6":"assets/bio-surface6.bb4a7d649def.webp","bio-surface7":"assets/bio-surface7.1b5201ac710b.webp","bio-surface8":"assets/bio-surface8.6d3f5874d472.webp","bio-surface9":"assets/bio-surface9.5f3fb5367b2b.webp","bio-timeline":"assets/bio-timeline.fb3ec1b802aa.webp","bio-tips":"assets/bio-tips.c755238d9de3.webp","bio-tool":"assets/bio-tool.c82637515051.webp","bio-tools":"assets/bio-tools.891d5e60ae8e.webp","bio-trial1":"assets/bio-trial1.3d826c506ca6.webp","bio-trial2":"assets/bio-trial2.dff41671a8d0.webp","bio-trial3":"assets/bio-trial3.745145c9bfe8.webp","bio-trial4":"assets/bio-trial4.16e244720836.webp","bio-trial5":"assets/bio-trial5.eb376b17ec0f.webp","bio-trial6":"assets/bio-trial6.beb6a8d3acca.webp","bio-trial7":"assets/bio-trial7.3ec1b63ab0e7.webp","bio-trial8":"assets/bio-trial8.a9ed685c2b65.webp","bio-trial9":"assets/bio-trial9.e1a37b36e1ee.webp","bio-weight":"assets/bio-weight.37ee95c9f351.webp","bio-workflow-extrude":"assets/bio-workflow-extrude.a33323adab2c.webp","bio-workflow-path":"assets/bio-workflow-path.752be07bf345.webp","bio-workflow-scan":"assets/bio-workflow-scan.f803ccea2868.webp","bio-wrist":"assets/bio-wrist.8af26d490150.webp","column":"assets/column.53d33ef2fd5d.webp","cover-1":"assets/cover-1.89aaff73e2de.webp","cover-2":"assets/cover-2.31266371652a.webp","cover-4":"assets/cover-4.7785fe48dbc1.webp","cover-5":"assets/cover-5.7af37c801273.webp","cover-6":"assets/cover-6.585e726dee2b.webp","crossed":"assets/crossed.ee10c6def28e.webp","draw1":"assets/draw1.0a6d7db00b37.webp","draw2":"assets/draw2.5183b600ba71.jpg","draw3":"assets/draw3.1facfefb088e.webp","draw4":"assets/draw4.d56f77c11193.webp","draw5":"assets/draw5.d9d7ed982804.webp","draw6":"assets/draw6.6f872b7cabce.webp","drawing":"assets/drawing.7274491a4538.webp","drawing-to-table":"assets/drawing-to-table.f58f8086dd4b.webp","early1":"assets/early1.cb81e77b2d19.webp","early2":"assets/early2.9cc6a032871c.webp","encoding":"assets/encoding.a76f0db5dfff.webp","film2b":"assets/film2b.f242364de83c.webp","film3":"assets/film3.1a87d61230bb.webp","film4":"assets/film4.0b30cb9e595d.webp","film5":"assets/film5.dcb20fd63004.webp","film6":"assets/film6.f896ca88505b.webp","fold1":"assets/fold1.dbcf9d84fd85.webp","fold2":"assets/fold2.461ae3ace6d5.webp","fold3":"assets/fold3.8592691ae174.webp","fold4":"assets/fold4.61c13f5bb9fe.webp","fold5":"assets/fold5.1ee4e81a5d39.webp","fq-a14":"assets/fq-a14.cab88f96c1d4.webp","fq-a21":"assets/fq-a21.20e37ac1b0e0.webp","fq-a28":"assets/fq-a28.3ed54bfcfb5d.webp","fq-a42":"assets/fq-a42.d84123e464eb.webp","fq-a7":"assets/fq-a7.4f33642826ca.webp","fq-array":"assets/fq-array.9ebf51e76e28.webp","fq-assembly":"assets/fq-assembly.75dde21bf26a.webp","fq-b14":"assets/fq-b14.631e7e100617.webp","fq-b21":"assets/fq-b21.069d5a20ce27.webp","fq-b28":"assets/fq-b28.cba1bae8f63a.webp","fq-b42":"assets/fq-b42.13c443a24388.webp","fq-b7":"assets/fq-b7.8352096a8bc9.webp","fq-c14":"assets/fq-c14.431814c0ce4d.webp","fq-c21":"assets/fq-c21.1fadc74cb54e.webp","fq-c28":"assets/fq-c28.cc2b9a7eefeb.webp","fq-c42":"assets/fq-c42.992e1a8d6a1e.webp","fq-c7":"assets/fq-c7.697159cdee38.webp","fq-chip":"assets/fq-chip.39efe50054b6.webp","fq-console":"assets/fq-console.3a129d8cb6b1.webp","fq-contacts":"assets/fq-contacts.6a2e93414fd9.webp","fq-detail":"assets/fq-detail.6a8c608faeee.webp","fq-dome":"assets/fq-dome.318c152ddf28.webp","fq-drawing":"assets/fq-drawing.1bf3e4828d93.webp","fq-entrance":"assets/fq-entrance.f449cbfe3a92.webp","fq-extraction":"assets/fq-extraction.bee280601358.webp","fq-guests":"assets/fq-guests.352b85fef338.webp","fq-lab":"assets/fq-lab.ef1328228014.webp","fq-labstrip":"assets/fq-labstrip.fe5137614b90.webp","fq-layout1":"assets/fq-layout1.dcfb94facba8.webp","fq-layout2":"assets/fq-layout2.6be65b31b935.webp","fq-layout3":"assets/fq-layout3.cc6d81700ce9.webp","fq-mapping":"assets/fq-mapping.9e0cf2a2b74b.webp","fq-micrographs":"assets/fq-micrographs.16c8a5f4f451.webp","fq-origins":"assets/fq-origins.7258b33abc8e.webp","fq-pedestal":"assets/fq-pedestal.e5b1750dbe4e.webp","fq-pipeline":"assets/fq-pipeline.79ed257eca6e.webp","fq-platform":"assets/fq-platform.16ff6ae6c78a.webp","fq-record":"assets/fq-record.cf4d0b86a69d.webp","fq-sample":"assets/fq-sample.05a2daf12de8.webp","fq-samples":"assets/fq-samples.ef6707e17e28.webp","fq-sequence":"assets/fq-sequence.52d96afc878c.webp","fq-stage1":"assets/fq-stage1.a38667b5611c.webp","fq-stage2":"assets/fq-stage2.127c58250624.webp","fq-stage3":"assets/fq-stage3.8b5aa1ada389.webp","fq-stage4":"assets/fq-stage4.5dd363ddb212.webp","fq-themes":"assets/fq-themes.5d480e3ae03f.webp","fq-violet":"assets/fq-violet.0a9f55d9d37e.webp","fq-visitor":"assets/fq-visitor.8066d6e8813f.webp","grip":"assets/grip.8fa47f391506.webp","growth":"assets/growth.ebecc3de05bb.webp","legend":"assets/legend.768484c37408.webp","line1":"assets/line1.2722a4206187.webp","line2":"assets/line2.038bb4dd0f35.webp","line3":"assets/line3.00a60e5efd45.webp","line4":"assets/line4.ad83d7316b85.webp","line5":"assets/line5.45114a2930d7.webp","line6":"assets/line6.8c3c63fd8945.webp","living-bridge":"assets/living-bridge.8eb165cdd2fa.webp","matrix":"assets/matrix.6c05395ec29f.webp","pio-aim":"assets/pio-aim.afd3ce2f0ec1.webp","pio-aim-a":"assets/pio-aim-a.a57590478d08.webp","pio-aim-b":"assets/pio-aim-b.62db2402b9f4.webp","pio-angle":"assets/pio-angle.672ffa80daab.webp","pio-ar":"assets/pio-ar.e8576c67d3be.webp","pio-ar-a":"assets/pio-ar-a.077648595051.webp","pio-ar-b":"assets/pio-ar-b.bc4ef0ec9424.webp","pio-branch":"assets/pio-branch.51962f2ad671.webp","pio-bridge":"assets/pio-bridge.4ec4590af3ff.webp","pio-cad":"assets/pio-cad.3c70419525a9.webp","pio-channels":"assets/pio-channels.ebeef4bc348a.webp","pio-code":"assets/pio-code.f7c3d81ff528.webp","pio-curve1":"assets/pio-curve1.ed5d62add92f.webp","pio-curve2":"assets/pio-curve2.45ac7ef33d85.webp","pio-curve3":"assets/pio-curve3.0eebbed2211c.webp","pio-curve4":"assets/pio-curve4.ce3162eebcfb.webp","pio-distance":"assets/pio-distance.9e580a888a6a.webp","pio-early":"assets/pio-early.3b888fcf6c36.webp","pio-faces":"assets/pio-faces.6263881c4d69.webp","pio-family":"assets/pio-family.59ff7744e637.webp","pio-grip":"assets/pio-grip.3972ab49871c.webp","pio-grip-a":"assets/pio-grip-a.d1ebe6bd2569.webp","pio-grip-b":"assets/pio-grip-b.96da5c857e3c.webp","pio-joint":"assets/pio-joint.b5cb42c7c902.webp","pio-last":"assets/pio-last.b000e4f394a6.webp","pio-late":"assets/pio-late.039ad4f4167c.webp","pio-lux":"assets/pio-lux.1e289f52cd3c.webp","pio-maze":"assets/pio-maze.a6dde0a5bd1c.webp","pio-maze-a":"assets/pio-maze-a.ecd07b1752aa.webp","pio-maze-b":"assets/pio-maze-b.e2cc4b85c844.webp","pio-path":"assets/pio-path.99e4bbf96085.webp","pio-press":"assets/pio-press.ec38163b797f.webp","pio-printer":"assets/pio-printer.b419d2dd9d87.webp","pio-rabbit":"assets/pio-rabbit.5a784e26b598.webp","pio-rabbit-a":"assets/pio-rabbit-a.a85477065e97.webp","pio-rabbit-b":"assets/pio-rabbit-b.a1afb576a29d.webp","pio-reel":"assets/pio-reel.ede187fd7c7f.webp","pio-reel-a":"assets/pio-reel-a.a29c11a2cba6.webp","pio-reel-b":"assets/pio-reel-b.dbbb0e7e2227.webp","pio-roll":"assets/pio-roll.801d7cfa61a5.webp","pio-rotate":"assets/pio-rotate.d2274702bb7f.webp","pio-scanner":"assets/pio-scanner.f80ddcb943b8.webp","pio-slice":"assets/pio-slice.69496a787939.webp","pio-slide":"assets/pio-slide.77cf684cac56.webp","pio-slider":"assets/pio-slider.5b3750377ca7.webp","pio-still-branch":"assets/pio-still-branch.95537b185c18.webp","pio-still-cad":"assets/pio-still-cad.18ba9deda663.webp","pio-still-faces":"assets/pio-still-faces.7e36a57933f0.webp","pio-travel":"assets/pio-travel.4701b2fdb8dc.webp","pio-unit1":"assets/pio-unit1.c4876e17edc3.webp","pio-unit2":"assets/pio-unit2.57f417d14547.webp","pio-unit3":"assets/pio-unit3.e9670e640980.webp","pio-unit4":"assets/pio-unit4.9ceebb71aef5.webp","pio-vr":"assets/pio-vr.e874353bbd66.webp","pio-vr-a":"assets/pio-vr-a.9a22b994e199.webp","pio-vr-b":"assets/pio-vr-b.301493889edf.webp","pose1":"assets/pose1.9706a0022415.webp","pose2":"assets/pose2.017a9ce76d77.webp","pose3":"assets/pose3.2d10748c3a00.webp","pose4":"assets/pose4.51281dc87d4d.webp","pose5":"assets/pose5.183516044e23.webp","pull":"assets/pull.11e998920196.webp","robot-fixture":"assets/robot-fixture.cd89b5358e60.webp","root-study-1":"assets/root-study-1.bc307048eb24.webp","root-study-2":"assets/root-study-2.c65193334b5b.webp","root-study-3":"assets/root-study-3.18707ac07a3e.webp","root-study-4":"assets/root-study-4.a0b92d66d40b.webp","root-study-5":"assets/root-study-5.1b86270af560.webp","root-study-6":"assets/root-study-6.4673911bf872.webp","rotate":"assets/rotate.a671e7157b46.webp","scaffold-layers":"assets/scaffold-layers.b66d6885b179.webp","shoot-1":"assets/shoot-1.e16f091c5de8.webp","shoot-2":"assets/shoot-2.1b0e709418ca.webp","shoot-3":"assets/shoot-3.55cc41f79110.webp","shoot-4":"assets/shoot-4.c32f8f24c28d.webp","shoot-5":"assets/shoot-5.689b1b7f9420.webp","shoot-6":"assets/shoot-6.88e34f3c749a.webp","sketch":"assets/sketch.69f57755c40c.webp","spring1":"assets/spring1.4d676e995a23.webp","spring2":"assets/spring2.cd374e569117.webp","spring3":"assets/spring3.16423a5a450d.webp","state-a":"assets/state-a.ec173c88eaa8.webp","state-b":"assets/state-b.ee1883887bfe.webp","state-c":"assets/state-c.96a5bb27c48b.webp","steps":"assets/steps.e2caeab3fc32.webp","system":"assets/system.668726ed834e.webp","urban-trees":"assets/urban-trees.c6146910972d.webp","vine-sketches":"assets/vine-sketches.f6ad4ccd1688.webp","wire":"assets/wire.42ce26a39cbc.webp","wire-result-1":"assets/wire-result-1.043d0a897b19.webp","wire-result-2":"assets/wire-result-2.b6ab7fac2544.webp","wire-result-3":"assets/wire-result-3.d534ce692e3f.webp","wire-result-4":"assets/wire-result-4.49071bf8ff15.webp","wire-result-5":"assets/wire-result-5.a8a8215daf24.webp","01-installation":"assets/01-installation.ae6b068edf2d.mp4","06-recording-system":"assets/06-recording-system.db7a0b62ab90.mp4","07-rotating-platform":"assets/07-rotating-platform.822b198b8854.mp4","08-electrode-array":"assets/08-electrode-array.722698b1e553.mp4","09-gallery-visitor":"assets/09-gallery-visitor.2a7a52652b2a.mp4","10-signal-and-projection":"assets/10-signal-and-projection.16066b7fa57f.mp4","pio-film-aim":"assets/pio-film-aim.a4cfb6fdc0f5.mp4","pio-film-ar":"assets/pio-film-ar.e7e0c17a9d11.mp4","pio-film-branch":"assets/pio-film-branch.b9b411a6adb3.mp4","pio-film-cad":"assets/pio-film-cad.82608bdad880.mp4","pio-film-faces":"assets/pio-film-faces.25bc37b834f2.mp4","pio-film-maze":"assets/pio-film-maze.b6fc00132ef1.mp4","pio-film-press":"assets/pio-film-press.9bd0c7ff5a32.mp4","pio-film-print":"assets/pio-film-print.f3899b68c5d4.mp4","pio-film-rabbit":"assets/pio-film-rabbit.15496c601304.mp4","pio-film-reel":"assets/pio-film-reel.4f756c206ad9.mp4","pio-film-roll":"assets/pio-film-roll.0e39b6bddee5.mp4","pio-film-rotate":"assets/pio-film-rotate.4eb7ca3a8c04.mp4","pio-film-scan":"assets/pio-film-scan.c556b748736f.mp4","pio-film-slide":"assets/pio-film-slide.bab81408b4c4.mp4","pio-film-vr":"assets/pio-film-vr.28588e2cf859.mp4","film":"assets/reels/home-wide-08d3be71a9.mp4","ss-curl":"assets/ss-curl.webp","ss-sketch":"assets/ss-sketch.webp","ss-explore":"assets/ss-explore.webp","ss-study":"assets/ss-study.webp","ss-step1":"assets/ss-step1.webp","ss-step2":"assets/ss-step2.webp","ss-step3":"assets/ss-step3.webp","ss-step4":"assets/ss-step4.webp","ss-firm":"assets/ss-firm.webp","ss-rings":"assets/ss-rings.webp","ss-angles":"assets/ss-angles.webp","ss-profile0":"assets/ss-profile0.webp","ss-close0":"assets/ss-close0.webp","ss-split0":"assets/ss-split0.webp","ss-profile1":"assets/ss-profile1.webp","ss-close1":"assets/ss-close1.webp","ss-split1":"assets/ss-split1.webp","ss-profile2":"assets/ss-profile2.webp","ss-close2":"assets/ss-close2.webp","ss-split2":"assets/ss-split2.webp","ss-profile3":"assets/ss-profile3.webp","ss-close3":"assets/ss-close3.webp","ss-split3":"assets/ss-split3.webp","ss-profile4":"assets/ss-profile4.webp","ss-close4":"assets/ss-close4.webp","ss-split4":"assets/ss-split4.webp","ss-industry0":"assets/ss-industry0.webp","ss-print0":"assets/ss-print0.webp","ss-leaf0":"assets/ss-leaf0.webp","ss-industry1":"assets/ss-industry1.webp","ss-print1":"assets/ss-print1.webp","ss-leaf1":"assets/ss-leaf1.webp","ss-industry2":"assets/ss-industry2.webp","ss-print2":"assets/ss-print2.webp","ss-leaf2":"assets/ss-leaf2.webp","ss-industry3":"assets/ss-industry3.webp","ss-print3":"assets/ss-print3.webp","ss-leaf3":"assets/ss-leaf3.webp","ss-study0":"assets/ss-study0.webp","ss-study1":"assets/ss-study1.webp","ss-study2":"assets/ss-study2.webp","ss-study3":"assets/ss-study3.webp","ss-study4":"assets/ss-study4.webp","ss-study5":"assets/ss-study5.webp","ss-study6":"assets/ss-study6.webp","ss-study7":"assets/ss-study7.webp","ss-study8":"assets/ss-study8.webp","ss-study9":"assets/ss-study9.webp","ss-pair0":"assets/ss-pair0.webp","ss-pair1":"assets/ss-pair1.webp","ss-pair2":"assets/ss-pair2.webp","ss-pair3":"assets/ss-pair3.webp","ss-pair4":"assets/ss-pair4.webp","ss-pair5":"assets/ss-pair5.webp","ss-pair6":"assets/ss-pair6.webp","ss-pair7":"assets/ss-pair7.webp","ss-pair8":"assets/ss-pair8.webp","ss-pair9":"assets/ss-pair9.webp","ss-pair10":"assets/ss-pair10.webp","ss-pair11":"assets/ss-pair11.webp","ss-pair12":"assets/ss-pair12.webp","ss-pair13":"assets/ss-pair13.webp","ss-pair14":"assets/ss-pair14.webp","ss-pair15":"assets/ss-pair15.webp","ss-pair16":"assets/ss-pair16.webp","ss-pair17":"assets/ss-pair17.webp","filmHD":"assets/reels/home-hd-ccc118b5f7.mp4","filmPortrait":"assets/reels/home-tall-f5273de648.mp4","filmPoster":"assets/reels/first-wide.webp","filmPosterPortrait":"assets/reels/first-tall.webp","bio-mouse":"assets/bio-mouse.1910b9f0e308.webp","bio-state1":"assets/bio-state1.b05f9569f6e6.webp","bio-state2":"assets/bio-state2.7b13388d7d3a.webp","bio-state3":"assets/bio-state3.3d1858f6b10b.webp","bio-state4":"assets/bio-state4.b61ad87024e1.webp","bio-model1":"assets/bio-model1.12d6ea519985.webp","bio-model2":"assets/bio-model2.5a9efc96ae35.webp","bio-model3":"assets/bio-model3.7fa94dd7c0e9.webp","bio-model4":"assets/bio-model4.83ac2e8f0a07.webp","bio-symbols":"assets/bio-symbols.ac0196b3f1ad.webp","02-laboratory":"assets/films/stage-1.mp4","03-culture":"assets/films/stage-2.mp4","04-observation":"assets/films/stage-3.mp4","05-storage":"assets/films/stage-4.mp4"};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
$$('.choices button').forEach((button,i)=>{
  button.addEventListener('click',()=>{
    $$('.choices button').forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(i===j));
      $$('.responses figure')[j].hidden=i!==j;
    });
  });
});
$$('[data-photo]').forEach(img=>{if(img.closest('article')&&!img.closest('.ssLooks,.ssPlacement'))img.loading='lazy'; img.src=media[img.dataset.photo]});
const bendImages=$$('#bends img'),bendSwitch=$('#switchBends');
let animateBends=!reduce.matches;
function showBends(motion){
  animateBends=motion;
  bendSwitch.textContent=motion?'Show stills':'Play clips';
  for(const img of bendImages)img.src=media[motion?img.dataset.motion:img.dataset.photo];
}
// Keep the five clips together and defer decoding them until the section is in view.
if(animateBends&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    showBends(animateBends);
  });
  observer.observe($('#bends'));
}else showBends(animateBends);
bendSwitch.onclick=()=>showBends(!animateBends);
reduce.addEventListener('change',()=>{if(reduce.matches)showBends(false)});
$$('.responses figure img,.diagram img,.vineSketches img').forEach(img=>{
  const half=document.createElement('div');
  half.className=img.closest('.vineSketches')?'sketchRow':'half';
  img.replaceWith(half);
  half.append(img);
  const other=half.cloneNode(true);
  $('img',other).alt='Second half of the diagram';
  half.after(other);
});
const viewer=$('dialog'),zoom=$('.zoom'),large=$('.zoom img'),scaleButton=$('.scale');
const galleryTools=$('.galleryTools'),photoLabel=$('.photoLabel');
const detailPhotos=$$('.gallery img');
let galleryPhotos=detailPhotos,galleryIndex=-1;
function enlarge(img){
  const after=img.closest('#after-gpt');
  large.style.filter=img.closest('#earlier') ? getComputedStyle(img).filter : '';
  const gestures=img.hasAttribute('data-loop') && img.closest('.agActions');
  viewer.classList.toggle('agViewer',Boolean(after));
  const bending=img.hasAttribute('data-motion');
  const study=img.closest('.reelTrack');
  const micro=img.closest('.fqMicroGrid');
  const optiLens=img.closest('#optilens');
  viewer.classList.toggle('inMicrographs',Boolean(micro));
  galleryPhotos=optiLens?$$('img',optiLens):gestures?$$('img[data-loop]',gestures):micro?$$('img',micro):study?$$('img',study):bending?bendImages:detailPhotos;
  galleryIndex=galleryPhotos.indexOf(img);
  galleryTools.hidden=galleryIndex<0;
  viewer.classList.toggle('inGallery',galleryIndex>=0);
  viewer.classList.toggle('inBends',bending);
  if(galleryIndex>=0){
    photoLabel.textContent=optiLens?(['Overview','Meal planning','Travel planning'][galleryIndex]||img.alt):gestures?$('figcaption',img.parentElement).textContent:micro?img.dataset.note:study?img.alt:bending?'Shape '+(galleryIndex+1):$('span',img.parentElement).textContent;
    viewer.setAttribute('aria-label',(optiLens?'OptiLens, ':gestures?'Action library, ':micro?'Microscopy, ':study?study.closest('.bioReel').getAttribute('aria-label')+', ':bending?'Wire bending, shape ':'Growprint gallery, ')+(galleryIndex+1)+' of '+galleryPhotos.length);
  }else{
    viewer.setAttribute('aria-label','Image viewer');
  }
  const bioPhoto=img.dataset.photo || '';
  const limit=/^bio-(surface|pore|icon|bond|journey|state|wheel)/.test(bioPhoto)
    ? Math.min(480,Math.max(240,img.naturalWidth))+'px' : '100%';
  large.style.setProperty('--previewLimit',limit);
  large.src=img.dataset.still ? (reduce.matches ? img.dataset.still : img.dataset.loop) : (img.dataset.fullView || (img.srcset && img.currentSrc) || img.src);
  large.alt=img.alt;
  scaleButton.textContent='Zoom in';
  zoom.classList.remove('big');
  large.style.setProperty('--size',img.dataset.fullView ? '4800px' : Math.min(2400,Math.max(820,img.naturalWidth||Number(img.getAttribute('width'))||0))+'px');
  if(!viewer.open)viewer.showModal();
  zoom.scrollTo(0,0);
}
$$('article img').forEach(img=>{
  if(img.closest('.screenFilm,.fqFrames,.fqPatterns,.ssCardGrid,.ssAngles,.ssPlacement,.agStrip'))return;
  if(img.matches('.fqMatrix>img[hidden]')){
    $('.fqMatrix button').onclick=()=>enlarge(img);
    return;
  }
  if(img.closest('.gallery,.library')){
    img.parentElement.addEventListener('click',()=>enlarge(img));
    return;
  }
  img.setAttribute('role','button');
  img.setAttribute('aria-haspopup','dialog');
  img.tabIndex=0;
  img.onclick=()=>enlarge(img);
  img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge(img)}};
});
function stepPhoto(delta){
  if(!viewer.open||galleryIndex<0)return;
  const index=(galleryIndex+delta+galleryPhotos.length)%galleryPhotos.length;
  enlarge(galleryPhotos[index]);
}
$('.previousPhoto').onclick=()=>stepPhoto(-1);
$('.nextPhoto').onclick=()=>stepPhoto(1);
viewer.addEventListener('keydown',e=>{
  if(galleryIndex<0||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    stepPhoto(e.key==='ArrowLeft'?-1:1);
  }
});
let swipe=null;
zoom.addEventListener('touchstart',e=>{
  swipe=galleryIndex>=0&&!zoom.classList.contains('big')&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
zoom.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
  swipe=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){
    if(e.cancelable)e.preventDefault();
    stepPhoto(dx<0?1:-1);
  }
},{passive:false});
zoom.addEventListener('touchcancel',()=>{swipe=null});
$('.close').onclick=()=>viewer.close();
function scaleImage(x,y){
  const big=zoom.classList.toggle('big');
  scaleButton.textContent=big?'Fit to screen':'Zoom in';
  if(big)zoom.scrollTo(large.clientWidth*x-zoom.clientWidth/2,large.clientHeight*y-zoom.clientHeight/2);
  else zoom.scrollTo(0,0);
}
large.onclick=e=>scaleImage(e.offsetX/large.clientWidth,e.offsetY/large.clientHeight);
scaleButton.onclick=()=>scaleImage(.5,.5);
viewer.onclick=e=>{if(e.target===viewer||e.target===zoom)viewer.close()};
const titles=new Map(Object.entries({home:'Portfolio',works:'Work',archive:'Archive',growprint:'Growprint: From Seed to Table',epriderra:'Epriderra','after-gpt':'After GPT: Giving AI My Body',frequencies:'Unassimilated Frequencies II',printio:'PrintIO','shrink-shoes':'Shrink Shoes',earlier:'Natural Language Processing','earlier-text':'Natural Language Processing',about:'About',publications:'Publications and links'}));
for(const article of $$('.paperProject')){
  titles.set(article.id,$('h1',article).textContent);
  titles.set('paper-'+article.id,'Archive');
}
// The four front sections share a scroll position. Projects retain their original URLs.
const front=$('#front'), film=$('#film'), filmStill=$('#filmStill'), toggleFilm=$('#toggleFilm');
const sections=$$('#front > section'), routes=$$('main > article'), navigation=$$('#mast nav a');
const filmNames=$$('.filmName'), work=$('#works'), markers=$$('.specimen'), plates=$$('.plate');
const workTitle=$('.workTitle'), closePlate=$('.dismissPlate'), touchOpen=$('.touchOpen');
let playing=!reduce.matches, fallback=false, stillTimer, shot=-1, heroVisible=false;
let selection=null, currentPage='', movingTo='', settleTimer, framePending=false;
film.muted=true;

// The landscape and portrait edits have matching project cuts, measured at 30 fps.
const uprightReel=matchMedia('(max-aspect-ratio: 4/5)');
const reelCuts=[0,171,291,405,522,624,750,849].map(frame=>frame/30);
let reelSource='',resumeAt=0;
const failedReels=new Set();
function chooseReel(){
  const pixels=Math.max(innerWidth,innerHeight*16/9)*(window.devicePixelRatio||1);
  const saveData=navigator.connection?.saveData||matchMedia('(prefers-reduced-data: reduce)').matches;
  const candidates=uprightReel.matches?[media.filmPortrait,media.filmHD]:
    pixels>1920&&!saveData?[media.film,media.filmHD]:[media.filmHD,media.film];
  return candidates.find(src=>!failedReels.has(src));
}
function coverFrame(){
  return uprightReel.matches?media.filmPosterPortrait:media.filmPoster;
}
function sceneAt(n){
  if(n===shot)return;
  shot=n;
  film.parentElement.dataset.shot=n;
  filmNames.forEach((name,i)=>{name.hidden=i!==n});
  if(fallback)filmStill.src=n===0?coverFrame():plates[n].dataset.full;
}
function playReel(){
  clearTimeout(stillTimer);
  const play=playing&&heroVisible&&!document.hidden;
  toggleFilm.classList.toggle('stopped',!playing);
  toggleFilm.setAttribute('aria-label',playing?'Pause reel':'Play reel');
  if(heroVisible&&film.getAttribute('poster')!==coverFrame())film.poster=coverFrame();
  if(!play){film.pause();return}
  if(!fallback){
    const src=chooseReel();
    if(!src){
      fallback=true;
      film.hidden=true;
      filmStill.hidden=false;
      filmStill.src=shot===0?coverFrame():plates[shot].dataset.full;
    }else if(reelSource!==src){
      resumeAt=film.currentTime||0;
      reelSource=src;
      loadSource(film,src,()=>{if(playing&&heroVisible&&!document.hidden)playReel()});
      return;
    }
  }
  if(fallback){
    stillTimer=setTimeout(()=>{sceneAt((shot+1)%filmNames.length);playReel()},(reelCuts[shot+1]-reelCuts[shot])*1000);
    return;
  }
  if(!film.getAttribute('src'))return;
  film.play().catch(err=>{
    if(err.name==='NotAllowedError'&&heroVisible){playing=false;playReel()}
  });
}
film.addEventListener('loadedmetadata',()=>{
  if(resumeAt>0&&resumeAt<film.duration)film.currentTime=resumeAt;
  resumeAt=0;
});
function syncReel(t){
  if(fallback||film.seeking)return;
  film.classList.toggle('armLayout',t>=2.7&&t<reelCuts[1]);
  sceneAt(filmNames.reduce((i,_,j)=>t+0.0001>=reelCuts[j]?j:i,0));
}
// Read the clock of the playing video without requesting decoded frames.
let reelFrame;
function followReel(){
  syncReel(film.currentTime);
  if(!film.paused&&!film.ended)reelFrame=requestAnimationFrame(followReel);
}
film.addEventListener('playing',()=>{
  cancelAnimationFrame(reelFrame);
  followReel();
});
film.addEventListener('pause',()=>cancelAnimationFrame(reelFrame));
film.addEventListener('seeked',()=>syncReel(film.currentTime));
film.addEventListener('error',()=>{
  if(reelSource)failedReels.add(reelSource);
  playReel();
});
uprightReel.addEventListener('change',playReel);
sceneAt(0);
toggleFilm.onclick=()=>{playing=!playing;playReel()};
document.addEventListener('visibilitychange',playReel);
reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;playReel()}updatePage()});

// Decode the final image before changing the map. No thumbnail is ever scaled up.
function warmPlate(img){
  if(img.hasAttribute('src'))return;
  if(img.dataset.key==='printio'&&innerWidth*devicePixelRatio>1535)img.dataset.full=media['pio-family'];
  img.src=img.dataset.full;
  img.decode?.().catch(()=>{});
}
// The small points show only their names and do not start a full-screen preview.
let activePoint=null;
function clearPoint(){
  activePoint?.classList.remove('revealed','tapped');
  activePoint=null;
}
function revealPoint(point,tap=false){
  if(activePoint!==point)clearPoint();
  activePoint=point;
  point.classList.add('revealed');
  point.classList.toggle('tapped',tap);
}
for(const point of $$('.mapPoint',work)){
  let touch=false;
  point.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse')revealPoint(point);
  });
  point.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'&&activePoint===point)clearPoint();
  });
  point.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
  point.addEventListener('click',e=>{
    if(touch&&e.detail&&!point.classList.contains('tapped')){
      e.preventDefault();
      revealPoint(point,true);
    }
    touch=false;
  });
  point.addEventListener('blur',()=>{if(activePoint===point)clearPoint()});
}
document.addEventListener('pointerdown',e=>{
  if(activePoint&&!activePoint.contains(e.target))clearPoint();
});
function restoreMap(){
  clearPoint();
  if(!selection)return;
  selection.classList.remove('chosen');
  plates[selection.dataset.number].classList.remove('shown');
  selection=null;
  work.classList.remove('previewing');
  closePlate.hidden=touchOpen.hidden=true;
}
function showPlate(marker,touch=false){
  if(selection===marker||front.hidden)return;
  restoreMap();
  selection=marker;
  const n=marker.dataset.number;
  const image=plates[n];
  image.fetchPriority='high';
  warmPlate(image);
  const reveal=()=>{
    if(selection!==marker||front.hidden||!image.naturalWidth)return;
    workTitle.replaceChildren($('svg',filmNames[n]).cloneNode(true));
    image.classList.add('shown');
    marker.classList.add('chosen');
    work.classList.add('previewing');
    if(touch){
      closePlate.hidden=touchOpen.hidden=false;
      touchOpen.href=marker.hash;
      touchOpen.setAttribute('aria-label','View '+marker.getAttribute('aria-label'));
    }
  };
  if(image.decode)image.decode().then(reveal).catch(()=>{if(image.complete)reveal()});
  else if(image.complete)reveal();
  else image.addEventListener('load',reveal,{once:true});
}
markers.forEach(marker=>{
  const ink=$('img',marker);
  if(ink)ink.style.filter='url("#paperToInk")';
  let touch=false;
  marker.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&!movingTo&&currentPage==='works'&&!settleTimer)showPlate(marker);
  });
  // Pointer movement avoids opening a project under a stationary cursor during a scroll.
  marker.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!movingTo&&currentPage==='works')showPlate(marker);
  });
  marker.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'&&selection===marker)restoreMap();
  });
  marker.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
  marker.addEventListener('focus',()=>{
    if(marker.matches(':focus-visible')&&!touch)showPlate(marker);
  });
  marker.addEventListener('blur',()=>{if(selection===marker&&touchOpen.hidden)restoreMap()});
  marker.addEventListener('click',e=>{
    if(touch&&e.detail&&selection!==marker){
      e.preventDefault();
      showPlate(marker,true);
    }
    touch=false;
  });
});
work.addEventListener('click',e=>{if(!e.target.closest('a'))restoreMap()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')restoreMap()});
window.addEventListener('blur',restoreMap);

function highlight(id){
  if(currentPage===id)return;
  currentPage=id;
  const nav=front.hidden?'works':id;
  navigation.forEach(a=>{
    if(a.hash==='#'+nav)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.title=titles.get(id)+' | Kaige Yang';
  document.dispatchEvent(new CustomEvent('portfolio-view',{detail:id}));
}
function syncAddress(){
  settleTimer=0;
  movingTo='';
  if(front.hidden||!currentPage||(!location.hash&&currentPage==='home'))return;
  if(location.hash!=='#'+currentPage){
    try{history.replaceState(null,'','#'+currentPage)}catch{}
  }
}
function updatePage(){
  framePending=false;
  if(front.hidden)return;
  const r=work.getBoundingClientRect(), h=innerHeight;
  const next=sections.filter(s=>s.getBoundingClientRect().top<=.42*h).pop()||sections[0];
  if(next.id!=='works')restoreMap();
  highlight(next.id);
  const visible=r.top>0;
  if(visible!==heroVisible){
    heroVisible=visible;
    playReel();
  }
  if(r.top<h*1.45&&r.bottom>0)plates.forEach(warmPlate);
  const reveal=reduce.matches?1:Math.min(1,Math.max(0,(1-r.top/h-.08)/.82));
  work.style.setProperty('--reveal',reveal.toFixed(3));
}
function scrollChanged(){
  if(front.hidden)return;
  if(!framePending){framePending=true;requestAnimationFrame(updatePage)}
  clearTimeout(settleTimer);
  settleTimer=setTimeout(syncAddress,180);
}
function visit(id,smooth=false){
  const showManuscript=id==='earlier-text';
  if(showManuscript)id='earlier';
  const paper=id==='publications'?$('.paper[data-project="frequencies"]'):
    id.startsWith('paper-')?document.getElementById(id):null;
  if(paper){id='archive';paper.open=true}
  clearTimeout(settleTimer);
  settleTimer=0;
  movingTo='';
  const target=document.getElementById(id);
  const project=routes.includes(target);
  const animate=smooth&&!front.hidden&&!project&&!reduce.matches;
  restoreMap();
  $$('dialog[open]').forEach(x=>x.close());
  document.body.classList.toggle('inProject',project);
  front.hidden=project;
  routes.forEach(a=>a.hidden=a!==target);
  if(currentPage)(project?$('main'):paper?$('summary',paper):target).focus({preventScroll:true});
  if(project){
    heroVisible=false;
    playReel();
    highlight(id);
    if(showManuscript)$('#earlier .overview').scrollIntoView();
    else window.scrollTo(0,0);
    return;
  }
  const y=(paper||target).getBoundingClientRect().top+window.scrollY-(paper?$('#mast').offsetHeight+24:0);
  if(animate&&Math.abs(y-scrollY)>1){
    movingTo=id;
    window.scrollTo({top:y,behavior:'smooth'});
    scrollChanged();
  }else{
    window.scrollTo(0,Math.ceil(y));
    updatePage();
  }
}
function readRoute(){
  const id=location.hash.slice(1);
  const target=document.getElementById(id);
  const chapter=target?.closest('article.project');
  if(chapter && target!==chapter && ['ag-study','ss-show','fq-visuals','fq-interviews','fq-response','frequencies-film','printio-film','ag-moments'].includes(id)){
    visit(chapter.id);
    target.scrollIntoView({block:'start'});
    return;
  }
  visit(id==='work'?'works':titles.has(id)?id:'home');
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.altKey||e.shiftKey||e.ctrlKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(!a)return;
  const id=a.hash.slice(1);
  if(!titles.has(id))return;
  e.preventDefault();
  if(location.hash!=='#'+id){
    try{history.pushState(null,'','#'+id)}
    catch{location.hash=id;return}
  }
  visit(id,true);
});
window.addEventListener('hashchange',readRoute);
window.addEventListener('scroll',scrollChanged,{passive:true});
window.addEventListener('resize',scrollChanged);

// Epriderra study controls
{
  const sequence=$('.bioSequence');
  if('IntersectionObserver' in window){
    sequence.classList.add('waiting');
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting && entry.intersectionRatio>=.12){
          entry.target.classList.add('played');
          reveal.unobserve(entry.target);
        }
      }
    },{threshold:.12,rootMargin:'0px 0px -32px 0px'});
    [...sequence.children,$('.angleStrip')].forEach(row=>reveal.observe(row));
  }
  const ring=$('.designRing');
  function syncRing(){
    ring.disabled=reduce.matches;
    ring.title=reduce.matches?'Design priorities':ring.classList.contains('paused')?'Resume rotation':'Pause rotation';
    ring.setAttribute('aria-label',ring.title);
  }
  ring.onclick=()=>{ring.classList.toggle('paused');syncRing()};
  reduce.addEventListener('change',syncRing);
  syncRing();

}
for(const reel of $$('.bioReel')){
  const track=$('.reelTrack',reel),count=track.children.length;
  const [prev,next]=$$('.reelStage button',reel);
  const indicator=$('output',reel),note=$('.reelNote span',reel),strip=$('.reelThumbs',reel);
  const photos=$$('img',track);
  const motion=()=>reduce.matches?'instant':'smooth';
  const current=()=>Math.max(0,Math.min(count-1,Math.round(track.scrollLeft/(track.clientWidth||1))));
  function go(index){
    track.scrollTo({left:((index+count)%count)*track.clientWidth,behavior:motion()});
  }
  const thumbs=photos.map((photo,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label','Show '+(i+1)+' of '+count+'. '+photo.alt);
    const mini=new Image();
    mini.loading='lazy';
    mini.src=photo.dataset.thumb||photo.src;
    mini.alt='';
    button.append(mini);
    button.onclick=()=>go(i);
    strip.append(button);
    return button;
  });
  let selected=-1;
  function syncStudy(){
    const i=current();
    if(i===selected)return;
    selected=i;
    photos.forEach((photo,j)=>{
      photo.tabIndex=j===i?0:-1;
      thumbs[j].setAttribute('aria-current',String(j===i));
    });
    note.textContent=photos[i].alt;
    indicator.textContent=[i+1,count].map(n=>String(n).padStart(2,'0')).join(' / ');
    const left=thumbs[i].getBoundingClientRect().left-strip.getBoundingClientRect().left;
    if(left<0||left+thumbs[i].offsetWidth>strip.clientWidth){
      strip.scrollTo({left:strip.scrollLeft+left+(thumbs[i].offsetWidth-strip.clientWidth)/2,behavior:motion()});
    }
  }
  prev.onclick=()=>go(current()-1);
  next.onclick=()=>go(current()+1);
  reel.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    const delta=event.key==='ArrowLeft'?-1:1;
    if(strip.contains(event.target))thumbs[(current()+delta+count)%count].focus({preventScroll:true});
    if(track.contains(event.target))(delta<0?prev:next).focus({preventScroll:true});
    go(current()+delta);
  });
  track.addEventListener('scroll',syncStudy,{passive:true});
  syncStudy();
}


// Project IV · A one-time reveal, with the full drawings always available.
{
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.classList.add('fqPlay');
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px -5% 0px',threshold:0});
    $$('#frequencies .fqProcess,#frequencies .fqSteps').forEach(node=>observer.observe(node));
  }
}

// Interactive study of the three source structures. Recorded frames stay independent.
{
  const mixer=$('.fqMixer');
  const canvas=$('canvas',mixer);
  const buttons=$$('.fqPatterns button',mixer);
  const images=buttons.map(b=>$('img',b));
  const sliders=$$('input',mixer);
  const values=$$('output',mixer);
  const reset=$('.fqReset',mixer);
  const w=canvas.width,h=canvas.height;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  let chosen=0,sourceIndex=-1,source,output,flow,queued=false,unreadable=false;

  // Keep the edges fixed while displacing the fine lines in the interior.
  function makeField(width,height){
    const shifts=new Float32Array(width*height*2);
    let i=0;
    for(let y=0;y<height;y++){
      const v=y/(height-1);
      for(let x=0;x<width;x++){
        const u=x/(width-1);
        const envelope=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
        shifts[i++]=envelope*(20*Math.sin(17*v+5*u)+8*Math.cos(32*u-19*v)+4*Math.sin(49*v));
        shifts[i++]=envelope*(14*Math.cos(21*u-4*v)+6*Math.sin(28*v+17*u)+3*Math.cos(48*u));
      }
    }
    return shifts;
  }
  function distort(data,result,width,height,shifts,amount){
    for(let y=0,i=0;y<height;y++){
      for(let x=0;x<width;x++,i++){
        const sx=Math.max(0,Math.min(width-1,x+shifts[2*i]*amount));
        const sy=Math.max(0,Math.min(height-1,y+shifts[2*i+1]*amount));
        const x0=sx|0,y0=sy|0,a=sx-x0,b=sy-y0;
        const tl=4*(y0*width+x0),tr=tl+(x0<width-1?4:0);
        const next=y0<height-1?width*4:0;
        for(let c=0;c<3;c++){
          const top=data[tl+c]*(1-a)+data[tr+c]*a;
          const bottom=data[tl+next+c]*(1-a)+data[tr+next+c]*a;
          result[4*i+c]=top*(1-b)+bottom*b;
        }
        result[4*i+3]=255;
      }
    }
  }
  function draw(){
    queued=false;
    const image=images[chosen];
    if(!image.complete||!image.naturalWidth)return;
    const [brightness,saturation,distortion]=sliders.map(s=>Number(s.value));
    canvas.style.filter='brightness('+(1+(brightness-.6)*1.4)+') saturate('+(1+(saturation-.6)*2.3)+')';
    if(!context){
      canvas.style.setProperty('--still','url("'+image.src+'")');
      return;
    }
    if(sourceIndex!==chosen){
      context.drawImage(image,0,0,w,h);
      sourceIndex=chosen;
      if(!unreadable){
        try{source=context.getImageData(0,0,w,h)}
        catch(error){unreadable=true}
      }
    }
    const amount=(distortion-.2)/.8;
    if(unreadable){
      // Browsers that restrict pixel reads can still draw the original image in strips.
      for(let y=0;y<h;y++){
        const shift=amount*14*Math.sin(y/16)*Math.sin(Math.PI*y/h);
        const margin=Math.abs(shift);
        context.drawImage(image,(margin+shift)*image.naturalWidth/w,y*image.naturalHeight/h,
          (w-2*margin)*image.naturalWidth/w,image.naturalHeight/h,0,y,w,1);
      }
    }else if(amount===0)context.putImageData(source,0,0);
    else{
      flow??=makeField(w,h);
      output??=context.createImageData(w,h);
      distort(source.data,output.data,w,h,flow,amount);
      context.putImageData(output,0,0);
    }
  }
  function update(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
    sliders.forEach((s,i)=>{
      const value=Number(s.value);
      values[i].textContent=value.toFixed(2);
      s.style.setProperty('--amount',((value-.2)/.8*100)+'%');
    });
    canvas.setAttribute('aria-label','Structure '+(chosen+1)+'. Brightness '+values[0].textContent+
      ', saturation '+values[1].textContent+', distortion '+values[2].textContent+'.');
    canvas.style.setProperty('--still','url("'+images[chosen].src+'")');
    if(!queued){queued=true;requestAnimationFrame(draw)}
  }
  buttons.forEach((button,i)=>{
    images[i].addEventListener('load',()=>{if(chosen===i)update()});
    button.onclick=()=>{chosen=i;update()};
    button.onkeydown=event=>{
      if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;
      event.preventDefault();
      chosen=(i+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
      buttons[chosen].focus({preventScroll:true});
      update();
    };
  });
  sliders.forEach(s=>s.addEventListener('input',update));
  reset.onclick=()=>{chosen=0;sliders.forEach(s=>s.value=s.defaultValue);update()};
  update();
}

// Silent demonstration clips follow the viewport.
// Smaller studies only move when selected. Original photographs stay available.
{
  const project=$('#frequencies'),printio=$('#printio'),screen=$('.fqCinema');
  const film=$('video',screen),title=$('#fqCinemaTitle',screen);
  const photoButton=$('.fqStill',screen),close=$('.fqExit',screen);
  const lab=$('#labStudy');
  let labVisible=false,labPaused=false,labManual=false;
  const labAvailable=()=>labVisible&&!document.hidden&&!project.hidden&&!screen.open&&!viewer.open;
  function syncLab(){
    if(!labAvailable()||labPaused||(!labManual&&reduce.matches)){lab.pause();return}
    lab.muted=true;
    lab.play().catch(()=>{});
  }
  lab.addEventListener('pause',()=>{if(labAvailable()&&lab.paused&&!lab.ended&&!reduce.matches)labPaused=true});
  lab.addEventListener('play',()=>{labPaused=false;if(reduce.matches)labManual=true});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      labVisible=entries[0].isIntersecting&&entries[0].intersectionRatio>.08;
      syncLab();
    },{threshold:[0,.09]}).observe(lab);
  }else labVisible=true;
  const nodes=$$('.fqClip');
  const items=nodes.map(box=>({
    box, owner:box.closest('article'), image:$('img',box), video:$('video',box), control:$('.fqPlayClip',box),
    automatic:box.dataset.play==='auto', visible:false, over:false, mode:'default', active:false,
    source:media[box.dataset.clip], title:box.dataset.title, failed:false, ticket:0
  }));
  const available=x=>!document.hidden&&!x.owner.hidden&&!screen.open&&!viewer.open;
  function label(x,playing){
    x.box.classList.toggle('isRunning',playing);
    const text=(playing?'Pause ':'Play ')+x.title;
    x.control.setAttribute('aria-label',text);
    x.control.title=text;
  }
  function stop(x,restore){
    x.ticket++;
    x.active=false;
    if(!x.video.paused)x.video.pause();
    if(restore)x.box.classList.remove('hasFilm');
    label(x,false);
  }
  // Hand off playback only to a visible stage. Pause the sequence when the viewer pauses it.
  const stages=items.filter(x=>x.box.closest('.fqSteps'));
  const onscreen=x=>x.visible&&!x.failed;
  let stage=null,stagesPaused=false;
  function playStage(x,manual=false){
    if(stage!==x&&stage){
      stop(stage,true);
      stage.mode='default';
      if(stage.video.readyState)stage.video.currentTime=0;
    }
    stage=x;
    if(!stage)return;
    stage.mode=manual?'manual':'default';
    if(stage.video.ended)stage.video.currentTime=0;
    synchronize(stage);
  }
  function chooseStage(){
    if(!stage||!onscreen(stage))playStage(stages.find(onscreen)||null);
  }
  function nextStage(x,visibleOnly){
    for(let d=1;d<=stages.length;d++){
      const candidate=stages[(stages.indexOf(x)+d)%stages.length];
      if(visibleOnly?onscreen(candidate):!candidate.failed)return candidate;
    }
    return null;
  }
  for(const x of stages){
    x.video.loop=false;
    x.video.addEventListener('ended',()=>{
      if(stage!==x||stagesPaused)return;
      const manual=x.mode==='manual';
      stop(x,true);
      playStage(nextStage(x,true),manual);
    });
  }
  function synchronize(x){
    if(stages.includes(x)&&(stage!==x||stagesPaused)){stop(x,stage!==x);return}
    const automatic=x.automatic||x.over;
    const requested=x.mode==='manual'||(x.mode==='default'&&automatic&&!reduce.matches);
    if(!requested||!available(x)||!x.visible||x.failed){
      stop(x,x.failed||(!x.automatic&&x.mode==='default')||(!x.visible&&x.mode!=='paused'));
      return;
    }
    if(x.active)return;
    x.active=true;
    const ticket=++x.ticket;
    const v=x.video;
    if(!v.hasAttribute('src'))v.src=x.source;
    v.muted=true;
    v.play().catch(()=>{
      if(ticket!==x.ticket)return;
      x.mode='paused';
      stop(x,true);
    });
  }
  function refresh(){chooseStage();items.forEach(synchronize);syncLab()}
  let opened=null;
  function openFilm(x){
    if(x.failed){if(x.image)enlarge(x.image);return}
    opened=x;
    title.textContent=x.title;
    photoButton.hidden=!x.image;
    film.setAttribute('aria-label',x.title);

    const isStage=stages.includes(x);
    film.loop=!x.feature&&!isStage;
    film.onended=isStage?()=>{
      const next=nextStage(x,false);
      if(next&&screen.open)openFilm(next);
    }:null;
    film.muted=!x.feature;
    const time=x.video && x.box.classList.contains('hasFilm')?x.video.currentTime:0;
    film.onloadedmetadata=()=>{if(time>0&&time<film.duration)film.currentTime=time};
    if(!screen.open)screen.showModal();
    refresh();
    loadSource(film,x.source,()=>film.play().catch(()=>{}),title);
  }
// A film is requested only when its poster is activated.
  for(const button of $$('.screenFilm, #after-gpt [data-ag-film]')){
    button.addEventListener('click',()=>{
      openFilm({owner:button.closest('article'), source:button.dataset.film || button.dataset.agFilm,
        title:button.dataset.title, feature:button.hasAttribute('data-film'),
        image:button.dataset.film ? null : button.closest('figure')?.querySelector('img')});
    });
  }
  close.onclick=()=>screen.close();
  screen.onclick=e=>{if(e.target===screen)screen.close()};
  photoButton.onclick=()=>{
    const image=opened?.image;
    if(!image)return;
    screen.close();
    enlarge(image);
  };
  screen.addEventListener('close',()=>{
    if(screen.open)return;
    film.pause();
    film.onended=null;
    film.onloadedmetadata=null;
    releaseSource(film);
    film.removeAttribute('src');
    film.load();
    opened=null;
    refresh();
  });
  viewer.addEventListener('close',refresh);
  const dialogChanges=new MutationObserver(refresh);
  dialogChanges.observe(viewer,{attributes:true,attributeFilter:['open']});
  const routeChanges=new MutationObserver(()=>{
    if(screen.open&&opened?.owner.hidden)screen.close();
    for(const x of items){
      if(x.owner.hidden){
        x.over=false;
        x.visible=false;
        if(x.mode==='manual'&&!x.automatic)x.mode='default';
      }else if(!observer)x.visible=true;
    }
    refresh();
  });
  for(const owner of [project,printio,$('#after-gpt'),$('#epriderra')])routeChanges.observe(owner,{attributes:true,attributeFilter:['hidden']});
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const x=items.find(o=>o.box===entry.target);
      x.visible=entry.isIntersecting&&entry.intersectionRatio>.07;
      if(!x.visible)x.over=false;
      if(stages.includes(x)){
        if(x.visible&&!x.video.hasAttribute('src')){
          x.video.preload='auto';
          x.video.src=x.source;
        }
      }else synchronize(x);
    });
    chooseStage();
    if(stage)synchronize(stage);
  },{threshold:[0,.08,.25]}):null;
  for(const x of items){
    const {box,image,control,video}=x;
    control.hidden=false;
    video.muted=true;
    label(x,false);
    image.setAttribute('aria-label','Watch '+x.title+' in a larger player');
    image.onclick=()=>openFilm(x);
    image.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();openFilm(x)}
    };
    const playing=()=>{
      if(!x.active||!available(x)||!x.visible){video.pause();return}
      box.classList.add('hasFilm');
      label(x,true);
    };
    video.addEventListener('playing',playing);
    video.addEventListener('pause',()=>{
      if(!video.paused)return;
      x.active=false;
      label(x,false);
    });
    video.addEventListener('error',()=>{
      x.failed=true;stop(x,true);
      if(stages.includes(x))chooseStage();
      box.classList.add('noFilm');
      control.hidden=true;
      image.setAttribute('aria-label','Enlarge '+image.alt);
    });
    box.addEventListener('pointerenter',e=>{
      if(x.automatic||e.pointerType!=='mouse'||reduce.matches||x.mode!=='default')return;
      x.over=true;
      x.visible=true;
      synchronize(x);
    });
    box.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='mouse')return;
      x.over=false;
      if(!x.automatic&&x.mode==='default')synchronize(x);
    });
    control.onclick=()=>{
      const wasPlaying=x.active;
      if(stages.includes(x)){
        stagesPaused=wasPlaying;
        x.visible=true;
        if(stagesPaused)stop(x,false);
        else playStage(x,true);
        return;
      }
      x.mode=wasPlaying?'paused':'manual';
      x.visible=true;
      if(!wasPlaying){
        for(const other of items){
          if(other!==x&&!other.automatic&&other.mode==='manual'){
            other.mode='default';other.over=false;synchronize(other);
          }
        }
      }
      synchronize(x);
    };
    if(observer)observer.observe(box);
    else x.visible=true;
  }
  for(const study of $$('.fqPlayStudy,.pioWatch')){
    study.hidden=false;
    study.onclick=()=>openFilm({owner:study.closest('article'),title:study.dataset.title,source:media[study.dataset.clip]});
  }
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',()=>{
    items.forEach(x=>{x.over=false;if(reduce.matches&&x.mode==='manual')x.mode='paused'});
    refresh();
  });
  refresh();
}

// Project IV · Nine recorded projection intervals
{
  const panel=$('.fqTimeline');
  const frames=$('.fqFrames',panel);
  const sheet=$('img',frames);
  const display=$('.fqFrame',panel);
  const descriptions=[
    'Fine turquoise lines gather around the illuminated dome.',
    'Deep blue spreads across both sides of the projection.',
    'Pink clusters appear to the right of the dome.',
    'The field darkens, leaving scattered points of light.',
    'Orange and violet threads overlap above the dome.',
    'A streak of pink sweeps across the upper left.',
    'Small blue points fill the space behind the platform.',
    'Broad blue curves replace the finer speckles.',
    'Violet and pink branches stretch across the right side.'
  ];
  const stamp=i=>String(Math.floor(i/6)).padStart(2,'0')+':'+String((i%6)*10).padStart(2,'0');
  const interval=i=>stamp(i)+' – '+stamp(i+1);
  // The contact sheet is only used by the nine thumbnail buttons.
  frames.style.setProperty('--frames','url("'+sheet.src+'")');
  const paint=(el,i)=>{
    const starts=[10,336,657,981,1305,1629,1953,2277,2601];
    el.style.setProperty('--x',((starts[i]+1.5)/(2914-301.5)*100)+'%');
  };
  const options=descriptions.map((desc,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label',interval(i)+'. '+desc);
    paint(b,i);
    b.onclick=()=>select(i);
    frames.append(b);
    return b;
  });
  let index=0;
  function select(i){
    index=(i+options.length)%options.length;
    options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
    panel.style.setProperty('--step',index);
    $('output',panel).textContent=interval(index);
    $('.fqDescription',panel).textContent=descriptions[index];
    display.alt=descriptions[index];
    display.src='assets/plates/projection-'+(index+1)+'.webp';
    $('.frameIndex',panel).textContent='Projection 0'+(index+1)+' / 09';
  }
  const [previous,following]=$$('.fqButtons button',panel);
  previous.onclick=()=>select(index-1);
  following.onclick=()=>select(index+1);
  panel.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(index+(e.key==='ArrowRight'?1:-1));
    if(frames.contains(e.target))options[index].focus({preventScroll:true});
  });
  select(0);
}

// PrintIO · Two independent marker tracks.
{
  const project=$('#printio');
  const tracks=$$('.pioTrack',project);
  const blocks=$$('.pioBlock',project);
  function draw(){
    tracks.forEach((track,i)=>{
      const slider=$('input',track);
      const position=Number(slider.value);
      const bits='0'.repeat(position)+'1'+'0'.repeat(6-position);
      $('output',track).textContent=bits;
      slider.setAttribute('aria-valuetext','Position '+(position+1)+' of 7');
      blocks[i].setAttribute('x',String(20+20*position));
    });
  }
  tracks.forEach(track=>$('input',track).addEventListener('input',draw));
  $('.pioReset',project).addEventListener('click',()=>{
    tracks.forEach(track=>{
      const input=$('input',track);
      input.value=input.defaultValue;
    });
    draw();
  });
  draw();
}

readRoute();

// VI · Shrink Shoes
{
const PI=Math.PI, tau=2*PI, {cos,sin,sqrt,abs,max,min,pow,exp}=Math;
const cap=(x,l=0,h=1)=>max(l,min(h,x)), mix=(a,b,t)=>a+(b-a)*t, bell=x=>exp(-x*x);
const plus=(a,b,t=1)=>a.map((v,i)=>v+t*b[i]), sub=(a,b)=>plus(a,b,-1),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 unit=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
function mesh(points,tri,mat,layer=0){
 let p=new Float32Array(points),f=new Uint32Array(tri),n=new Float32Array(p.length);
 for(let i=0;i<f.length;i+=3){
  let a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ey=p[c+1]-p[a+1],ez=p[c+2]-p[a+2];
  let x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex;
  for(let j=i;j<i+3;j++){let k=f[j]*3;n[k]+=x;n[k+1]+=y;n[k+2]+=z}
 }
 for(let i=0;i<p.length;i+=3){
  let s=1/(sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1);
  n[i]*=s;n[i+1]*=s;n[i+2]*=s;
 }
 return {p,n,f,mat,layer,q:new Float32Array(p.length/3*4)};
}
function maker(){
 const parts=[];
 function grid(nx,ny,fn,mat,layer,wrap=false,omit=null){
  const p=[],f=[],r=ny+(wrap?0:1);
  for(let i=0;i<=nx;i++)for(let j=0;j<r;j++){
   p.push(...fn(i/nx,j/ny));
   if(i<nx&&j<ny&&!(omit&&omit((i+.5)/nx,(j+.5)/ny))){
    const a=i*r+j,b=i*r+(j+1)%r;
    f.push(a,a+r,b,b,a+r,b+r);
   }
  }
  parts.push(mesh(p,f,mat,layer));
 }
 function pipe(fn,radius,mat=2,layer=2,nx=48,ny=8,flat=1){
  let d,e,dir,pt,r;
  grid(nx,ny,(u,v)=>{
   if(!v){
    pt=fn(u);dir=unit(sub(fn(min(1,u+.0005)),fn(max(0,u-.0005))));
    if(!d)d=abs(dir[2])>.9?[0,1,0]:[0,0,1];
    e=unit(cross(dir,d)); d=unit(cross(e,dir));
    r=typeof radius==='function'?radius(u):radius;
   }
   return plus(plus(pt,d,r*cos(tau*v)*flat),e,r*sin(tau*v));
  },mat,layer,true);
 }
 return {grid,pipe,parts};
}
// A small orthographic triangle renderer, including a depth buffer, interpolated
// highlights, soft contact shading and a fine screen for the open mesh.
function painter(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 let image,depth,kind,w,h;
 const mats=[
  [20,54,90,31,17], [23,42,11,7,8], [26,63,149,42,22],
  [30,55,30,9,20], [30,65,31,18,12], [7,13,4,4,5], [22,46,92,35,30],
  [102,72,48,16,34], [8,32,66,20,17]
 ];
 return function draw(parts,state,W,H,fast=false){
  if(!W||!H)return;
  if(W!==w||H!==h){
   canvas.width=w=W;canvas.height=h=H;image=ctx.createImageData(w,h);
   depth=new Float32Array(w*h);kind=new Uint8Array(w*h);
  }
  const {yaw,pitch,zoom=1,split=0,sample=false}=state,sa=sin(yaw),ca=cos(yaw),sb=sin(pitch),cb=cos(pitch);
  let x0=1e4,x1=-1e4,y0=1e4,y1=-1e4;
  for(const {p,n,layer,mat,q} of parts){
   const lift=split*(layer===0?-61:layer===1?14:85);
   const [ambient,albedo,spec,edge,gloss]=mats[mat];
   for(let j=0,i=0;j<p.length;j+=3,i+=4){
    const x=ca*p[j]-sa*p[j+1],z=p[j+2]+lift,y=sa*p[j]+ca*p[j+1],py=-cb*z-sb*y;
    q[i]=x;q[i+1]=py;q[i+2]=sb*z-cb*y;
    x0=min(x0,x);x1=max(x1,x);y0=min(y0,py);y1=max(y1,py);
    const by=n[j]*sa+n[j+1]*ca,nz=sb*n[j+2]-cb*by,s=nz<0?-1:1;
    const nx=s*(ca*n[j]-sa*n[j+1]),ny=s*(cb*n[j+2]+sb*by),az=abs(nz);
    const l=max(0,-.42*nx+.72*ny+.54*az);
    const glint=max(0,-.28*nx+.55*ny+.786*az);
    const side=max(0,.78*nx+.45*ny+.43*az);
    const ao=sample?1:layer===0?(.85+.15*cap(z/25+split*3)):(.6+.4*cap((z-22)/28+split*2));
    q[i+3]=(ambient+albedo*l+spec*(pow(glint,gloss)+.77*pow(side,gloss))+edge*(1-az)**3)*ao;
   }
  }
  const scale=sample?min(w*.83/max(145,x1-x0),h*.84/max(145,y1-y0))*zoom:min(w*.87/286,h*.85/max(146,y1-y0))*zoom;
  const cx=w*.5-(x0+x1)*scale/2,cy=h*(sample?.5:.483)-(y0+y1)*scale/2;
  depth.fill(-1e5);
  const pixels=image.data;
  pixels.fill(0);
  for(const {q,mat,f} of parts){
   for(let j=0;j<q.length;j+=4){q[j]=cx+q[j]*scale;q[j+1]=cy+q[j+1]*scale}
   for(let i=0;i<f.length;i+=3){
    let a=f[i]*4,b=f[i+1]*4,c=f[i+2]*4;
    const x=q[a],y=q[a+1],xB=q[b],xC=q[c],yB=q[b+1],yC=q[c+1];
    const left=max(Math.ceil(min(x,xB,xC)),0),right=min(w-1,Math.floor(max(x,xB,xC)));
    if(right<left)continue;
    const top=max(Math.ceil(min(y,yB,yC)),0),bottom=min(h-1,Math.floor(max(y,yB,yC)));
    if(bottom<top)continue;
    const ux=xB-x,uy=yB-y,vx=xC-x,vy=yC-y,area=ux*vy-vx*uy;
    if(abs(area)<.001)continue;
    const ix=vy/area,iy=-vx/area,jx=-uy/area,jy=ux/area;
    const z=q[a+2],uZ=q[b+2]-z,vZ=q[c+2]-z,col=q[a+3],uc=q[b+3]-col,vc=q[c+3]-col;
    for(let row=top;row<=bottom;row++){
     let u=ix*(left-x)+iy*(row-y),v=jx*(left-x)+jy*(row-y),off=row*w+left;
     for(let k=left;k<=right;k++,off++,u+=ix,v+=jx){
      if(u<-.00002||v<-.00002||u+v>1.00002)continue;
      const zz=z+uZ*u+vZ*v;
      if(zz<=depth[off])continue;
      if(mat===3&&((k+row)%5<3&&(w+k-row+10000)%5<3))continue;
      depth[off]=zz;kind[off]=mat;
      pixels[off*4]=col+uc*u+vc*v;
     }
    }
   }
  }
  // Small depth discontinuities darken recessed surfaces in the full-quality pass.
  const dist=max(2,Math.round(3*scale)),offsets=[-dist*w,dist*w,dist,-dist,-2*dist*w+dist,-dist*w-dist*2,dist*w+dist*2,2*dist*w-dist];
  for(let n=0;n<depth.length;n++){
   const z=depth[n];if(z< -1e4)continue;
   const m=kind[n],i=n*4;
   let shade=pixels[i],oc=0;
   if(!fast){
    for(let j=0;j<8;j++){
     let diff=depth[n+offsets[j]]-z;
     if(diff>2.3&&diff<52)oc+=min(1,(diff-2.3)*.2)*(1-diff/55);
    }
    shade*=max(.45,1-.071*oc);
    if(m===1||m===7||m===3){
     const grain=((Math.imul(n^n>>>13,1597334677)>>>24)/255-.5);
     shade+=grain*(m===1?12:17);
    }
   }
   pixels[i]=shade*.94;pixels[i+1]=shade*.974+1;pixels[i+2]=shade+min(6,shade*.13);pixels[i+3]=255;
  }
  ctx.clearRect(0,0,w,h);ctx.putImageData(image,0,0);
  if(!sample&&abs(pitch)<1.35&&zoom<1.5){
   ctx.save();ctx.globalCompositeOperation='destination-over';
   ctx.translate(w*.5,(h*.483+(y1-y0)*scale*.5));
   ctx.scale(scale*(x1-x0)*.59,scale*(8+14*abs(sa)+9*abs(sb)));
   const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
   shadow.addColorStop(0,'rgba(11,14,25,.21)');shadow.addColorStop(.5,'rgba(29,31,41,.10)');shadow.addColorStop(1,'rgba(40,41,49,0)');
   ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
 };
}

// A developable surface with a bend axis set by the print direction.
// Curvature is illustrative. The selectable photos are the actual tests.
function specimen({angle,count,gauge,stretch,release}){
 const {grid,pipe,parts}=maker(),r=angle*PI/180,c=cos(r),s=sin(r);
 const A=96,B=36,L=A*c+B*s;
 const bend=.055*((stretch-1)/stretch)*pow(10/count,.43)*pow(2/gauge,.63);
 const k=(release/100)*bend/pow(1+pow(bend*L/2.93,4),.25);
 function mat(x,y,h=0){
  const q=x*c+y*s,ax=-x*s+y*c,theta=q*k;
  const f=k<1e-6?q:sin(theta)/k;
  const z=k<1e-6?0:(1-cos(theta))/k;
  return [(f-h*sin(theta))*c-ax*s,(f-h*sin(theta))*s+ax*c,z+h*cos(theta)];
 }
 // Clip each rib to the edge of the flat swatch, then project it onto the sheet.
 const lines=[];
 for(let i=0;i<count;i++){
  const q=(2*(i+.52)/(count+.04)-1)*L;
  const low=max(s<1e-6?-1e4:(q*c-A)/s,c<1e-6?-1e4:(-B-q*s)/c);
  const high=min(s<1e-6?1e4:(q*c+A)/s,c<1e-6?1e4:(B-q*s)/c);
  const u1=q*c-low*s,v1=q*s+low*c,u2=q*c-high*s,v2=q*s+high*c;
  lines.push([u1,v1,u2,v2]);
  pipe(u=>mat(mix(u1,u2,u),mix(v1,v2,u),gauge*.40),gauge*.52+.38,8,0,5,8);
 }
 grid(64,24,(u,v)=>mat(2*A*u-A,2*B*v-B),7,0);
 for(let j=-1;j<=1;j+=2){
  pipe(u=>mat(2*A*u-A,j*B),1.1,8,0,67,7);
  pipe(u=>mat(j*A,2*B*u-B),1.1,8,0,25,7);
 }
 for(let i=1;i<24;i++)pipe(u=>mat(2*A*u-A,B*(i/12-1),.18),.19,1,0,43,4);
 for(let i=1;i<64;i++)pipe(u=>mat(A*(i/32-1),2*B*u-B,.18),.19,1,0,16,4);
 return {parts,lines};
}

const root=$('#shrink-shoes'),one=s=>$(s,root),all=s=>$$(s,root);
const pressed=(buttons,i)=>buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
function track(input){
 input.style.setProperty('--pc',(100*(+input.value-input.min)/(input.max-input.min))+'%');
}
function viewer3d(canvas,initial){
 const paint=painter(canvas),state={...initial};
 const points=new Map();
 let parts=[],queued=0,settle=0,quick=false;
 function render(){
  queued=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!parts.length||!w||!h||root.hidden||document.hidden)return;
  const best=min(2.65,max(1.85,window.devicePixelRatio||1),2140/w);
  const ratio=quick?min(1.45,790/w):best;
  paint(parts,state,Math.round(w*ratio),Math.round(h*ratio),quick);
 }
 function update(moving=false){
  quick=moving;clearTimeout(settle);
  if(moving)settle=setTimeout(()=>update(),120);
  if(!queued)queued=requestAnimationFrame(render);
 }
 function zoomBy(factor){state.zoom=cap(state.zoom*factor,.65,2.1);update(true)}
 function reset(){
  Object.assign(state,initial);
  update();
 }
 function rotate(dx,dy){
  state.yaw+=dx;state.pitch=cap(state.pitch+dy,-PI/2,PI/2);
  update(true);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  points.set(e.pointerId,[e.clientX,e.clientY]);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  const [x,y]=points.get(e.pointerId);
  if(points.size===1){
   const k=5/max(310,canvas.clientWidth);
   rotate((e.clientX-x)*k,(e.clientY-y)*k);
  }else if(points.size===2){
   const [x2,y2]=[...points.entries()].find(([id])=>id!==e.pointerId)[1];
   zoomBy(Math.hypot(e.clientX-x2,e.clientY-y2)/max(1,Math.hypot(x-x2,y-y2)));
  }
  points.set(e.pointerId,[e.clientX,e.clientY]);
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
  if(points.delete(e.pointerId)&&!points.size)update();
 });
 canvas.addEventListener('dblclick',reset);
 canvas.addEventListener('keydown',e=>{
  const action={ArrowLeft:()=>rotate(-.16,0),ArrowRight:()=>rotate(.16,0),ArrowUp:()=>rotate(0,.14),ArrowDown:()=>rotate(0,-.14),Home:reset,'+':()=>zoomBy(1.2),'=':()=>zoomBy(1.2),'-':()=>zoomBy(1/1.2)}[e.key];
  if(!action||e.metaKey||e.ctrlKey||e.altKey)return;
  e.preventDefault();action();
 });
 const resize=new ResizeObserver(()=>update());resize.observe(canvas);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 return {canvas,state,reset,update,zoomBy,show(arr,moving=false){parts=arr;update(moving)}};
}
const strip=viewer3d(one('.ssTrialView canvas'),{yaw:.41,pitch:.59,sample:true,zoom:1});
const inputs=all('.ssRange input'),angleBtns=all('.ssAngleSet button'),replay=one('.ssReplay'),releaseInput=one('#ss-release');
let redraw=0,playingRelease=0,initLab=false;
function values(){
 const params={};
 for(const el of inputs){
  const value=params[el.dataset.key]=Number(el.value);
  track(el);
  const print=(el.dataset.key==='stretch'?value.toFixed(1):String(value))+el.dataset.suffix;
  $('output',el.parentElement).value=print;
  el.setAttribute('aria-valuetext',print);
 }
 pressed(angleBtns,6-params.angle/15);
 return params;
}
function compute(moving=false){
 redraw=0;
 if(root.hidden)return;
 const params=values(),data=specimen(params);
 const d=data.lines.map(([x,y,x2,y2])=>'M'+x+','+y+'L'+x2+','+y2).join(' ');
 const path=one('.ssFlat path');
 path.setAttribute('d',d);path.setAttribute('stroke-width',.65+params.gauge*.59);
 strip.show(data.parts,moving);initLab=true;
}
function schedule(){if(!redraw)redraw=requestAnimationFrame(()=>compute(true))}
function stop(){
 cancelAnimationFrame(playingRelease);playingRelease=0;
 replay.textContent=Number(releaseInput.value)>=100?'Replay release':'Release fabric';
}
function play(){
 if(playingRelease){stop();return}
 const first=+releaseInput.value>=100?0:+releaseInput.value;
 const start=performance.now();
 replay.textContent='Pause';
 function tick(time){
  const t=cap((time-start)/max(360,22*(100-first)));
  releaseInput.value=Math.round(first+(100-first)*t*t*(3-2*t));
  compute(t<1);
  if(t<1&&!root.hidden)playingRelease=requestAnimationFrame(tick);else stop();
 }
 playingRelease=requestAnimationFrame(tick);
}
replay.onclick=play;
inputs.forEach(el=>el.oninput=()=>{
 if(el===releaseInput)stop();
 schedule();
});
angleBtns.forEach((btn,i)=>{
 btn.onclick=()=>{one('#ss-angle').value=(6-i)*15;compute()};
});
one('.ssFull').onclick=()=>enlarge(one('.ssAngles img'));
one('.ssReset').onclick=()=>{
 inputs.forEach(el=>el.value=el.defaultValue);stop();strip.reset();compute();
};
const labObserver='IntersectionObserver' in window?new IntersectionObserver(items=>{
 for(const item of items){
  if(item.isIntersecting&&!initLab)compute();
  if(!item.isIntersecting&&playingRelease)stop();
 }
},{rootMargin:'250px'}):null;
labObserver?.observe(one('.ssLab'));

const filters=all('.ssCategory'),cards=all('.ssCardGrid [data-index]'),dialog=$('.ssGallery');
const compareWith=$('.ssSelect',dialog);
const [pinned,activeFigure]=$$('figure',dialog),pin=$('.ssPin',dialog),bar=$('.ssGalleryBar',dialog),counter=$('span',bar);
let selected=0,locked=-1;
function group(i){return Math.floor(i/3)}
function setFigure(figure,i){
 const card=cards[i],title=filters[group(i)].textContent+' · '+$('span',card).lastChild.textContent;
 const photo=$('img',figure),heading=document.createElement('strong');
 photo.src=$('img',card).src;
 photo.alt=title+', formed sample above the print pattern.';
 heading.textContent=String(i+1).padStart(2,'0')+'   '+title;
 $('figcaption',figure).replaceChildren(heading,document.createTextNode(card.dataset.note));
}
function syncSamples(){
 setFigure(activeFigure,selected);
 pinned.hidden=locked<0;
 compareWith.hidden=locked<0;
 if(locked>=0){
  $$('option',compareWith).forEach((o,i)=>o.disabled=i===locked);
  compareWith.value=String(selected);
 }
 if(locked>=0)setFigure(pinned,locked);
 pin.textContent=locked>=0?'End comparison':'Compare';
 pin.setAttribute('aria-pressed',String(locked>=0));
 counter.textContent=locked>=0?'No. '+(locked+1)+'  /  No. '+(selected+1):(selected+1)+' of 18';
}
function step(dir){
 do{selected=(selected+dir+18)%18}while(selected===locked);
 syncSamples();
}
compareWith.onchange=()=>{selected=Number(compareWith.value);syncSamples()};
pin.onclick=()=>{
 if(locked<0){locked=selected;step(1)}
 else{selected=locked;locked=-1;syncSamples()}
};
$('.ssClose',dialog).onclick=()=>dialog.close();
$$('button',bar).forEach((btn,i)=>btn.onclick=()=>step(i?1:-1));
dialog.addEventListener('keydown',e=>{
 if(e.target===compareWith)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
});
let finger;
dialog.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
dialog.addEventListener('touchend',e=>{
 if(!finger)return;
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
 if(abs(dx)>max(40,abs(dy)*1.55))step(dx<0?1:-1);
 finger=null;
},{passive:true});
function visibility(){
 if(root.hidden){if(dialog.open)dialog.close();stop();return}
 if(!labObserver&&!initLab)compute();
}
new MutationObserver(visibility).observe(root,{attributes:true,attributeFilter:['hidden']});
// Locations refer to the side photograph of the Alcyon upper.
// Percentages refer to the full side view of the shoe.
const placementData=[
 ['Toe box','The pointed pocket cups the toes. Its central vein holds the mesh away from the foot.',21,45],
 ['Toe sidewall','The ribs pull one side of the fabric inward to wrap the outer edge of the forefoot.',23,59],
 ['Toe cap','The fan closes at the tip of the shoe and opens toward the ball of the foot.',14,51],
 ['Instep','The wave lifts over the top of the foot and rolls down toward the sole.',48,31],
 ['Vamp','The nested curves form a raised panel across the forefoot and follow the rise of the instep.',34,44],
 ['Instep panel','The V-shaped ridges taper toward the toes and widen where the foot rises.',42,37],
 ['Midfoot wrap','The narrow center sits over the arch. The two loops wrap toward opposite sides of the foot.',53,53],
 ['Cross strap','The crossed bands run diagonally from the sole across the instep, holding a twist between the ends.',49,44],
 ['Twisted strap','The tabs turn in opposite directions so the strip can follow the curve over the instep.',56,39],
 ['Heel counter','The short ribs bend around the back of the heel. The gaps between them stay open.',83,46],
 ['Heel cup','The curved spine cups the heel as the ribs gather on the inside of the bend.',80,55],
 ['Side support','The spine follows the edge of the sole and the ribs spread upward along the side of the heel.',73,52],
 ['One-piece upper','The central ribs bridge the instep while the frame lifts around both sides of the foot.',51,42],
 ['Wraparound upper','The paired wings rise from the forefoot to form the two sides of a single upper.',40,53],
 ['Upper and collar','The folded rings form a continuous surface from the side of the foot to the opening at the ankle.',66,34],
 ['Forefoot mesh','The triangles leave small pockets of loose mesh where the forefoot flexes.',31,52],
 ['Collar texture','The gathered edge follows the opening of the shoe, adding a soft ripple around the ankle.',63,25],
 ['Open side panel','A diagonal lattice covers the side of the foot while leaving the mesh open between lines.',60,47]
];
const shoePoint=one('.shoePoint'),stage=one('.ssPlacement');
let placed=-1;
function place(i){
 if(i===placed)return;
 placed=i;
 pressed(cards,i);pressed(filters,group(i));
 const [part,reason,x,y]=placementData[i],name=$('span',cards[i]).lastChild.textContent;
 shoePoint.style.left=x+'%';
 shoePoint.style.top=y+'%';
 one('.ssShoe').setAttribute('aria-label',name+' on the '+part.toLowerCase()+' of a shoe');
 one('.ssSelected').textContent=String(i+1).padStart(2,'0')+'  '+name;
 one('.ssExplanation h3').textContent=part;
 one('.ssExplanation p').textContent=reason;
}
function tryOn(i){
 place(i);
 const rect=stage.getBoundingClientRect();
 if(rect.top< -2||rect.bottom>innerHeight)stage.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'});
}
cards.forEach((btn,i)=>btn.onclick=()=>tryOn(i));
filters.forEach((btn,i)=>btn.onclick=()=>tryOn(3*i));
one('.ssInspect').onclick=()=>{
 selected=placed;locked=-1;syncSamples();dialog.showModal();
 $('.ssGalleryBody',dialog).scrollTop=0;
};
dialog.addEventListener('close',()=>place(locked>=0?locked:selected));
place(0);
const modes=all('.ssSwitch button'),matches=one('.ssApplications');
modes.forEach((button,i)=>button.onclick=()=>{
 pressed(modes,i);
 matches.dataset.mode=i;
 all('.ssDual img').forEach((img,n)=>{
  const hide=i===0?n%2===1:i===2?n%2===0:false;
  img.tabIndex=hide?-1:0;img.setAttribute('aria-hidden',String(hide));
 });
});
all('[data-jump]').forEach(b=>b.onclick=()=>{
 const to=one('#'+b.dataset.jump);
 to.focus({preventScroll:true});
 if(b.dataset.jump==='ss-top')window.scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});
 else window.scrollTo({top:to.getBoundingClientRect().top+window.scrollY-$('#mast').offsetHeight-26,behavior:reduce.matches?'auto':'smooth'});
});
const looks=all('.ssLook'),rack=one('.ssLooks'),names=all('.ssLookNav button');
names.forEach((btn,i)=>btn.onclick=()=>{
 pressed(names,i);
 rack.scrollTo({left:looks[i].offsetLeft-looks[0].offsetLeft,behavior:reduce.matches?'auto':'smooth'});
});
function showLooks(){
 const left=rack.getBoundingClientRect().left;
 names.forEach((b,i)=>{
  const rect=looks[i].getBoundingClientRect();
  b.setAttribute('aria-pressed',String(rect.left>left-2&&rect.right<left+rack.clientWidth+2));
 });
}
rack.addEventListener('scroll',showLooks,{passive:true});
new ResizeObserver(showLooks).observe(rack);

values();visibility();
}
