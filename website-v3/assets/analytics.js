(function(){
'use strict';
const script=document.currentScript,page=script.dataset.page||'home',lang=['en','es','ru'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
const pages=['home','first-step','charter','academy','adventures','destinations','ownership','ownership/flags','refit','support','tools','tools/checklists','market-insights','second-shore','about','partners'];
const texts={
en:{title:'Optional website analytics',text:'Help us improve Adventure Horizons by allowing optional analytics. PostHog receives a random browser identifier, page and action types, and a traffic-source category. No form contents, contact details or session recordings are sent.',yes:'Allow analytics',no:'No thanks',settings:'Analytics settings',allowed:'Analytics allowed',denied:'Analytics off',pending:'Not selected',note:'You can change your choice at any time. All tools and pages work without analytics.'},
es:{title:'Analítica web opcional',text:'Ayúdanos a mejorar Adventure Horizons con analítica opcional. PostHog recibe un identificador aleatorio del navegador, tipos de páginas y acciones y una categoría de origen del tráfico. No se envían formularios, datos de contacto ni grabaciones de sesiones.',yes:'Permitir analítica',no:'No, gracias',settings:'Preferencias de analítica',allowed:'Analítica permitida',denied:'Analítica desactivada',pending:'Sin seleccionar',note:'Puedes cambiar tu elección en cualquier momento. Todas las herramientas y páginas funcionan sin analítica.'},
ru:{title:'Аналитика сайта — по вашему выбору',text:'Помогите улучшить Adventure Horizons. При разрешении PostHog получает случайный идентификатор браузера, типы посещённых страниц и действий, категорию источника перехода. Содержимое форм, контактные данные и записи сессий не передаются.',yes:'Разрешить аналитику',no:'Не разрешать',settings:'Настройки аналитики',allowed:'Аналитика разрешена',denied:'Аналитика выключена',pending:'Выбор не сделан',note:'Выбор можно изменить в любое время. Все страницы и инструменты работают без аналитики.'}
},t=texts[lang],prefKey='ah.analytics.preference.v1',sourceKey='ah.analytics.source.v1',testKey='ah.analytics.test.v1';
let preference=null,initialised=false,viewSent=false,source='direct';
try{const p=localStorage.getItem(prefKey);if(['allow','deny'].includes(p))preference=p}catch(e){}
const cfg=window.AH_ANALYTICS_CONFIG,eligible=!!(cfg?.projectToken&&cfg?.apiHost&&cfg.allowedHosts?.includes(location.hostname));
const events=new Set(['$pageview','$pageleave','section_opened','charter_search_prepared','enquiry_prepared','tool_export_requested','media_opened','first_step_completed']);
const groups=new Set(['direct','youtube','google','bing','chatgpt','social','referral','internal']);
const tools=new Set(['charter_checklist','purchase_checklist','professional_checklist','professional_checklist_print','flag_matrix','flag_research','market_matrix','marina_matrix','refit_quote_matrix','digital_passport','seamanship','trip_plan','route_gpx','enquiry_brief']);
const media=new Set(['G5tzl2R0vaQ','g90x6JSdTfs','75HIEEKUUjA','owDL9aVh5xI','NcLtSxQmaGg','_AH__cApfvs','ScWeLQVo2BE','Xy66E6nj_s8','article-01-charter-reality.html','article-02-decision-point.html','yacht-review-1.html','yacht-review-2.html','yacht-review-3.html','yacht-review-4.html','yacht-review-5.html','yacht-comparison-1.html','yacht-comparison-2.html','channel']);
const services=new Set(['charter','academy','adventures','ownership','refit','support','general']);
let test=new URLSearchParams(location.search).get('ah_test')==='1',openedFromSettings=false;
function sourceGroup(){
 if(window.ahReferral?.get())return 'referral';
 let campaign=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase();
 if(['youtube','youtu.be','youtube.com'].includes(campaign))return 'youtube';
 if(['google','google.com','bing','bing.com','chatgpt','chatgpt.com'].includes(campaign))return campaign.split('.')[0];
 if(['instagram','facebook','linkedin','tiktok','social'].includes(campaign))return 'social';
 try{const u=new URL(document.referrer),h=u.hostname.toLowerCase();if(u.origin===location.origin)return 'internal';if(h==='youtu.be'||h==='youtube.com'||h.endsWith('.youtube.com'))return 'youtube';if(h==='google.com'||h.endsWith('.google.com'))return 'google';if(h==='bing.com'||h.endsWith('.bing.com'))return 'bing';if(h==='chatgpt.com')return 'chatgpt';if(['instagram.com','facebook.com','linkedin.com','tiktok.com'].some(x=>h===x||h.endsWith('.'+x)))return 'social';return 'referral'}catch(e){return 'direct'}
}
function readSource(){let g=sourceGroup();try{const prior=sessionStorage.getItem(sourceKey);if(g==='internal'&&groups.has(prior))g=prior;sessionStorage.setItem(sourceKey,g)}catch(e){}return g}
function eventProps(name,p={}){
 const safe={page_id:pages.includes(page)?page:'home',language:lang,source_group:source,preview:true,test_visit:test};
 if(name==='section_opened'&&pages.includes(p.section_id))safe.section_id=p.section_id;
 if(name==='enquiry_prepared'&&services.has(p.service))safe.service=p.service;if(name==='enquiry_prepared'&&p.service==='charter')safe.referral_present=!!window.ahReferral?.get();
 if(name==='tool_export_requested'&&tools.has(p.tool_id)){safe.tool_id=p.tool_id;if(['csv','xlsx','json','txt','print','gpx'].includes(p.format))safe.format=p.format}
 if(name==='media_opened'&&media.has(p.publication_id))safe.publication_id=p.publication_id;
 if(name==='media_opened'&&['video','article','channel'].includes(p.format))safe.format=p.format;
 return safe
}
function sanitize(event){
 if(preference!=='allow'||!event||!events.has(event.event))return null;
 const p=event.properties||{},safe=eventProps(event.event,p);
 // Retain only SDK-generated identifier and duration fields needed for anonymous session statistics.
 for(const k of ['distinct_id','$device_id','$session_id','$window_id','$pageview_id','$lib','$lib_version','$insert_id'])if(typeof p[k]==='string'&&/^[a-zA-Z0-9._-]{1,160}$/.test(p[k]))safe[k]=p[k];
 for(const k of ['$prev_pageview_duration','$pageview_duration','$time'])if(typeof p[k]==='number'&&Number.isFinite(p[k])&&p[k]>=0)safe[k]=p[k];
 if(p.token===cfg.projectToken)safe.token=p.token;
 safe.$process_person_profile=false;
 safe.$current_url=location.origin+location.pathname;
 safe.$pathname=location.pathname;
 safe.$host=location.host;
 safe.$title=document.title;
 const r={youtube:'https://www.youtube.com/',google:'https://www.google.com/',bing:'https://www.bing.com/',chatgpt:'https://chatgpt.com/'};
 if(r[source]){safe.$referrer=r[source];safe.$referring_domain=new URL(r[source]).hostname}
 else if(source==='direct'){safe.$referrer='$direct';safe.$referring_domain='$direct'}
 if(source==='youtube')safe.utm_source='youtube';
 if(source==='chatgpt')safe.utm_source='chatgpt';
 if(['Mobile','Desktop','Tablet'].includes(p.$device_type))safe.$device_type=p.$device_type;
 const out={...event,properties:safe};delete out.$set;delete out.$set_once;return out
}
function track(name,p={}){if(!eligible||preference!=='allow'||!initialised||!events.has(name))return;try{window.posthog.capture(name,eventProps(name,p))}catch(e){}}
window.ahAnalytics={track};
function init(){
 if(!eligible||preference!=='allow')return;
 source=readSource();try{if(test)sessionStorage.setItem(testKey,'1');else test=sessionStorage.getItem(testKey)==='1'}catch(e){}
 if(initialised){try{window.posthog.opt_in_capturing()}catch(e){}}
 else{
  // Official PostHog HTML SDK bootstrap. Executed only after user permission.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  try{window.posthog.init(cfg.projectToken,{api_host:cfg.apiHost,defaults:'2026-08-30',capture_pageview:false,capture_pageleave:true,autocapture:false,person_profiles:'never',persistence:'localStorage',cross_subdomain_cookie:false,disable_session_recording:true,disable_surveys:true,disable_conversations:true,disable_web_experiments:true,disable_external_dependency_loading:true,advanced_disable_flags:true,disable_capture_url_hashes:true,disable_scroll_properties:true,disableDeviceModel:true,capture_heatmaps:false,capture_exceptions:false,capture_performance:{web_vitals:false},rageclick:false,request_batching:false,before_send:sanitize});initialised=true;window.posthog.opt_in_capturing()}catch(e){return}
 }
 if(!viewSent){viewSent=true;track('$pageview')}
}
function change(p){
 preference=p;try{localStorage.setItem(prefKey,p)}catch(e){}
 if(p==='allow')init();
 else{viewSent=false;try{sessionStorage.removeItem(sourceKey);sessionStorage.removeItem(testKey)}catch(e){}if(initialised){try{window.posthog.opt_out_capturing({clear_persistence:true})}catch(e){}}}
 panel.hidden=true;renderState();if(openedFromSettings)settings.focus({preventScroll:true});openedFromSettings=false
}
const footer=document.querySelector('.ah-sitemap-inner')||document.querySelector('footer')||document.body;
const settings=document.createElement('button');settings.type='button';settings.className='ah-analytics-settings';settings.textContent=t.settings;settings.setAttribute('aria-controls','ah-analytics-panel');
const state=document.createElement('span');state.className='ah-analytics-state';const holder=document.createElement('div');holder.className='ah-analytics-controls';holder.append(settings,state);footer.append(holder);
const panel=document.createElement('section');panel.id='ah-analytics-panel';panel.className='ah-analytics-panel';panel.setAttribute('aria-labelledby','ah-analytics-title');panel.hidden=preference!==null;
const copy=document.createElement('div'),heading=document.createElement('h2'),description=document.createElement('p'),note=document.createElement('p');heading.id='ah-analytics-title';heading.textContent=t.title;description.textContent=t.text;note.textContent=t.note;note.className='ah-analytics-note';copy.append(heading,description,note);
const actions=document.createElement('div');actions.className='ah-analytics-actions';for(const [v,label] of [['deny',t.no],['allow',t.yes]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.className='ah-analytics-choice';b.dataset.choice=v;b.onclick=()=>change(v);actions.append(b)}panel.append(copy,actions);document.body.append(panel);
function renderState(){state.textContent=preference==='allow'?t.allowed:preference==='deny'?t.denied:t.pending;settings.setAttribute('aria-expanded',String(!panel.hidden))}
settings.onclick=()=>{panel.hidden=!panel.hidden;openedFromSettings=!panel.hidden;renderState();if(!panel.hidden)actions.querySelector('button').focus()};renderState();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&preference!==null){panel.hidden=true;renderState();settings.focus()}});
window.addEventListener('storage',e=>{if(e.key===prefKey&&['allow','deny'].includes(e.newValue)){preference=e.newValue;if(preference==='deny'){viewSent=false;try{sessionStorage.removeItem(sourceKey);sessionStorage.removeItem(testKey);if(initialised)window.posthog.opt_out_capturing({clear_persistence:true})}catch(e){}}else init();panel.hidden=true;renderState()}});
const exportMap={academy:{seamExport:['seamanship','csv'],download:['enquiry_brief','txt']},adventures:{download:['enquiry_brief','txt']},charter:{download:['enquiry_brief','txt']},destinations:{voyagePrint:['trip_plan','print']},'market-insights':{exportMarket:['market_matrix','csv']},'ownership/flags':{download:['flag_research','txt']},ownership:{download:['enquiry_brief','txt']},refit:{exportOffers:['refit_quote_matrix','csv'],export:['digital_passport','json'],download:['enquiry_brief','txt']},support:{downloadMatrix:['marina_matrix','csv'],download:['enquiry_brief','txt']},tools:{charterDownload:['charter_checklist','txt'],purchaseDownload:['purchase_checklist','txt']},'tools/checklists':{print:['professional_checklist_print','print'],save:['professional_checklist','json']}};
const siteBase=new URL('../',script.src);
function sectionFrom(url){if(url.origin!==location.origin||!url.pathname.startsWith(siteBase.pathname))return null;let path=url.pathname.slice(siteBase.pathname.length).replace(/(?:\/)?index\.html$/,'').replace(/\/$/,'');return pages.includes(path)?path:path===''?'home':null}
document.addEventListener('click',e=>{
 if(preference!=='allow')return;
 const button=e.target.closest('button'),entry=button&&exportMap[page]?.[button.id];if(entry&&!button.disabled)track('tool_export_requested',{tool_id:entry[0],format:entry[1]});
 const a=e.target.closest('a[href]');if(a){let u;try{u=new URL(a.href)}catch(e){return}
 const target=sectionFrom(u);if(target&&target!==page)track('section_opened',{section_id:target});
 if(u.pathname.endsWith('/ADVENTURE_HORIZONS_YACHT_FLAG_MATRIX_V1.0.xlsx'))track('tool_export_requested',{tool_id:'flag_matrix',format:'xlsx'});
 if(['www.youtube.com','youtube.com','youtu.be'].includes(u.hostname)){const id=u.searchParams.get('v')||(u.pathname.startsWith('/@vtoroybereg')?'channel':u.hostname==='youtu.be'?u.pathname.slice(1):'');if(media.has(id))track('media_opened',{publication_id:id,format:id==='channel'?'channel':'video'})}
 else if(u.hostname==='chvanovab-source.github.io'){const id=u.pathname.split('/').pop();if(media.has(id))track('media_opened',{publication_id:id,format:'article'})}
 }
 if(page==='second-shore'&&button?.closest('.video-media')){const id=button.closest('.video-card')?.id?.replace(/^video-/,'')||'ScWeLQVo2BE';if(media.has(id))track('media_opened',{publication_id:id,format:'video'})}
},true);
if(preference==='allow')init()
})();

