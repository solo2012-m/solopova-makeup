/* Solopova Makeup — consent-gated analytics (SM-ANALYTICS)
   Clarity 102oh3cd3of + GA4 G-8HFF1GN8R6 are never requested before explicit opt-in.
   Clarity: ConsentV2 analytics granted, ad denied; strict page exclusions.
   GA4: Consent Mode analytics granted, ad_storage/ad_user_data/ad_personalization denied;
   allow_google_signals=false, allow_ad_personalization_signals=false; sanitized URLs/referrer;
   allowlisted UTM only; no PII, no user_id, no click IDs. Withdrawal disables and reloads. */
(function(){
  'use strict';

  var CLARITY_ID = '102oh3cd3of';
  var CLARITY_TAG_URL = 'https://www.clarity.ms/tag/' + CLARITY_ID;
  var GA_ID = 'G-8HFF1GN8R6';
  var GA_TAG_URL = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  var STORAGE_KEY = 'sp_clarity_consent';

  var EXCLUDED_FILES = {
    'rezervacija.html': 1,
    'kontakt.html': 1,
    'tecaj.html': 1,
    'solopova-mockup.html': 1,
    'kursi.html': 1
  };

  var ALLOWED_UTM = {
    utm_source: { instagram: 'instagram', facebook: 'facebook' },
    utm_medium: { social: 'social' },
    utm_campaign: { bio: 'bio', page: 'page' }
  };
  var UTM_ORDER = ['utm_source', 'utm_medium', 'utm_campaign'];

  var SAFE_CHANNELS = {
    whatsapp: 1,
    email: 1,
    phone: 1,
    instagram: 1,
    facebook: 1,
    telegram: 1
  };

  var ALLOWED_EVENTS = {
    booking_start: 1,
    generate_lead: 1,
    contact_click: 1
  };

  var TEXT = {
    sl: {
      aria: 'Soglasje za piškotke',
      text: 'Za analitiko uporabe strani uporabljamo Microsoft Clarity in Google Analytics 4. Naložita se šele, ko to izrecno dovolite; brez privolitve ne pošiljamo nobenih podatkov. Oglasna shramba je vedno zavrnjena, obrazci in osebni podatki so maskirani.',
      privacy: 'Politika zasebnosti',
      accept: 'Sprejmi',
      reject: 'Zavrni',
      close: 'Zapri',
      footer: 'Odvzem soglasja'
    },
    en: {
      aria: 'Cookie consent',
      text: 'We use Microsoft Clarity and Google Analytics 4 to analyse how the site is used. Both load only after you explicitly allow them; without consent no data is sent. Ad storage is always denied and forms and personal data are masked.',
      privacy: 'Privacy Policy',
      accept: 'Accept',
      reject: 'Reject',
      close: 'Close',
      footer: 'Withdraw consent'
    },
    ru: {
      aria: 'Согласие на cookies',
      text: 'Мы используем Microsoft Clarity и Google Analytics 4 для анализа использования сайта. Они загружаются только после вашего явного согласия; без него данные не отправляются. Хранение для рекламы всегда запрещено, формы и персональные данные маскируются.',
      privacy: 'Политика конфиденциальности',
      accept: 'Принять',
      reject: 'Отклонить',
      close: 'Закрыть',
      footer: 'Отозвать согласие'
    },
    uk: {
      aria: 'Згода на cookies',
      text: 'Ми використовуємо Microsoft Clarity і Google Analytics 4 для аналізу використання сайту. Вони завантажуються лише після вашої явної згоди; без неї дані не надсилаються. Рекламне сховище завжди заборонене, форми та персональні дані маскуються.',
      privacy: 'Політика конфіденційності',
      accept: 'Прийняти',
      reject: 'Відхилити',
      close: 'Закрити',
      footer: 'Відкликати згоду'
    }
  };

  var clarityExcluded = false;
  var clarityInjected = false;
  var gaInjected = false;
  var leadFired = false;
  var memoryConsent = null;
  var banner = null;
  var bannerText = null;
  var acceptBtn = null;
  var rejectBtn = null;
  var closeBtn = null;
  var lastTrigger = null;
  var reloading = false;

  function isPersonalHash(hash){
    var h = hash || '';
    if (!h || h === '#') return false;
    if (h.indexOf('?') !== -1 || h.indexOf('=') !== -1) return true;
    if (/@|%40/i.test(h)) return true;
    return false;
  }

  function hasOnlySafeUtmQuery(search){
    if (!search || search === '?') return true;
    try {
      var p = new URLSearchParams(search);
      var count = 0;
      var allSafe = true;
      p.forEach(function(v, k){
        count++;
        var allowed = ALLOWED_UTM[k];
        if (!allowed || !allowed[String(v).toLowerCase()]) allSafe = false;
      });
      return count === 0 ? true : allSafe;
    } catch (e) {
      return false;
    }
  }

  function safeUtmQuery(){
    var parts = [];
    try {
      var p = new URLSearchParams(location.search);
      for (var i = 0; i < UTM_ORDER.length; i++) {
        var k = UTM_ORDER[i];
        var v = p.get(k);
        if (v === null) continue;
        var allowed = ALLOWED_UTM[k];
        var canon = allowed[String(v).toLowerCase()];
        if (canon) parts.push(k + '=' + encodeURIComponent(canon));
      }
    } catch (e) {}
    return parts.length ? '?' + parts.join('&') : '';
  }

  function cleanPageLocation(){
    var base = '';
    try { base = location.origin + location.pathname; } catch (e) { base = location.pathname || '/'; }
    return base + safeUtmQuery();
  }

  function cleanReferrer(ref){
    if (!ref) return '';
    try {
      var u = new URL(ref);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      return u.origin + u.pathname;
    } catch (e) {
      return '';
    }
  }

  function isClarityExcludedPage(){
    try {
      var path = location.pathname || '';
      var file = path.substring(path.lastIndexOf('/') + 1).toLowerCase();
      if (EXCLUDED_FILES[file]) return true;
      if (/(^|\/)(rezervacija|kontakt|placilo|narocilo|checkout|payment|order|booking|contact|kosarica)(\/|\.html|$)/i.test(path)) return true;
      if (!hasOnlySafeUtmQuery(location.search)) return true;
      if (isPersonalHash(location.hash)) return true;
    } catch (e) {}
    return false;
  }

  function readConsent(){
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      if (v === 'granted' || v === 'denied') return v;
    } catch (e) {}
    return memoryConsent;
  }

  function writeConsent(v){
    memoryConsent = v;
    try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) {}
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
    if (clarityExcluded) return;
    ensureClarityStub();
    sendClarityConsent('granted');
    if (clarityInjected) return;
    clarityInjected = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = CLARITY_TAG_URL;
    s.id = 'sp-clarity-tag';
    s.setAttribute('data-clarity-id', CLARITY_ID);
    s.onerror = function(){
      clarityInjected = false;
      if (s.parentNode) s.parentNode.removeChild(s);
    };
    s.onload = function(){
      if (readConsent() === 'granted' && !clarityExcluded) sendClarityConsent('granted');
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
      page_location: cleanPageLocation(),
      page_referrer: cleanReferrer(document.referrer),
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = GA_TAG_URL;
    s.id = 'sp-ga4-tag';
    s.setAttribute('data-ga4-id', GA_ID);
    s.onerror = function(){
      gaInjected = false;
      if (s.parentNode) s.parentNode.removeChild(s);
    };
    (document.head || document.documentElement).appendChild(s);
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
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t.footer;
    }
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
    if (readConsent() !== 'granted') return false;
    if (!ALLOWED_EVENTS[name]) return false;
    if (!gaInjected) loadGA();
    if (typeof window.gtag !== 'function') return false;
    var data = {};
    if (name === 'contact_click') {
      var ch = params && params.channel;
      if (typeof ch !== 'string' || !SAFE_CHANNELS[ch]) return false;
      data.channel = ch;
    }
    window.gtag('event', name, data);
    return true;
  }

  function bookingStart(){
    return track('booking_start', {});
  }

  function generateLead(){
    if (leadFired) return false;
    if (!track('generate_lead', {})) return false;
    leadFired = true;
    return true;
  }

  function contactClick(channel){
    return track('contact_click', { channel: channel });
  }

  function decide(state){
    if (state === 'granted') {
      writeConsent('granted');
      try { window['ga-disable-' + GA_ID] = false; } catch (e) {}
      if (!clarityExcluded) loadClarity();
      loadGA();
      hideBanner(true);
    } else {
      var wasGranted = (readConsent() === 'granted') || clarityInjected || gaInjected;
      writeConsent('denied');
      disableGA();
      disableClarity();
      clearAnalyticsCookies();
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
    clarityExcluded = isClarityExcludedPage();
    buildBanner();
    applyConsentLang();
    bindEvents();
    var consent = readConsent();
    if (consent === 'granted') {
      try { window['ga-disable-' + GA_ID] = false; } catch (e) {}
      if (!clarityExcluded) loadClarity();
      loadGA();
    } else if (consent === 'denied') {
      try { window['ga-disable-' + GA_ID] = true; } catch (e) {}
    } else {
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
