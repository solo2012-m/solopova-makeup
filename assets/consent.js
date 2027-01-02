/* Solopova Makeup — Microsoft Clarity consent (SM-CLARITY)
   Clarity tag 102oh3cd3of is never loaded before explicit opt-in.
   ConsentV2: analytics granted, ad storage denied; withdrawal -> denied + stop. */
(function(){
  'use strict';

  var CLARITY_ID = '102oh3cd3of';
  var CLARITY_TAG_URL = 'https://www.clarity.ms/tag/' + CLARITY_ID;
  var STORAGE_KEY = 'sp_clarity_consent';

  var EXCLUDED_FILES = {
    'rezervacija.html': 1,
    'kontakt.html': 1,
    'tecaj.html': 1,
    'solopova-mockup.html': 1,
    'kursi.html': 1
  };

  var TEXT = {
    sl: {
      aria: 'Soglasje za piškotke',
      text: 'Za analitiko uporabe strani uporabljamo Microsoft Clarity. Naloži se šele, ko to izrecno dovolite; brez privolitve ne pošiljamo nobenih podatkov. Oglasna shramba je vedno zavrnjena, obrazci in osebni podatki so maskirani.',
      privacy: 'Politika zasebnosti',
      accept: 'Sprejmi',
      reject: 'Zavrni',
      close: 'Zapri',
      footer: 'Odvzem soglasja'
    },
    en: {
      aria: 'Cookie consent',
      text: 'We use Microsoft Clarity to analyse how the site is used. It loads only after you explicitly allow it; without consent no data is sent. Ad storage is always denied and forms and personal data are masked.',
      privacy: 'Privacy Policy',
      accept: 'Accept',
      reject: 'Reject',
      close: 'Close',
      footer: 'Withdraw consent'
    },
    ru: {
      aria: 'Согласие на cookies',
      text: 'Мы используем Microsoft Clarity для анализа использования сайта. Он загружается только после вашего явного согласия; без него данные не отправляются. Хранение для рекламы всегда запрещено, формы и персональные данные маскируются.',
      privacy: 'Политика конфиденциальности',
      accept: 'Принять',
      reject: 'Отклонить',
      close: 'Закрыть',
      footer: 'Отозвать согласие'
    },
    uk: {
      aria: 'Згода на cookies',
      text: 'Ми використовуємо Microsoft Clarity для аналізу використання сайту. Він завантажується лише після вашої явної згоди; без неї дані не надсилаються. Рекламне сховище завжди заборонене, форми та персональні дані маскуються.',
      privacy: 'Політика конфіденційності',
      accept: 'Прийняти',
      reject: 'Відхилити',
      close: 'Закрити',
      footer: 'Відкликати згоду'
    }
  };

  var excluded = false;
  var tagInjected = false;
  var memoryConsent = null;
  var banner = null;
  var bannerText = null;
  var acceptBtn = null;
  var rejectBtn = null;
  var closeBtn = null;
  var lastTrigger = null;

  function isExcludedPage(){
    try {
      var path = location.pathname || '';
      var file = path.substring(path.lastIndexOf('/') + 1).toLowerCase();
      if (EXCLUDED_FILES[file]) return true;
      if (/(^|\/)(rezervacija|kontakt|placilo|narocilo|checkout|payment|order|booking|contact|kosarica)(\/|\.html|$)/i.test(path)) return true;
      /* Any query string is treated as potentially carrying personal parameters. */
      if (location.search && location.search.length > 1) return true;
      var h = location.hash || '';
      if (h.indexOf('?') !== -1) return true;
      if (/(^|[#&?])(name|ime|priimek|first|last|email|mail|e-?mail|epost|e-?po[sš]ta|phone|tel|telefon|mobile|mobitel|gsm|birth|datum|address|naslov|notes?|opomba|message|sporocilo)(=|%3D)/i.test(h)) return true;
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

  function ensureStub(){
    if (typeof window.clarity !== 'function') {
      window.clarity = function(){
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    }
  }

  function sendConsent(state){
    ensureStub();
    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: state === 'granted' ? 'granted' : 'denied'
    });
  }

  function loadClarity(){
    if (excluded) return;
    ensureStub();
    sendConsent('granted');
    if (tagInjected) return;
    tagInjected = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = CLARITY_TAG_URL;
    s.id = 'sp-clarity-tag';
    s.setAttribute('data-clarity-id', CLARITY_ID);
    s.onerror = function(){
      tagInjected = false;
      if (s.parentNode) s.parentNode.removeChild(s);
    };
    s.onload = function(){
      if (readConsent() === 'granted' && !excluded) sendConsent('granted');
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

  function clearClarityCookies(){
    deleteCookie('_clck');
    deleteCookie('_clsk');
  }

  function denyClarity(){
    if (typeof window.clarity === 'function') {
      try { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); } catch (e) {}
      try { window.clarity('consent', false); } catch (e) {}
    }
    var s = document.getElementById('sp-clarity-tag');
    if (s && s.parentNode) s.parentNode.removeChild(s);
    clearClarityCookies();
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

  function decide(state){
    writeConsent(state);
    if (state === 'granted') {
      if (!excluded) loadClarity();
    } else {
      denyClarity();
    }
    hideBanner(true);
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
    excluded = isExcludedPage();
    buildBanner();
    applyConsentLang();
    bindEvents();
    var consent = readConsent();
    if (!excluded) {
      if (consent === 'granted') loadClarity();
      else if (consent !== 'denied') showBanner(false);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
