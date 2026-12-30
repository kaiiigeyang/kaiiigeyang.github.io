'use strict';
(()=>{
 if(location.hostname!=='www.kaigeyang.com')return;
 const tag='G-7TZKZGY22G',key='ky-analytics',box=document.querySelector('#analytics-choice');
 const settings=document.querySelector('#analytics-settings');
 let choice,active=false,current='',timer,last='';
 try{choice=localStorage.getItem(key)}catch{}
 function track(){window.dataLayer.push(arguments)}
 function start(){
  if(active)return;
  active=true;
  window.dataLayer=window.dataLayer||[];
  track('js',new Date());
  track('config',tag,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+tag;
  document.head.append(script);
  view(current);
 }
 function view(id){
  current=id;
  clearTimeout(timer);
  if(!active||!id||last===id)return;
  timer=setTimeout(()=>{
   last=id;
   const project=document.getElementById(id)?.matches('article.project');
   track('event',project?'project_view':'section_view',{content_id:id,content_name:document.title.split(' | ')[0],page_location:location.origin+'/#'+id});
  },450);
 }
 document.addEventListener('portfolio-view',e=>view(e.detail));
 document.querySelector('.cvDownload').addEventListener('click',()=>{
  if(active)track('event','cv_download',{file_name:'Kaige-Yang-CV.pdf'});
 });
 settings.onclick=()=>{box.hidden=false;box.querySelector('button').focus()};
 box.querySelectorAll('button').forEach(button=>button.onclick=()=>{
  choice=button.value;
  try{localStorage.setItem(key,choice)}catch{}
  box.hidden=true;
  if(choice==='yes')start();
  else if(active){
   active=false;clearTimeout(timer);window['ga-disable-'+tag]=true;
   for(const item of document.cookie.split(';')){
    const name=item.split('=')[0].trim();
    if(/^_ga($|_)/.test(name))document.cookie=name+'=; Max-Age=0; Path=/; Domain=kaigeyang.com';
   }
   location.reload();
  }
 });
 if(choice==='yes')start();
 else if(choice!=='no'&&!navigator.globalPrivacyControl)box.hidden=false;
})();
