/* Solopova Makeup — consent-gated analytics (SM-ANALYTICS)
   Clarity 102oh3cd3of + GA4 G-8HFF1GN8R6 are never requested before explicit opt-in.
   Consent record: versioned JSON {v:2, state, ts, exp}; grant TTL = 180 days (<= 9 months).
   Risky/unknown URL, hash, query or referrer => fail-safe skip (no tags, no requests).
   Clarity: ConsentV2 analytics granted, ad denied; strict page exclusions.
   GA4: Consent Mode analytics granted, ad_storage/ad_user_data/ad_personalization denied;
   allow_google_signals=false, allow_ad_personalization_signals=false; allowlisted UTM/service only;
   no PII, no user_id, no click IDs. Withdrawal disables, clears cookies and reloads. */
(function(){
  'use strict';

  var CLARITY_ID = '102oh3cd3of';
  var CLARITY_TAG_URL = 'https://www.clarity.ms/tag/' + CLARITY_ID;
  var GA_ID = 'G-8HFF1GN8R6';
  var GA_TAG_URL = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  var STORAGE_KEY = 'sp_clarity_consent';
  var CONSENT_VERSION = 2;
  var CONSENT_TTL_MS = 180 * 24 * 60 * 60 * 1000;

  function dict(src){
    var d = Object.create(null);
    if (src) Object.keys(src).forEach(function(k){ d[k] = src[k]; });
    return d;
  }
  function hasOwn(obj, key){ return Object.prototype.hasOwnProperty.call(obj, key); }

  var EXCLUDED_FILES = dict({
    'rezervacija.html': 1,
    'kontakt.html': 1,
    'tecaj.html': 1,
    'solopova-mockup.html': 1,
    'kursi.html': 1
  });

  var KNOWN_PATHS = dict({
    '/': 1,
    '/index.html': 1,
    '/galerija.html': 1,
    '/keratinsko-vihanje-trepalnic-maribor.html': 1,
    '/kontakt.html': 1,
    '/korekcija-obrvi-maribor.html': 1,
    '/kursi.html': 1,
    '/laminacija-trepalnic-maribor.html': 1,
    '/licenje-maribor.html': 1,
    '/makeup-za-sebe.html': 1,
    '/nasveti.html': 1,
    '/podaljsevanje-las-maribor.html': 1,
    '/pogoji.html': 1,
    '/porocno-licenje-maribor.html': 1,
    '/pricenske-maribor.html': 1,
    '/rezervacija.html': 1,
    '/storitve.html': 1,
    '/tecaj.html': 1,
    '/tecaji.html': 1,
    '/tri-navade-za-lepso-kozo.html': 1,
    '/zasebnost.html': 1
  });

  var KNOWN_ANCHORS = dict({
    'program': 1,
    'program-uk': 1,
    'trepalnice': 1,
    'obrvi': 1,
    'licenje': 1,
    'lasje': 1,
    'piskotki': 1
  });

  var SERVICE_SLUGS = dict({
    'barvanje-obrvi': 1,
    'dnevno-licenje': 1,
    'korekcija-obrvi': 1,
    'kreativno-licenje': 1,
    'laminacija-obrvi': 1,
    'laminacija-trepalnic': 1,
    'lifting-licenje': 1,
    'makeup-za-sebe': 1,
    'obrvi-paket': 1,
    'odstranitev-podaljskov': 1,
    'podaljsevanje-las': 1,
    'porocna-priceska': 1,
    'porocno-licenje': 1,
    'poskusno-licenje': 1,
    'stajling-las': 1,
    'vecerno-licenje': 1
  });

  var ALLOWED_UTM = Object.create(null);
  ALLOWED_UTM.utm_source = dict({ instagram: 1, facebook: 1 });
  ALLOWED_UTM.utm_medium = dict({ social: 1 });
  ALLOWED_UTM.utm_campaign = dict({ bio: 1, page: 1 });
  var UTM_ORDER = ['utm_source', 'utm_medium', 'utm_campaign'];

  var ALLOWED_REFERRER_ORIGINS = dict({
    'https://www.google.com': 1,
    'https://google.com': 1,
    'https://www.google.si': 1,
    'https://www.instagram.com': 1,
    'https://instagram.com': 1,
    'https://l.instagram.com': 1,
    'https://www.facebook.com': 1,
    'https://m.facebook.com': 1,
    'https://facebook.com': 1
  });

  var SAFE_CHANNELS = dict({
    whatsapp: 1,
    email: 1,
    phone: 1,
    instagram: 1,
    facebook: 1,
    telegram: 1
  });

  var ALLOWED_EVENTS = dict({
    booking_start: 1,
    generate_lead: 1,
    contact_click: 1
  });

  var TEXT = {
    sl: {
      aria: 'Soglasje za piškotke',
      text: 'Za analitiko uporabe strani uporabljamo Microsoft Clarity in Google Analytics 4. Naložita se šele, ko to izrecno dovolite; brez privolitve ne pošiljamo nobenih podatkov. Oglasna shramba je vedno zavrnjena. Clarity se na obrazcih in straneh z obrazci ne izvaja; Google Analytics 4 prejme le obezličen dogodek brez vsebine polj.',
      privacy: 'Politika zasebnosti',
      accept: 'Sprejmi',
      reject: 'Zavrni',
      close: 'Zapri',
      footer: 'Odvzem soglasja'
    },
    en: {
      aria: 'Cookie consent',
      text: 'We use Microsoft Clarity and Google Analytics 4 to analyse how the site is used. Both load only after you explicitly allow them; without consent no data is sent. Ad storage is always denied. Clarity does not run on forms or form pages; Google Analytics 4 receives only an anonymised event without any form fields.',
      privacy: 'Privacy Policy',
      accept: 'Accept',
      reject: 'Reject',
      close: 'Close',
      footer: 'Withdraw consent'
    },
    ru: {
      aria: 'Согласие на cookies',
      text: 'Мы используем Microsoft Clarity и Google Analytics 4 для анализа использования сайта. Они загружаются только после вашего явного согласия; без него данные не отправляются. Хранение для рекламы всегда запрещено. Clarity не работает на формах и страницах с формами; Google Analytics 4 получает только обезличенное событие без содержимого полей.',
      privacy: 'Политика конфиденциальности',
      accept: 'Принять',
      reject: 'Отклонить',
      close: 'Закрыть',
      footer: 'Отозвать согласие'
    },
    uk: {
      aria: 'Згода на cookies',
      text: 'Ми використовуємо Microsoft Clarity і Google Analytics 4 для аналізу використання сайту. Вони завантажуються лише після вашої явної згоди; без неї дані не надсилаються. Рекламне сховище завжди заборонене. Clarity не працює на формах і сторінках із формами; Google Analytics 4 отримує лише знеособлену подію без вмісту полів.',
      privacy: 'Політика конфіденційності',
      accept: 'Прийняти',
      reject: 'Відхилити',
      close: 'Закрити',
      footer: 'Відкликати згоду'
    }
  };

  var pageState = null;
  var clarityInjected = false;
  var gaInjected = false;
  var leadFired = false;
  var memoryConsentRaw = null;
  var banner = null;
  var bannerText = null;
  var acceptBtn = null;
  var rejectBtn = null;
  var closeBtn = null;
  var lastTrigger = null;
  var expiryTimer = null;
  var reloading = false;
  var storageAvailable = true;

  function parseSafeQuery(search){
    if (!search || search === '?') return { ok: true, params: [] };
    var s = search.charAt(0) === '?' ? search.slice(1) : search;
    if (!s) return { ok: true, params: [] };
    var parts = s.split('&');
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) return { ok: false, params: [] };
      var eq = part.indexOf('=');
      if (eq < 1) return { ok: false, params: [] };
      var rk = part.slice(0, eq);
      var rv = part.slice(eq + 1);
      var k, v;
      try {
        k = decodeURIComponent(rk.replace(/\+/g, ' '));
        v = decodeURIComponent(rv.replace(/\+/g, ' '));
      } catch (e) {
        return { ok: false, params: [] };
      }
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return { ok: false, params: [] };
      if (hasOwn(seen, k)) return { ok: false, params: [] };
      seen[k] = 1;
      if (hasOwn(ALLOWED_UTM, k) && hasOwn(ALLOWED_UTM[k], v)) {
        out.push([k, v]);
      } else if (k === 'service' && hasOwn(SERVICE_SLUGS, v)) {
        out.push([k, v]);
      } else {
        return { ok: false, params: [] };
      }
    }
    return { ok: true, params: out };
  }

  function buildCleanUrl(pathname, qp){
    var base = location.origin + pathname;
    if (!qp || !qp.params.length) return base;
    var map = Object.create(null);
    for (var i = 0; i < qp.params.length; i++) map[qp.params[i][0]] = qp.params[i][1];
    var parts = [];
    for (var j = 0; j < UTM_ORDER.length; j++) {
      var uk = UTM_ORDER[j];
      if (hasOwn(map, uk)) parts.push(uk + '=' + encodeURIComponent(map[uk]));
    }
    if (hasOwn(map, 'service')) parts.push('service=' + encodeURIComponent(map.service));
    return parts.length ? base + '?' + parts.join('&') : base;
  }

  function parseKnownHash(){
    var h = location.hash || '';
    if (!h || h === '#') return { ok: true, value: '' };
    if (h.indexOf('?') !== -1) return { ok: false, value: '' };
    var dec;
    try { dec = decodeURIComponent(h.slice(1)); } catch (e) { return { ok: false, value: '' }; }
    if (!dec || !hasOwn(KNOWN_ANCHORS, dec)) return { ok: false, value: '' };
    return { ok: true, value: dec };
  }

  function evaluateUrl(){
    var path = location.pathname || '/';
    var pathKnown = hasOwn(KNOWN_PATHS, path);
    var qp = parseSafeQuery(location.search || '');
    var hash = parseKnownHash();
    var ok = !!(pathKnown && qp.ok && hash.ok);
    return { ok: ok, path: path, pathKnown: pathKnown, query: qp, hash: hash, cleanUrl: ok ? buildCleanUrl(path, qp) : '' };
  }

  function referrerHashSafe(hash){
    if (!hash || hash === '#') return true;
    if (hash.indexOf('?') !== -1) return false;
    try { return hasOwn(KNOWN_ANCHORS, decodeURIComponent(hash.slice(1))); } catch (e) { return false; }
  }

  function parseReferrer(raw){
    if (!raw) return { safeForClarity: true, clean: '' };
    var u;
    try { u = new URL(raw); } catch (e) { return { safeForClarity: false, clean: '' }; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { safeForClarity: false, clean: '' };
    if (u.origin === location.origin) {
      var path = u.pathname || '/';
      var known = hasOwn(KNOWN_PATHS, path);
      var qp = parseSafeQuery(u.search || '');
      var hashOk = referrerHashSafe(u.hash || '');
      return { safeForClarity: !!(known && qp.ok && hashOk), clean: known ? (u.origin + path) : '' };
    }
    var originAllowed = hasOwn(ALLOWED_REFERRER_ORIGINS, u.origin);
    var rootOnly = (u.pathname === '/' || u.pathname === '') && !u.search && !u.hash;
    return { safeForClarity: !!(originAllowed && rootOnly), clean: originAllowed ? u.origin : '' };
  }

  function evaluatePage(){
    var url = evaluateUrl();
    var ref = parseReferrer(document.referrer || '');
    var path = location.pathname || '/';
    var file = path.substring(path.lastIndexOf('/') + 1).toLowerCase();
    var fileExcluded = hasOwn(EXCLUDED_FILES, file) || /(^|\/)(rezervacija|kontakt|placilo|narocilo|checkout|payment|order|booking|contact|kosarica)(\/|\.html|$)/i.test(path);
    return {
      urlOk: url.ok,
      gaOk: url.ok,
      clarityOk: !!(url.ok && !fileExcluded && ref.safeForClarity),
      cleanUrl: url.cleanUrl,
      cleanReferrer: ref.clean
    };
  }

  function storageGet(){
    try { return window.localStorage.getItem(STORAGE_KEY); }
    catch (e) { storageAvailable = false; return memoryConsentRaw; }
  }
  function storageSet(v){
    memoryConsentRaw = v;
    try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) { storageAvailable = false; }
  }
  function storageRemove(){
    memoryConsentRaw = null;
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { storageAvailable = false; }
  }

  function parseConsentRaw(raw){
    if (!raw) return { state: null, reason: 'missing' };
    var o;
    try { o = JSON.parse(raw); } catch (e) { return { state: null, reason: 'corrupt' }; }
    if (!o || typeof o !== 'object' || o.v !== CONSENT_VERSION) return { state: null, reason: 'version' };
    if (o.state !== 'granted' && o.state !== 'denied') return { state: null, reason: 'state' };
    var now = Date.now();
    if (typeof o.ts !== 'number' || !isFinite(o.ts) || o.ts <= 0) return { state: null, reason: 'ts' };
    if (o.ts > now + 5 * 60 * 1000) return { state: null, reason: 'future' };
    if (typeof o.exp !== 'number' || !isFinite(o.exp) || o.exp <= o.ts || (o.exp - o.ts) > CONSENT_TTL_MS) return { state: null, reason: 'exp' };
    if (o.exp <= now) return { state: null, reason: 'expired', expiredState: o.state };
    return { state: o.state, ts: o.ts, exp: o.exp };
  }

  function readConsentRecord(){
    return parseConsentRaw(storageGet());
  }

  function writeConsent(state){
    var now = Date.now();
    var rec = { v: CONSENT_VERSION, state: state, ts: now, exp: now + CONSENT_TTL_MS };
    storageSet(JSON.stringify(rec));
    return rec;
  }

  function cancelExpiry(){
    if (expiryTimer) {
      clearTimeout(expiryTimer);
      expiryTimer = null;
    }
  }

  function scheduleExpiry(exp){
    cancelExpiry();
    var delay = exp - Date.now();
    if (delay <= 0) { handleExpiredOrInvalid(); return; }
    if (delay > 2147483000) delay = 2147483000;
    expiryTimer = setTimeout(function(){
      expiryTimer = null;
      var rec = readConsentRecord();
      if (rec.state === 'granted' && rec.exp > Date.now()) {
        scheduleExpiry(rec.exp);
        return;
      }
      handleExpiredOrInvalid();
    }, delay);
  }

  function disableClarity(){
    if (typeof window.clarity === 'function') {
      try { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); } catch (e) {}
      try { window.clarity('consent', false); } catch (e) {}
    }
    var s = document.getElementById('sp-clarity-tag');
    if (s && s.parentNode) s.parentNode.removeChild(s);
  }

  function disableGA(){
    try { window['ga-disable-' + GA_ID] = true; } catch (e) {}
    if (typeof window.gtag === 'function') {
      try {
        window.gtag('consent', 'update', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied'
        });
      } catch (e) {}
    }
    var s = document.getElementById('sp-ga4-tag');
    if (s && s.parentNode) s.parentNode.removeChild(s);
  }

  function deleteCookie(name){
    try {
      var host = location.hostname || '';
      var domains = ['', host, '.' + host];
      for (var i = 0; i < domains.length; i++) {
        var d = domains[i] ? '; domain=' + domains[i] : '';
        document.cookie = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      }
    } catch (e) {}
  }

  function clearAnalyticsCookies(){
    try {
      var raw = document.cookie ? document.cookie.split(';') : [];
      var names = [];
      for (var i = 0; i < raw.length; i++) {
        var n = raw[i].split('=')[0].trim();
        if (!n) continue;
        if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid' || n.indexOf('_gat') === 0 || n === '_clck' || n === '_clsk') {
          names.push(n);
        }
      }
      for (var j = 0; j < names.length; j++) deleteCookie(names[j]);
    } catch (e) {}
    deleteCookie('_clck');
    deleteCookie('_clsk');
    deleteCookie('_ga');
  }

  function stopAllTracking(){
    cancelExpiry();
    disableGA();
    disableClarity();
    clearAnalyticsCookies();
  }

  function handleExpiredOrInvalid(){
    var hadTags = clarityInjected || gaInjected;
    cancelExpiry();
    storageRemove();
    stopAllTracking();
    if (!banner) return;
    if (hadTags && !reloading) {
      reloading = true;
      try { location.reload(); } catch (e) {}
    } else {
      showBanner(false);
    }
  }

  function ensureClarityStub(){
    if (typeof window.clarity !== 'function') {
      window.clarity = function(){
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    }
  }

  function sendClarityConsent(state){
    ensureClarityStub();
    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: state === 'granted' ? 'granted' : 'denied'
    });
  }

  function loadClarity(){
    if (!pageState || !pageState.clarityOk) return;
    ensureClarityStub();
    sendClarityConsent('granted');
    if (clarityInjected) return;
    clarityInjected = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = CLARITY_TAG_URL;
    s.id = 'sp-clarity-tag';
    s.referrerPolicy = 'no-referrer';
    s.setAttribute('data-clarity-id', CLARITY_ID);
    s.onerror = function(){
      clarityInjected = false;
      if (s.parentNode) s.parentNode.removeChild(s);
    };
    s.onload = function(){
      var rec = readConsentRecord();
      if (rec.state === 'granted' && pageState && pageState.clarityOk) sendClarityConsent('granted');
    };
    (document.head || document.documentElement).appendChild(s);
  }

  function ensureGtag(){
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function(){ window.dataLayer.push(arguments); };
    }
  }

  function loadGA(){
    if (!pageState || !pageState.gaOk) return;
    if (gaInjected) return;
    gaInjected = true;
    try { window['ga-disable-' + GA_ID] = false; } catch (e) {}
    ensureGtag();
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, {
      send_page_view: true,
      page_location: pageState.cleanUrl,
      page_referrer: pageState.cleanReferrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = GA_TAG_URL;
    s.id = 'sp-ga4-tag';
    s.referrerPolicy = 'no-referrer';
    s.setAttribute('data-ga4-id', GA_ID);
    s.onerror = function(){
      gaInjected = false;
      if (s.parentNode) s.parentNode.removeChild(s);
    };
    (document.head || document.documentElement).appendChild(s);
  }

  function currentLang(){
    var l = (document.documentElement.lang || '').toLowerCase();
    if (l === 'ua') l = 'uk';
    if (TEXT[l]) return l;
    try { l = window.localStorage.getItem('sp_lang'); } catch (e) { l = null; }
    if (l === 'ua') l = 'uk';
    return TEXT[l] ? l : 'sl';
  }

  function applyConsentLang(){
    var t = TEXT[currentLang()];
    var nodes = document.querySelectorAll('[data-consent-label]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t.footer;
    if (!banner) return;
    banner.setAttribute('aria-label', t.aria);
    bannerText.innerHTML = t.text + ' <a href="zasebnost.html#piskotki">' + t.privacy + '</a>.';
    acceptBtn.textContent = t.accept;
    rejectBtn.textContent = t.reject;
    closeBtn.setAttribute('aria-label', t.close);
    closeBtn.textContent = '\u00d7';
    if (!banner.hidden) updatePadding();
  }

  function updatePadding(){
    if (!banner || banner.hidden) {
      document.documentElement.style.removeProperty('--sp-consent-h');
      return;
    }
    document.documentElement.style.setProperty('--sp-consent-h', banner.offsetHeight + 'px');
  }

  function showBanner(manual){
    if (!banner) return;
    banner.hidden = false;
    document.body.classList.add('sp-consent-open');
    updatePadding();
    if (manual) {
      try { banner.focus({ preventScroll: true }); } catch (e) { try { banner.focus(); } catch (e2) {} }
    }
  }

  function hideBanner(restoreFocus){
    if (!banner) return;
    banner.hidden = true;
    document.body.classList.remove('sp-consent-open');
    document.documentElement.style.removeProperty('--sp-consent-h');
    if (restoreFocus && lastTrigger && lastTrigger.isConnected) {
      try { lastTrigger.focus({ preventScroll: true }); } catch (e) { try { lastTrigger.focus(); } catch (e2) {} }
    }
    lastTrigger = null;
  }

  function track(name, params){
    var rec = readConsentRecord();
    if (rec.state !== 'granted') {
      if (rec.reason === 'expired' || rec.reason === 'corrupt' || rec.reason === 'version' || rec.reason === 'state' || rec.reason === 'ts' || rec.reason === 'future' || rec.reason === 'exp') {
        handleExpiredOrInvalid();
      }
      return false;
    }
    if (!ALLOWED_EVENTS[name]) return false;
    if (!pageState || !pageState.gaOk) return false;
    if (!gaInjected) loadGA();
    if (typeof window.gtag !== 'function') return false;
    var data = {};
    if (name === 'contact_click') {
      var ch = params && params.channel;
      if (typeof ch !== 'string' || !hasOwn(SAFE_CHANNELS, ch)) return false;
      data.channel = ch;
    }
    window.gtag('event', name, data);
    return true;
  }

  function bookingStart(){ return track('booking_start', {}); }
  function generateLead(){
    if (leadFired) return false;
    if (!track('generate_lead', {})) return false;
    leadFired = true;
    return true;
  }
  function contactClick(channel){ return track('contact_click', { channel: channel }); }

  function decide(state){
    if (state === 'granted') {
      var rec = writeConsent('granted');
      try { window['ga-disable-' + GA_ID] = false; } catch (e) {}
      if (pageState && pageState.clarityOk) loadClarity();
      if (pageState && pageState.gaOk) loadGA();
      scheduleExpiry(rec.exp);
      hideBanner(true);
    } else {
      var old = readConsentRecord();
      var wasGranted = (old.state === 'granted') || clarityInjected || gaInjected;
      writeConsent('denied');
      stopAllTracking();
      hideBanner(true);
      if (wasGranted && !reloading) {
        reloading = true;
        try { location.reload(); } catch (e) {}
      }
    }
  }

  function buildBanner(){
    if (document.getElementById('spConsentBanner')) {
      banner = document.getElementById('spConsentBanner');
      bannerText = document.getElementById('spConsentText');
      acceptBtn = banner.querySelector('[data-consent-action="accept"]');
      rejectBtn = banner.querySelector('[data-consent-action="reject"]');
      closeBtn = banner.querySelector('[data-consent-close]');
      return;
    }
    banner = document.createElement('div');
    banner.id = 'spConsentBanner';
    banner.className = 'sp-consent';
    banner.hidden = true;
    banner.tabIndex = -1;
    banner.setAttribute('role', 'region');
    banner.innerHTML =
      '<div class="sp-consent-inner">' +
        '<p class="sp-consent-text" id="spConsentText"></p>' +
        '<div class="sp-consent-actions">' +
          '<button type="button" class="sp-consent-btn" data-consent-action="accept"></button>' +
          '<button type="button" class="sp-consent-btn" data-consent-action="reject"></button>' +
        '</div>' +
        '<button type="button" class="sp-consent-close" data-consent-close></button>' +
      '</div>';
    bannerText = banner.querySelector('#spConsentText');
    acceptBtn = banner.querySelector('[data-consent-action="accept"]');
    rejectBtn = banner.querySelector('[data-consent-action="reject"]');
    closeBtn = banner.querySelector('[data-consent-close]');
    document.body.appendChild(banner);
  }

  function channelFor(href, url){
    var raw = String(href || '').toLowerCase();
    var host = '';
    try { host = String((url && url.hostname) || '').toLowerCase(); } catch (e) {}
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com' || host === 'whatsapp.com' || /(\.|^)whatsapp\.com$/.test(host) || raw.indexOf('whatsapp:') === 0) return 'whatsapp';
    if (raw.indexOf('mailto:') === 0) return 'email';
    if (raw.indexOf('tel:') === 0) return 'phone';
    if (host === 'instagram.com' || /(\.|^)instagram\.com$/.test(host)) return 'instagram';
    if (host === 'facebook.com' || host === 'fb.com' || /(\.|^)facebook\.com$/.test(host)) return 'facebook';
    if (host === 't.me' || host === 'telegram.me' || host === 'telegram.dog') return 'telegram';
    return '';
  }

  function handleLinkClick(a){
    if (!a) return;
    var rawHref = a.getAttribute('href') || '';
    if (!rawHref || rawHref.charAt(0) === '#') return;
    var u = null;
    try { u = new URL(a.href, location.href); } catch (e) {}
    if (u && /(^|\/)rezervacija\.html$/i.test(u.pathname || '')) {
      bookingStart();
      return;
    }
    var ch = channelFor(rawHref, u);
    if (ch) contactClick(ch);
  }

  function handleStorageEvent(e){
    if (!e || e.key !== STORAGE_KEY) return;
    var rec = readConsentRecord();
    if (rec.state === 'granted') {
      try { window['ga-disable-' + GA_ID] = false; } catch (err) {}
      if (!pageState) pageState = evaluatePage();
      if (pageState.clarityOk) loadClarity();
      if (pageState.gaOk) loadGA();
      scheduleExpiry(rec.exp);
      hideBanner(false);
    } else if (rec.state === 'denied') {
      var had = clarityInjected || gaInjected;
      stopAllTracking();
      if (had && !reloading) {
        reloading = true;
        try { location.reload(); } catch (err) {}
      } else {
        hideBanner(false);
      }
    } else {
      var hadTags = clarityInjected || gaInjected;
      stopAllTracking();
      if (rec.reason !== 'missing') storageRemove();
      if (hadTags && !reloading) {
        reloading = true;
        try { location.reload(); } catch (err) {}
      } else {
        showBanner(false);
      }
    }
  }

  function bindEvents(){
    document.addEventListener('click', function(e){
      var target = e.target;
      if (!target || !target.closest) return;
      var actionEl = target.closest('[data-consent-action]');
      if (actionEl && banner && banner.contains(actionEl)) {
        e.preventDefault();
        var action = actionEl.getAttribute('data-consent-action');
        if (action === 'accept') decide('granted');
        else if (action === 'reject') decide('denied');
        return;
      }
      if (target.closest('[data-consent-close]')) {
        e.preventDefault();
        hideBanner(true);
        return;
      }
      var openEl = target.closest('[data-consent-open]');
      if (openEl) {
        e.preventDefault();
        lastTrigger = openEl;
        showBanner(true);
        return;
      }
      var a = target.closest('a[href]');
      if (a) handleLinkClick(a);
      if (target.closest('.lang button, .langbtn')) {
        setTimeout(applyConsentLang, 0);
      }
    });

    window.addEventListener('storage', function(e){
      if (e && e.key === 'sp_lang') applyConsentLang();
      else if (e && e.key === STORAGE_KEY) handleStorageEvent(e);
    });

    if (window.MutationObserver) {
      try {
        new MutationObserver(applyConsentLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      } catch (e) {}
    }
    window.addEventListener('resize', function(){ if (banner && !banner.hidden) updatePadding(); });
    if (window.ResizeObserver && banner) {
      try {
        new ResizeObserver(function(){ if (banner && !banner.hidden) updatePadding(); }).observe(banner);
      } catch (e) {}
    }
  }

  function init(){
    pageState = evaluatePage();
    buildBanner();
    applyConsentLang();
    bindEvents();
    try { window['ga-disable-' + GA_ID] = true; } catch (e) {}
    var rec = readConsentRecord();
    if (rec.state === 'granted') {
      try { window['ga-disable-' + GA_ID] = false; } catch (e) {}
      if (pageState.clarityOk) loadClarity();
      if (pageState.gaOk) loadGA();
      scheduleExpiry(rec.exp);
    } else if (rec.state === 'denied') {
      cancelExpiry();
    } else {
      if (rec.reason !== 'missing') {
        storageRemove();
        stopAllTracking();
      }
      showBanner(false);
    }
  }

  window.SPAnalytics = {
    track: track,
    bookingStart: bookingStart,
    generateLead: generateLead,
    contactClick: contactClick
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
