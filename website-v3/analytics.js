// Optional, anonymous analytics for the static V3 prototype.
(() => {
  const language = document.documentElement.lang.slice(0, 2);
  const section = document.currentScript.dataset.section;
  const labels = {
    en: ['Allow PostHog to measure visits and actions using cookies? Form contents are excluded.', 'Allow', 'Decline', 'Analytics'],
    es: ['¿Permites que PostHog mida visitas y acciones con cookies? Se excluye el contenido de formularios.', 'Aceptar', 'Rechazar', 'Analítica'],
    ru: ['Разрешить PostHog учитывать посещения и действия с помощью cookie? Содержимое форм не собираем.', 'Разрешить', 'Отказаться', 'Аналитика']
  };
  const [message, yes, no, settings] = labels[language] || labels.en;
  const key = 'ah.analytics.v1';
  let active = false;
  const panel = document.createElement('aside');
  panel.style.cssText = 'position:fixed;bottom:12px;left:12px;max-width:min(360px,90vw);z-index:2147483640;font:14px/1.45 system-ui;color:white;background:#103143;border-radius:10px;box-shadow:0 3px 14px #0003';
  document.body.append(panel);
  function button(label, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'display:inline-block;width:auto;margin:5px;padding:7px 12px;border:1px solid #fff9;border-radius:6px;color:white;background:#103143;font:inherit;cursor:pointer';
    b.onclick = action;
    panel.append(b);
  }
  function promptChoice() {
    panel.replaceChildren();
    const p = document.createElement('p');
    p.style.cssText = 'margin:12px;color:white;font:inherit';
    p.textContent = message;
    panel.append(p);
    button(yes, () => choose(true));
    button(no, () => choose(false));
  }
  function choose(allow) {
    try { localStorage.setItem(key, String(allow)); } catch {}
    panel.replaceChildren();
    button(settings, promptChoice);
    if (allow && !active) start();
    if (!allow && active) {
      active = false;
      window.posthog.opt_out_capturing();
    }
  }
  function track(event, extra = {}) {
    if (active) window.posthog.capture(event, { section, language, ...extra });
  }
  function start() {
    active = true;
    if (!window.posthog) {
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      window.posthog.init('phc_kwKXzWrmXDYe7kZAh3TpjrriagCLFYWNPNcjRYRRUunG', {
        api_host: 'https://eu.i.posthog.com',
        defaults: '2026-08-30',
        autocapture: false, capture_pageview: false, capture_pageleave: false,
        disable_session_recording: true, capture_exceptions: false,
        disable_surveys: true, person_profiles: 'never', ip: false,
        before_send: data => {
          if (!active || !['$pageview','form_started','form_submit_attempt','flag_matrix_clicked','youtube_clicked'].includes(data.event)) return null;
          const props = data.properties;
          for (const name of Object.keys(props)) {
            if (/url|referrer|search|utm_|gclid|fbclid/i.test(name)) delete props[name];
          }
          props.$current_url = location.origin + location.pathname;
          return data;
        }
      });
    } else window.posthog.opt_in_capturing({ captureEventName: false });
    let source = 'other';
    try {
      const host = new URL(document.referrer).hostname;
      if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) source = 'youtube';
      else if (host === location.hostname) source = 'internal';
    } catch { source = 'direct'; }
    if (/^youtube$/i.test(new URLSearchParams(location.search).get('utm_source'))) source = 'youtube';
    track('$pageview', { source });
  }
  const started = new WeakSet();
  document.addEventListener('input', e => {
    const form = e.target.form;
    if (!active || !form || started.has(form)) return;
    started.add(form);
    track('form_started', { form_id: form.id });
  });
  document.addEventListener('submit', e => track('form_submit_attempt', { form_id: e.target.id }), true);
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (/YACHT_FLAG_MATRIX.*\.xlsx$/i.test(link.pathname)) track('flag_matrix_clicked');
    if (/(^|\.)youtube\.com$/.test(link.hostname)) track('youtube_clicked');
  }, true);
  window.addEventListener('storage', e => {
    if (active && (e.key === key || e.key === null) && e.newValue !== 'true') choose(false);
  });
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved === 'true' || saved === 'false') choose(saved === 'true');
  else promptChoice();
})();
