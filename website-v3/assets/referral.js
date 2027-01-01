/* Only a validated code, never identity or contact data. Session attribution. */
(function(){
'use strict';
const key='ah.referral.v1', valid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(v);
let code='';try{const p=new URLSearchParams(location.search).get('ref');if(valid(p)){code=p.toUpperCase();sessionStorage.setItem(key,code)}else{const s=sessionStorage.getItem(key);if(valid(s))code=s}}catch{}
function set(v){code=valid(v)?v.toUpperCase():'';try{if(code)sessionStorage.setItem(key,code);else sessionStorage.removeItem(key)}catch{}return code}
window.ahReferral={get:()=>code,set,valid};
})();
