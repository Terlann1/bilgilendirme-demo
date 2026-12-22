/* Bilgilendirme Servisi — tıklanabilir prototip
   Ekranlar Figma'dan birebir üretildi (s/*.html); bu dosya akışı ve etkileşimleri bağlar. */
(function () {
  'use strict';
  const D = window.DATA;
  const app = document.getElementById('app');
  const ov = document.getElementById('ov');
  const W = 1920;
  let Z = 1;

  // ---------- ekran yükleme ----------
  const cache = {};
  function load(id) {
    if (!cache[id]) cache[id] = fetch('s/' + id + '.html?v=' + D.v).then(r => { if (!r.ok) throw new Error(id); return r.text(); });
    return cache[id];
  }
  function fit() {
    Z = Math.min(1, document.documentElement.clientWidth / W);
    app.style.zoom = Z < 1 ? Z : '';
    const s = app.firstElementChild;
    if (s) { const h = Math.max(+s.dataset.h0, Math.ceil(window.innerHeight / Z)); setHeight(s, h); app.style.height = h + 'px'; placeChrome(s); sizeSummary(s); }
    if (ov.classList.contains('on')) sizeDialog();
  }
  // Ekranı pencere yüksekliğine uzat (kenar çubuğu ve alt çubuk alta otursun)
  function setHeight(s, h) {
    s.style.height = h + 'px';
    const top = kid(s, 'Frame 14747');
    if (!top) return;
    if (top.style.height) top.style.height = h + 'px';
    for (const c of top.children) {
      if (/^Sidebar/.test(c.dataset.n || '') && c.style.position !== 'fixed') c.style.height = h + 'px';
      if (c.dataset.n === 'Main' && /flex-direction:column/.test(c.getAttribute('style')) && /(^|;)height:/.test(c.getAttribute('style'))) c.style.height = h + 'px';
    }
  }
  const kid = (el, n) => [...el.children].find(c => c.dataset.n === n);

  // ---------- yardımcılar ----------
  const $$ = (root, sel) => [...root.querySelectorAll(sel)];
  const txt = el => el.textContent.trim();
  const T = (root, s) => $$(root, '.t').filter(e => (s instanceof RegExp ? s.test(txt(e)) : txt(e) === s));
  const N = (root, n) => $$(root, '[data-n]').filter(e => (n instanceof RegExp ? n.test(e.dataset.n) : e.dataset.n === n));
  function up(el, test, max = 8) {
    for (let i = 0; el && i < max; i++, el = el.parentElement) if (test(el)) return el;
    return null;
  }
  // Metnin tıklanabilir kabını bul (buton/link/sekme çerçevesi)
  const CLICK = /Button|Buton|CTA|Link|Nav ·|Sekme|Tab|_Card_Heading|Single_Button|Frame 100000343[0-9]|Frame 100000344[0-9]|Kanala|Düzenle|Değiştir|Kapat|Option|Radio|Frame 1475[45]/i;
  function host(el) {
    return up(el.parentElement, e => e.classList && e.classList.contains('b') && CLICK.test(e.dataset.n || ''), 5) || el;
  }
  function on(el, fn, label) {
    if (!el || el.dataset.wired) return;
    el.dataset.wired = '1';
    el.classList.add('go');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    if (label) el.setAttribute('aria-label', label);
    el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(e); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  }
  const onText = (root, s, fn, i) => { const a = T(root, s); (i === undefined ? a : [a[i]]).forEach(e => e && on(host(e), fn, txt(e))); };
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  function off(el, root) { let x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; }

  // Düzenlenebilir alan: metin düğümünü aynı stilde <input>/<textarea> ile değiştir
  function editable(el, opt = {}) {
    if (!el) return null;
    const f = document.createElement(opt.area ? 'textarea' : 'input');
    f.className = 'ed';
    f.setAttribute('style', el.getAttribute('style'));
    const cs = getComputedStyle(el);
    f.style.color = cs.color; f.style.font = cs.font; f.style.lineHeight = cs.lineHeight; f.style.letterSpacing = cs.letterSpacing;
    if (opt.area) { f.style.alignSelf = 'stretch'; f.style.height = 'auto'; f.style.whiteSpace = 'pre-wrap'; }
    else f.style.height = el.offsetHeight + 'px';
    if (opt.placeholder) f.placeholder = txt(el); else f.value = el.textContent;
    f.setAttribute('aria-label', opt.label || txt(el));
    el.replaceWith(f);
    return f;
  }

  // ---------- durum ----------
  const S = Object.assign({
    mode: 'sablon', sel: false,
    up3: 'empty', up4: 'empty',
    baslik: null, aciklama: null, icerik: null, operator: null, tarih: null, saat: null
  }, JSON.parse(sessionStorage.getItem('wiz') || '{}'));
  const save = () => sessionStorage.setItem('wiz', JSON.stringify(S));
  function resetWizard() {
    Object.assign(S, { mode: 'sablon', sel: false, up3: 'empty', up4: 'empty', src3: 0, src4: 0, reached: 1, tpl: null, baslikEdited: false, baslik: null, aciklama: null, icerik: null, operator: null, tarih: null, saat: null });
    save();
  }

  const WIZ = {
    sablon: { 1: '2102_4184', '1o': '2102_4506', 2: '2102_6416', '3c': '2102_7433', 3: '2102_7817', '4c': '2102_8429', 4: '2102_8815' },
    sabit: { 1: '2102_7105', 2: '2102_9429', '3c': '2102_9845', 3: '2102_10224', '4c': '2102_10836', 4: '2102_11217' }
  };
  const TABS = {
    '': { base: '2102_12368', menus: [['2102_12368', [1]], ['2102_12679', '*']] },
    onay: { base: '2102_13246', menus: [['2102_13246', '*']] },
    gonderim: { base: '2102_11832', menus: [['2102_11832', [1]], ['2102_12096', '*']] },
    son: { base: '2102_12990', menus: [['2102_12990', '*']] }
  };
  const TAB_TEXT = { 'Onay Öncesi İşlemi Devam Eden': '', 'Onay İşlemi Devam Eden': 'onay', 'Gönderim İşlemi Devam Eden': 'gonderim', 'İşlemi Yapılan Son Bildirimler': 'son' };

  // ---------- yönlendirme ----------
  let token = 0;
  async function show(id, setup, title) {
    const my = ++token;
    closeMenu(); closeDialog(); closePop();
    const html = await load(id);
    if (my !== token) return;
    app.style.zoom = '';  // ölçümler ölçeksiz yapılsın
    app.innerHTML = html;
    const s = app.firstElementChild;
    s.dataset.h0 = D.meta[id].h;
    for (const step of [common, setup, align, stickyBar, pinChrome, stickySummary]) {
      try { if (step) step(s); } catch (err) { console.error(err); }
    }
    const ct = N(s, 'Content')[0];
    if (ct && ct.scrollHeight > ct.clientHeight + 1) s.dataset.h0 = +s.dataset.h0 + (ct.scrollHeight - ct.clientHeight);
    fit();
    window.scrollTo(0, 0);
    document.title = (title ? title + ' · ' : '') + 'Bilgilendirme Servisi';
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    if (a === 'sms') return tab(b || '');
    if (a === 'yeni' && b === 'tamam') return success();
    if (a === 'yeni') return wizard(+b || 1);
    return show('2102_13519', home, 'Anasayfa');
  }

  // ---------- sayfa başlığı hizası ----------
  // Tüm sayfalarda breadcrumb ve başlık aynı noktada dursun (sihirbaz ekranlarındaki konum esas)
  const ALIGN = { left: 366, right: 1870, crumb: 111, title: 140 };
  function pad(el, side, d) {
    if (!d || !isFinite(d) || Math.abs(d) > 120) return;  // anormal ölçüm: dokunma
    const cs = getComputedStyle(el);
    el.style['padding' + side] = (parseFloat(cs['padding' + side]) + d) + 'px';
  }
  function align(s) {
    const content = N(s, 'Content')[0];
    if (!content) return;
    // Üst çubuğun arkasında kalan kopya başlıkları kaldır
    [...content.children].filter(c => c.dataset.n === 'Başlık' && off(c, s).y + c.offsetHeight <= 92).forEach(c => { c.style.display = 'none'; });
    let head = [...content.children].find(c => c.dataset.n === 'Başlık' && c.style.display !== 'none');
    if (!head && content.firstElementChild) head = kid(content.firstElementChild, 'Başlık');
    let crumbRow = null, title = null;
    if (head) {
      const col = N(head, 'Frame 14745')[0] || head;
      crumbRow = col.firstElementChild;
      const crumbs = $$(crumbRow, '.t');
      crumbs.forEach((t, i) => {
        const last = i === crumbs.length - 1;
        Object.assign(t.style, { fontFamily: 'Inter', fontSize: '14px', lineHeight: '17px', height: '', fontWeight: last ? 600 : 500, color: last ? '#2752a9' : '#5f6b7e' });
      });
      title = $$(col, '.t').filter(t => !crumbRow.contains(t)).sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0];
    } else {
      title = $$(content, '.t').find(t => parseFloat(getComputedStyle(t).fontSize) >= 28);
      if (title) Object.assign(title.style, { fontSize: '28px', lineHeight: '34px', letterSpacing: '0px', color: '#121a2b', height: '' });
    }
    if (!title) return;
    const box = head || title;
    const p = off(box, s);
    pad(content, 'Left', ALIGN.left - p.x);
    pad(content, 'Right', (p.x + box.offsetWidth) - ALIGN.right);
    if (head) {
      pad(content, 'Top', ALIGN.crumb - off(crumbRow, s).y);
      const col = title.parentElement && up(title, x => x.parentElement === crumbRow.parentElement, 4);
      const gapNow = off(title, s).y - ALIGN.title;
      if (gapNow && Math.abs(gapNow) < 40 && crumbRow.parentElement) {
        const g = parseFloat(getComputedStyle(crumbRow.parentElement).rowGap) || 0;
        crumbRow.parentElement.style.rowGap = (g - gapNow) + 'px';
      }
    } else pad(content, 'Top', ALIGN.crumb - off(title, s).y);  // breadcrumb'sız sayfada başlık breadcrumb hizasında
    fitInside(content);
  }
  // İçerik alanı daralınca, Figma'da sabit genişlikli kalan öğeleri bulundukları alana sığdır
  function fitInside(root) {
    for (const el of $$(root, '.b')) {
      if (el.offsetWidth < 400 || getComputedStyle(el).display === 'flex' || /^Group/.test(el.dataset.n || '')) continue;
      const kids = [...el.children].filter(c => (c.classList.contains('b') || c.classList.contains('v')) && c.style.position === 'absolute');
      if (!kids.length) continue;
      const maxR = Math.max(...kids.map(c => c.offsetLeft + c.offsetWidth));
      const w = el.clientWidth;
      if (maxR <= w + 0.5 || maxR - w > 120) continue;
      // Yan yana dizilen öğeler (tablo, istatistik bölmeleri): orantılı sığdır
      const sorted = kids.slice().sort((a, b) => a.offsetLeft - b.offsetLeft);
      const tiles = sorted[0].offsetLeft < 1 && sorted.every((c, i) => i === 0 || Math.abs(c.offsetLeft - (sorted[i - 1].offsetLeft + sorted[i - 1].offsetWidth)) < 2);
      if (tiles) {
        const f = w / maxR;
        kids.forEach(c => { c.style.left = (c.offsetLeft * f) + 'px'; c.style.width = (c.offsetWidth * f) + 'px'; });
      } else if (el.dataset.w) {
        // Serbest yerleşim: sağa yaslı öğeler kart kenarıyla birlikte kaysın
        const W0 = +el.dataset.w, d = w - W0;
        kids.forEach(c => { if (c.offsetLeft + c.offsetWidth / 2 > W0 / 2) c.style.left = (c.offsetLeft + d) + 'px'; });
      }
    }
  }

  // Sihirbazdaki alt çubuk (Geri / İleri / Kaydet) her zaman ekranın altında kalsın
  function stickyBar(s) {
    const bar = N(s, 'Sayfa alt çubuğu')[0];
    if (!bar) return;
    for (let e = bar.parentElement; e && e !== s.parentElement; e = e.parentElement) if (e.style.overflow === 'hidden') e.style.overflow = 'visible';
    Object.assign(bar.style, { position: 'sticky', bottom: '0', zIndex: 20 });
  }

  // Sihirbazdaki "Bildirim Özeti" paneli: kaydırırken üstte sabit, ekrana sığar, gerekirse kendi içinde kayar
  const SUM_TOP = 88 + 24;   // üst çubuk + boşluk
  function stickySummary(s) {
    const p = N(s, /^Bildirim Özeti/)[0]; if (!p) return;
    for (let e = p.parentElement; e && e !== s; e = e.parentElement) if (e.style.overflow === 'hidden') e.style.overflow = 'visible';
    // Panelin kaydığı alan tüm içerik yüksekliği olsun; yan sütunlar kendi boylarında kalsın
    const g = p.parentElement;
    for (const c of g.children) if (c !== p && c.style.position !== 'absolute') { const h = c.offsetHeight; c.style.alignSelf = 'flex-start'; if (Math.abs(c.offsetHeight - h) > 1) c.style.height = h + 'px'; }
    g.style.flexGrow = '1';
    Object.assign(p.style, { position: 'sticky', top: SUM_TOP + 'px', alignSelf: 'flex-start', overflowY: 'auto', overscrollBehavior: 'contain' });
    // Kenar çizgisi içerikle birlikte kaymasın: katman yerine panelin kendi gölgesi olarak çiz
    const fsl = [...p.children].find(c => c.classList.contains('fs'));
    if (fsl) { const cs = fsl.style; p.style.boxShadow = [`inset 0 0 0 ${parseFloat(cs.borderTopWidth) || 1}px ${cs.borderTopColor}`, p.style.boxShadow].filter(Boolean).join(','); fsl.remove(); }
    for (const c of p.children) c.style.flexShrink = '0';
    // Başlık sabit kalsın, kartlar kendi kutusunda kaysın; kaydırma çubuğu kartın iç boşluğunda dursun
    const cs = getComputedStyle(p);
    const padR = parseFloat(cs.paddingRight) || 24;
    const body = document.createElement('div');
    body.className = 'sum-scroll';
    const head = kid(p, 'Başlık');
    [...p.children].filter(c => c !== head).forEach(c => body.appendChild(c));
    const inset = Math.round(padR / 2);
    Object.assign(body.style, { display: 'flex', flexDirection: 'column', rowGap: cs.rowGap, alignSelf: 'stretch', flex: '1 1 auto', minHeight: '0', overflowY: 'auto', overscrollBehavior: 'contain', position: 'relative', marginRight: -inset + 'px', paddingRight: (inset - 6) + 'px' });
    p.appendChild(body);
    Object.assign(p.style, { overflowY: 'hidden', overflow: 'hidden' });
    p.dataset.sticky = '1';
    if (!document.getElementById('sum-css')) {
      const st = document.createElement('style'); st.id = 'sum-css';
      st.textContent = '.sum-scroll::-webkit-scrollbar{width:6px}.sum-scroll::-webkit-scrollbar-track{background:transparent}.sum-scroll::-webkit-scrollbar-thumb{background:#c9d4e6;border-radius:3px}.sum-scroll::-webkit-scrollbar-thumb:hover{background:#a9b8d2}@supports (-moz-appearance:none){.sum-scroll{scrollbar-width:thin;scrollbar-color:#c9d4e6 transparent}}';
      document.head.appendChild(st);
    }
    // Bulunulan adımın kartı görünmüyorsa panel içinde ona kaydır
    const m = /Adım\s*(\d)/.exec(head ? head.textContent : ''), stepNo = m ? +m[1] : 0;
    const card = [...body.children].filter(c => /^Özet/.test(c.dataset.n || ''))[stepNo - 1];
    if (card) setTimeout(() => {
      const top = card.offsetTop, bot = top + card.offsetHeight, vt = body.scrollTop, vb = vt + body.clientHeight;
      if (top >= vt && bot <= vb) return;
      const to = card.offsetHeight > body.clientHeight || top < vt ? top : bot - body.clientHeight;
      body.scrollTo({ top: Math.max(0, to), behavior: 'smooth' });
    }, 250);
  }
  function sizeSummary(s) {
    const p = s.querySelector('[data-sticky]'); if (!p) return;
    const bar = N(s, 'Sayfa alt çubuğu')[0];
    // Panel nerede durursa dursun (sayfa en üstteyken daha aşağıda) alt çubuğun üstünde bitsin
    const r = p.getBoundingClientRect();
    const k = p.offsetHeight ? r.height / p.offsetHeight : Z;   // tarayıcıdan bağımsız ölçek
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const avail = Math.floor((Math.min(barTop, window.innerHeight) - r.top) / k) - 24;
    const h = Math.max(240, avail) + 'px';
    if (p.style.maxHeight !== h) p.style.maxHeight = h;
  }

  // Sol menü ve üst çubuk kaydırırken yerinde kalsın
  function pinChrome(s) {
    const top = kid(s, 'Frame 14747');
    if (!top) return;
    const side = [...top.children].find(c => /^Sidebar/.test(c.dataset.n || ''));
    if (side) Object.assign(side.style, { position: 'fixed', top: '0', overflowY: 'auto', zIndex: 35 });
    const bar = N(s, 'Topbar')[0];
    if (!bar) return;
    if (bar.parentElement === top) {
      bar.dataset.x = parseFloat(bar.style.left) || 0;
      Object.assign(bar.style, { position: 'fixed', top: '0', zIndex: 40 });
    } else {
      for (let e = bar.parentElement; e && e !== s; e = e.parentElement) if (e.style.overflow === 'hidden') e.style.overflow = 'visible';
      Object.assign(bar.style, { position: 'sticky', top: '0', zIndex: 40 });
    }
  }
  function placeChrome(s) {
    const base = app.getBoundingClientRect().left / Z;
    const side = N(s, /^Sidebar/).find(e => e.style.position === 'fixed');
    if (side) { side.style.left = base + 'px'; side.style.height = Math.ceil(window.innerHeight / Z) + 'px'; }
    const bar = N(s, 'Topbar').find(e => e.style.position === 'fixed');
    if (bar) bar.style.left = (base + +bar.dataset.x) + 'px';
  }

  // ---------- ortak kabuk ----------
  function common(s) {
    // kenar çubuğu
    N(s, /^Nav · /).forEach(n => {
      const t = txt(n);
      if (t === 'Anasayfa') on(n, () => go('#/'), 'Anasayfa');
      if (t === 'SMS') on(n, () => go('#/sms'), 'SMS');
    });
    // üst çubuk
    newButtons(s);
    const q = T(s, 'Gönderim, şablon veya ID ara')[0];
    if (q) editable(q, { placeholder: true, label: 'Gönderim, şablon veya ID ara' });
    // içerik başlığındaki gezinti yolu
    N(s, 'Başlık').forEach(b => {
      T(b, 'Anasayfa').forEach(e => on(e, () => go('#/'), 'Anasayfa'));
      const sms = T(b, 'SMS').find(e => e.offsetHeight < 24);
      if (sms) on(sms, () => go('#/sms'), 'SMS');
    });
  }

  function newButtons(s) {
    T(s, /^Yeni [gG]önderim( Oluştur)?$/).forEach(e => {
      const b = up(e, x => x.dataset && x.dataset.n === 'CTA · Yeni gönderim', 4);
      if (!b) return;
      const inTop = !!up(b, x => x.dataset && x.dataset.n === 'Topbar', 6);
      if (inTop) { on(b, () => togglePop('ch', b), 'Yeni gönderim: kanal seç'); b.setAttribute('aria-haspopup', 'menu'); }
      else on(b, () => { resetWizard(); go('#/yeni/1'); }, 'Yeni gönderim');
    });
    // bildirim zili: üst çubukta metinsiz, ikonlu küçük buton
    const top = N(s, 'Topbar')[0];
    if (top) {
      N(top, 'CTA · Yeni gönderim').filter(b => !txt(b) && b.offsetWidth < 60 && (b.classList.contains('v') || b.querySelector('.v'))).forEach(bell => {
        on(bell, () => togglePop('nt', bell), 'Bildirimler'); bell.setAttribute('aria-haspopup', 'dialog'); bell.dataset.bell = '1';
      });
      badge(s);
    }
  }

  // ---------- üst çubuk açılır panelleri ----------
  const ICONS = {};
  load('2102_13519').then(h => {
    const t = document.createElement('template'); t.innerHTML = h;
    // Anasayfa kanal kartlarının başlığının yanındaki logo
    const heads = [...t.content.querySelectorAll('[data-n="Section"] [data-n="Heading 3"]')];
    [['sms', 'SMS'], ['edevlet', 'e-Devlet'], ['dvd', 'Dijital Vergi Dairesi']].forEach(([k, name]) => {
      const h = heads.find(x => x.textContent.trim() === name);
      const row = h && h.parentElement;
      const icon = row && [...row.children].find(c => c !== h);
      if (icon) ICONS[k] = icon.outerHTML;
    });
  });
  const CHANNELS = [
    { k: 'sms', name: 'SMS', desc: 'Toplu SMS bildirimi oluştur', go: '#/yeni/1' },
    { k: 'edevlet', name: 'e-Devlet', desc: 'Yakında', off: true },
    { k: 'dvd', name: 'Dijital Vergi Dairesi', desc: 'Yakında', off: true }
  ];
  const SVG = {
    e: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.8v3.6M8 10.8h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    s: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="m5.3 8.2 1.8 1.8 3.6-3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    i: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.4v3.8M8 5h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  const NOTIFS = [
    { t: 'e', title: 'Beyanname Hatırlatması', msg: 'Veri tabanına aktarılırken sorun oluştu. Tekrar deneyebilirsiniz.', when: '2 dk önce', to: '#/sms', un: true },
    { t: 'e', title: 'Beyanname Hatırlatması', msg: 'Gönderim sırasında sorun oluştu.', when: '18 dk önce', to: '#/sms/gonderim', un: true },
    { t: 'i', title: 'Yapılandırma Duyurusu', msg: '3. onaya sunuldu, onay bekleniyor.', when: '1 sa önce', to: '#/sms/onay', un: true },
    { t: 's', title: 'Vadesi Geçmiş Borç Bildirimi', msg: 'Test gönderimi tamamlandı.', when: '2 sa önce', to: '#/sms' },
    { t: 's', title: 'Beyanname Hatırlatması', msg: 'Gönderim tamamlandı · 8.395 alıcı', when: 'Dün 10:42', to: '#/sms/son' }
  ];
  function notify(t, title, msg, to) { NOTIFS.unshift({ t, title, msg, when: 'Az önce', to, un: true }); const s = app.firstElementChild; if (s) badge(s); }
  function badge(s) {
    const n = NOTIFS.filter(x => x.un).length;
    s.querySelectorAll('[data-bell]').forEach(bell => {
      let d = bell.querySelector('.badge');
      if (n && !d) { d = document.createElement('span'); d.className = 'badge'; bell.appendChild(d); }
      if (!n && d) d.remove();
      bell.setAttribute('aria-label', n ? `Bildirimler, ${n} okunmamış` : 'Bildirimler');
    });
  }
  let pop = null;
  function closePop() { if (pop) { pop.el.remove(); pop.btn.setAttribute('aria-expanded', 'false'); pop = null; } }
  function togglePop(kind, btn) {
    const same = pop && pop.kind === kind; closePop(); closeMenu();
    if (same) return;
    const bar = up(btn, x => x.dataset && x.dataset.n === 'Topbar', 6) || btn.parentElement;
    const el = document.createElement('div');
    el.className = 'pop ' + kind;
    if (kind === 'ch') {
      el.setAttribute('role', 'menu');
      el.setAttribute('aria-label', 'Gönderim kanalı');
      el.innerHTML = CHANNELS.map((c, i) =>
        `<button class="it" role="menuitem" data-i="${i}"${c.off ? ' aria-disabled="true"' : ''}><span class="ic">${ICONS[c.k] || ''}</span><span><span class="nm">${c.name}</span><span class="ds">${c.desc}</span></span></button>`).join('');
      el.querySelectorAll('.it').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation(); const c = CHANNELS[+b.dataset.i]; if (c.off) return; closePop();
        resetWizard(); S.channel = c.k; save(); go('#/yeni/1');
      }));
    } else {
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Bildirimler');
      const render = () => {
        const un = NOTIFS.filter(x => x.un).length;
        el.innerHTML = `<div class="ph"><b>Bildirimler</b><button class="lnk" ${un ? '' : 'disabled'}>Tümünü okundu işaretle</button></div>` +
          (NOTIFS.length ? `<ul>${NOTIFS.map((n, i) => `<li tabindex="0" data-i="${i}" class="${n.un ? 'un' : ''}"><span class="dot ${n.t}">${SVG[n.t]}</span><span class="tx"><div class="t1">${n.title}</div><div class="t2">${n.msg}</div><div class="t3">SMS · ${n.when}</div></span></li>`).join('')}</ul>` : '<div class="empty">Yeni bildirim yok</div>');
        el.querySelector('.lnk').addEventListener('click', e => { e.stopPropagation(); NOTIFS.forEach(n => { n.un = false; }); render(); badge(app.firstElementChild); });
        el.querySelectorAll('li').forEach(li => {
          const open = e => { e.stopPropagation(); const n = NOTIFS[+li.dataset.i]; n.un = false; closePop(); badge(app.firstElementChild); go(n.to); };
          li.addEventListener('click', open); li.addEventListener('keydown', e => { if (e.key === 'Enter') open(e); });
        });
      };
      render();
    }
    el.addEventListener('click', e => e.stopPropagation());
    bar.style.overflow = 'visible';
    bar.appendChild(el);
    const p = off(btn, bar);
    el.style.top = (p.y + btn.offsetHeight + 8) + 'px';
    el.style.left = Math.max(8, p.x + btn.offsetWidth - el.offsetWidth) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    pop = { kind, el, btn };
    const f = el.querySelector('button.it, li'); if (f) f.focus({ preventScroll: true });
  }

  // ---------- anasayfa ----------
  function home(s) {
    const cards = N(s, 'Section');
    T(s, 'Kanala git').forEach((e, i) => {
      const sec = up(e, x => x.dataset && x.dataset.n === 'Section');
      const isSms = !sec || sec === cards[0];
      if (isSms) on(host(e), () => go('#/sms'), 'SMS kanalına git');
    });
  }

  // ---------- SMS kanalı ----------
  let openMenu = null;
  function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }
  function tab(key) {
    const t = TABS[key] || TABS[''];
    show(t.base, s => {
      if (!key) addSavedRows(s);
      for (const name in TAB_TEXT) T(s, name).forEach(e => on(host(e), () => go('#/sms' + (TAB_TEXT[name] ? '/' + TAB_TEXT[name] : '')), name));
      N(s, /^R\d+Buttons$/).forEach(rb => {
        const row = +/^R(\d+)/.exec(rb.dataset.n)[1];
        const btn = N(rb, 'Single_Button')[0] || rb;
        on(btn, () => toggleMenu(s, rb, row, t), 'İşlem menüsü');
        btn.setAttribute('aria-haspopup', 'menu');
      });
      applyRows(s, key);
    }, 'SMS Kanalı');
  }
  function toggleMenu(s, rb, row, t) {
    const same = openMenu && openMenu.dataset.row == row;
    closeMenu();
    if (same) return;
    const pick = t.menus.find(([, rows]) => rows === '*' || rows.includes(row));
    const m = D.menus[pick[0]];
    const wrap = document.createElement('div');
    wrap.innerHTML = m.html;
    const el = wrap.firstElementChild;
    const p = off(rb, s);
    el.style.left = (p.x + m.dx) + 'px';
    el.style.top = (p.y + m.dy) + 'px';
    el.dataset.row = row;
    el.setAttribute('role', 'menu');
    const retryTab = ['', 'gonderim'].includes(location.hash.split('/')[2] || '');
    if (retryTab) ensureRetry(el);
    else $$(el, '[data-n="<MenuItem>"]').filter(i => txt(i) === 'Tekrar Dene').forEach(i => i.remove());
    el.style.height = 'auto';  // eklenen seçeneklerle menü büyüsün, kesilmesin
    const isErr = isError(s, rb);
    $$(el, '[data-n="<MenuItem>"]').forEach(it => {
      const label = txt(it);
      if (label === 'Tekrar Dene' && !isErr) {
        it.setAttribute('aria-disabled', 'true'); it.style.opacity = '0.4'; it.style.cursor = 'not-allowed';
        it.addEventListener('click', e => e.stopPropagation());
      } else on(it, () => { closeMenu(); menuAction(label, s, rb, row); }, label);
      it.setAttribute('role', 'menuitem');
    });
    s.appendChild(el);
    openMenu = el;
  }
  // İşlem menüsü seçenekleri: tasarımdaki durumlara geçiş
  sessionStorage.removeItem('rows');
  const ROWSTATE = {};
  const NEXT = {
    'İptal Et': () => ['İptal Edildi', 'remove'],
    'Test Gönderimini Başlat': () => ['Test Gönderildi'],
    'Gönder': () => ['Gönderiliyor'],
    'Onaya Gönder': () => ['1. Onaya Sunuldu'],
    'Tekrar Dene': tabKey => [tabKey === 'gonderim' ? 'Gönderiliyor' : 'Kaydedildi']
  };
  function statusCell(s, rb) {
    const row = rb.parentElement, head = N(s, 'TİTLE')[0];
    if (!row || !head) return null;
    const cols = [...head.children], i = cols.findIndex(c => txt(c) === 'Durum');
    const cell = row.children[i];
    return cell ? $$(cell, '.t')[0] : null;
  }
  function colors(s) {
    if (s._colors) return s._colors;
    const ts = $$(N(s, 'Data-Grid')[0] || s, '.t');
    const red = ts.find(t => { const m = getComputedStyle(t).color.match(/\d+/g); return m && +m[0] > 180 && +m[1] < 90; });
    const normal = ts.find(t => /^(Kaydedildi|Gönderime Hazır|Onaya Hazır|Gönderim Tamamlandı|Test Gönderildi)$/.test(txt(t)));
    return (s._colors = { red: red ? getComputedStyle(red).color : '#d92d20', normal: normal ? getComputedStyle(normal).color : '#121a2b' });
  }
  function isError(s, rb) {
    const t = statusCell(s, rb);
    return !!t && getComputedStyle(t).color === colors(s).red;
  }
  // Menüde "Tekrar Dene" yoksa hata menüsündekini "Mesaj Detayı"nın altına ekle
  function ensureRetry(menu) {
    const items = $$(menu, '[data-n="<MenuItem>"]');
    if (items.some(i => txt(i) === 'Tekrar Dene')) return;
    const w = document.createElement('div'); w.innerHTML = D.menus['2102_12368'].html;
    const src = $$(w, '[data-n="<MenuItem>"]').find(i => txt(i) === 'Tekrar Dene');
    if (src && items[0]) items[0].after(src);
  }
  function setStatus(s, rb, text, tone) {
    if (tone === 'remove') { rb.parentElement.style.display = 'none'; return; }
    const t = statusCell(s, rb); if (!t) return;
    t.textContent = text; t.style.color = colors(s)[tone === 'red' ? 'red' : 'normal'];
  }
  function menuAction(label, s, rb, row) {
    const tabKey = (location.hash.split('/')[2] || '');
    if (label === 'Mesaj Detayı') return openDialog();
    if (label === 'Düzenle') { resetWizard(); S.sel = true; save(); return go('#/yeni/1'); }
    if (label === 'Gönderim Zamanı Ekle') { resetWizard(); S.sel = true; save(); return go('#/yeni/2'); }
    const f = NEXT[label]; if (!f) return;
    const [text, tone] = f(tabKey);
    const rowName = (() => { const c = rb.parentElement.children[0]; return c ? txt(c) : 'Bildirim'; })();
    setStatus(s, rb, text, tone);
    notify(tone === 'remove' ? 'i' : 's', rowName, tone === 'remove' ? 'İşlem iptal edildi.' : `Durum güncellendi: ${text}.`, location.hash);
    (ROWSTATE[tabKey] = ROWSTATE[tabKey] || {})[row] = [text, tone || ''];
  }
  function applyRows(s, tabKey) {
    colors(s);  // renkleri, hiçbir hücre değişmeden önce sabitle
    // İptal edilen işlemler listelenmez
    N(s, /^R\d+Buttons$/).forEach(rb => { const t = statusCell(s, rb); if (t && /^İptal Edildi$/.test(txt(t))) rb.parentElement.style.display = 'none'; });
    const st = ROWSTATE[tabKey] || {};
    for (const row in st) { const rb = N(s, 'R' + row + 'Buttons')[0]; if (rb) setStatus(s, rb, st[row][0], st[row][1]); }
  }
  document.addEventListener('click', e => { if (openMenu && !openMenu.contains(e.target)) closeMenu(); if (pop && !pop.el.contains(e.target)) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const p = pop && pop.btn; closeMenu(); closeDialog(); closePop(); if (p) p.focus(); } });

  // ---------- kayıt başarılı ----------
  const SAVED = [];
  function success() {
    show('2113_1496', s => {
      T(s, 'Yeni Bildirim Oluştur').map(e => up(e, x => /^Button - /.test(x.dataset && x.dataset.n || ''), 3)).filter(Boolean)
        .forEach(b => on(b, () => { resetWizard(); go('#/yeni/1'); }, 'Yeni Bildirim Oluştur'));
      T(s, 'Gönderimlere Dön').map(e => up(e, x => /^Button - /.test(x.dataset && x.dataset.n || ''), 3)).filter(Boolean)
        .forEach(b => on(b, () => go('#/sms'), 'Gönderimlere Dön'));
    }, 'İşlem başarılı');
  }
  // Kaydedilen bildirimler Onay Öncesi listesinin başında "Kaydedildi" olarak görünür
  function addSavedRows(s) {
    if (!SAVED.length) return;
    const rows = N(s, /^R\d+Buttons$/).map(rb => rb.parentElement);
    const model = rows.find(r => /Kaydedildi/.test(r.textContent)) || rows[rows.length - 1];
    if (!model) return;
    SAVED.slice().reverse().forEach(name => {
      const row = model.cloneNode(true);
      $$(row, '[data-wired]').forEach(e => e.removeAttribute('data-wired'));
      const nameCell = row.children[0] && $$(row.children[0], '.t')[0];
      if (nameCell) nameCell.textContent = name;
      row.dataset.saved = '1';
      rows[0].before(row);
    });
  }

  // ---------- yeni bildirim sihirbazı ----------
  function wizard(step) {
    if (step > 1 && !(S.mode === 'sabit' || S.sel)) step = 1;
    const P = WIZ[S.mode];
    let id;
    if (step === 1) id = S.mode === 'sabit' ? P[1] : (S.sel ? P['1o'] : P[1]);
    else if (step === 2) id = P[2];
    else if (step === 3) id = S.up3 === 'done' ? P[3] : P['3c'];
    else id = S.up4 === 'done' ? P[4] : P['4c'];
    S.reached = Math.max(S.reached || 1, step); save();
    const R = REF[S.mode];
    const need = new Set([R.stepDone, R.stepDone4, R.stepWait, ...R.stepCur, ...Object.values(R.cards).flatMap(o => Object.values(o))]);
    Promise.all([...need].map(load)).then(htmls => {
      const docs = {}; [...need].forEach((id, i) => { const t = document.createElement('template'); t.innerHTML = htmls[i]; docs[id] = t.content; });
      show(id, s => { rebuildProgress(s, step, docs); wizSetup(s, step); }, 'Yeni Bildirim Oluştur');
    });
  }

  // Adım göstergesi ve özet paneli: ilerlenen adımlar her zaman dolu/tamamlandı görünsün
  const REF = {
    sablon: {
      cards: {
        'Özet · Gönderim': { cur: '2102_4184', done: '2102_6416' },
        'Özet · İçerik': { wait: '2102_4184', cur: '2102_6416', done: '2102_7433' },
        'Özet · Alıcılar': { wait: '2102_4184', curC: '2102_7433', curD: '2102_7817', done: '2102_8815' },
        'Özet · Test Grubu': { wait: '2102_4184', curC: '2102_8429', curD: '2102_8815' }
      },
      stepDone: '2102_8815', stepDone4: '2113_1496', stepWait: '2102_4184', stepCur: ['2102_4184', '2102_6416', '2102_7433', '2102_8815']
    },
    sabit: {
      cards: {
        'Özet · Gönderim': { cur: '2102_7105', done: '2102_9429' },
        'Özet · İçerik': { wait: '2102_7105', cur: '2102_9429', done: '2102_9845' },
        'Özet · Alıcılar': { wait: '2102_7105', curC: '2102_9845', curD: '2102_10224', done: '2102_11217' },
        'Özet · Test Grubu': { wait: '2102_7105', curC: '2102_10836', curD: '2102_11217' }
      },
      stepDone: '2102_11217', stepDone4: '2113_1496', stepWait: '2102_7105', stepCur: ['2102_7105', '2102_9429', '2102_9845', '2102_11217']
    }
  };
  function completed(k) {
    if (k === 1) return S.reached > 1;
    if (k === 2) return S.reached > 2;
    if (k === 3) return S.up3 === 'done';
    return S.up4 === 'done';
  }
  const pick = (doc, sel) => { const e = doc.querySelector(sel); return e ? e.cloneNode(true) : null; };
  function rebuildProgress(s, step, docs) {
    const R = REF[S.mode];
    // özet kartları
    const panel = N(s, /^Bildirim Özeti/)[0];
    const names = ['Özet · Gönderim', 'Özet · İçerik', 'Özet · Alıcılar', 'Özet · Test Grubu'];
    names.forEach((name, i) => {
      const k = i + 1, src = R.cards[name], here = panel && kid(panel, name);
      if (!here) return;
      let id, makeDone = false;
      if (k === step) id = src.cur || (S['up' + k] === 'done' ? src.curD : src.curC);
      else if (completed(k)) { id = src.done || src.curD; makeDone = !src.done; }
      else id = src.wait;
      const doc = docs[id]; if (!doc) return;
      const card = pick(doc, `[data-n^="Bildirim Özeti"] > [data-n="${name}"]`); if (!card) return;
      if (makeDone) {
        // Test Grubu tamamlandı görünümü: "Devam Ediyor" rozeti yerine Düzenle bağlantısı
        const donor = docs[R.cards['Özet · Alıcılar'].done].querySelector('[data-n^="Bildirim Özeti"] > [data-n="Özet · Alıcılar"] > [data-n="Başlık"]');
        const head = kid(card, 'Başlık');
        if (donor && head && head.lastElementChild) head.lastElementChild.replaceWith(donor.lastElementChild.cloneNode(true));
      }
      here.replaceWith(card);
    });
    // adım göstergesi
    const ol = N(s, 'Ordered List')[0];
    if (!ol) return;
    const items = [...ol.children];
    const srcItem = (id, idx) => { const o = docs[id] && docs[id].querySelector('[data-n="Ordered List"]'); return o && o.children[idx] ? o.children[idx].cloneNode(true) : null; };
    for (let k = 1; k <= 4; k++) {
      const idx = (k - 1) * 2;
      let node;
      if (k === step) node = srcItem(R.stepCur[k - 1], idx);
      else if (completed(k)) {
        node = k === 4 ? srcItem(R.stepDone4, idx) : srcItem(R.stepDone, idx);
      } else node = srcItem(R.stepWait, k === 1 ? 0 : idx);
      if (node && items[idx]) items[idx].replaceWith(node);
      if (k < 4 && items[idx + 1]) {
        const line = (completed(k) || k === step) ? srcItem(R.stepDone, idx + 1) : srcItem(R.stepWait, 5);
        if (line) items[idx + 1].replaceWith(line);
      }
    }
  }

  function navButtons(s, step) {
    const next = N(s, 'Button · Devam et')[0] || T(s, 'Kaydet').map(host)[0];
    const back = N(s, 'Button · Geri')[0];
    if (back) on(back, () => go('#/yeni/' + Math.max(1, step - 1)), 'Geri');
    if (!next) return;
    const isSave = T(next, 'Kaydet').length > 0;
    const blocked = (step === 3 && S.up3 !== 'done') || (step === 4 && S.up4 !== 'done');
    if (blocked) { next.setAttribute('aria-disabled', 'true'); return; }
    on(next, () => {
      if (isSave) {
        SAVED.unshift(S.baslik != null ? S.baslik : DEF[S.mode].baslik);
        notify('s', SAVED[0], 'Bildirim kaydedildi. Onay Öncesi listesinde görünür.', '#/sms');
        resetWizard(); go('#/yeni/tamam'); return;
      }
      if (step === 1 && S.mode === 'sablon' && !S.sel) { S.sel = true; save(); wizard(1); return; }
      go('#/yeni/' + (step + 1));
    }, isSave ? 'Kaydet' : 'İleri');
  }

  function wizSetup(s, step) {
    navButtons(s, step);
    // adım göstergesi: tamamlanan adımlara dön
    const ol = N(s, 'Ordered List')[0];
    if (ol) N(ol, 'Item').filter(it => it.parentElement === ol).forEach((it, i) => {
      if (i + 1 < step) on(it, () => go('#/yeni/' + (i + 1)), (i + 1) + '. adıma dön');
    });
    // özet paneli "Düzenle" bağlantıları
    const order = ['Özet · Gönderim', 'Özet · İçerik', 'Özet · Alıcılar', 'Özet · Test'];
    order.forEach((n, i) => N(s, n).forEach(card => T(card, 'Düzenle').forEach(e => on(host(e), () => go('#/yeni/' + (i + 1)), 'Düzenle'))));
    applyState(s);

    if (step === 1) {
      const sab = T(s, 'Şablondan Gönderim Oluştur')[0], fix = T(s, 'Sabit Metinli Gönderim Oluştur')[0];
      const radio = e => up(e, x => /^Frame 1475[45]$/.test(x.dataset && x.dataset.n || ''), 4) || host(e);
      if (sab) on(radio(sab), () => { S.mode = 'sablon'; save(); wizard(1); }, 'Şablondan Gönderim Oluştur');
      if (fix) on(radio(fix), () => { S.mode = 'sabit'; save(); wizard(1); }, 'Sabit Metinli Gönderim Oluştur');
      const sel = T(s, /^(Şablon seçiniz|Beyanname Hatırlatması \(#SBL-SMS-012\))$/)[0];
      if (sel && S.mode === 'sablon') on(up(sel, x => x.dataset.n === 'Input', 3) || host(sel), () => { S.sel = true; save(); wizard(1); }, 'Şablon seç');
      templatePicker(s);
    }
    if (step === 2) contentStep(s);
    if (step === 3 || step === 4) uploadStep(s, step);
  }

  // Şablon listesi: tek seçim (satır başında seçim düğmesi), Detay penceresinden de seçilebilir
  function templatePicker(s) {
    const list = N(s, 'Şablon listesi')[0]; if (!list) return;
    const rows = $$(list, '[data-n="row1"]');
    if (!rows.length) return;
    const on_ = N(s, 'Frame 14754')[0], off_ = N(s, 'Frame 14755')[0];
    const radioOn = on_ && on_.firstElementChild.outerHTML, radioOff = off_ && off_.firstElementChild.outerHTML;
    const cellsOf = row => [...row.children].filter(c => c.classList.contains('b'));
    const titleOf = row => $$(row.children[0], '.t')[0];
    const codeOf = row => txt($$(row.children[1], '.t')[0]);
    const sel = rows.findIndex(r => getComputedStyle(r.children[0]).backgroundColor !== 'rgb(255, 255, 255)');
    const LOOK = {
      on: { bg: getComputedStyle(rows[sel].children[0]).backgroundColor, color: getComputedStyle(titleOf(rows[sel])).color },
      off: { bg: getComputedStyle(rows[(sel + 1) % rows.length].children[0]).backgroundColor, color: getComputedStyle(titleOf(rows[(sel + 1) % rows.length])).color }
    };
    const input = N(s, 'Input').map(i => $$(i, '.t')[0]).find(Boolean);
    list.setAttribute('role', 'radiogroup'); list.setAttribute('aria-label', 'Şablon seçimi (yalnızca bir şablon seçilebilir)');
    rows.forEach((row, i) => {
      const c0 = row.children[0];
      const pl = parseFloat(getComputedStyle(c0).paddingLeft);
      c0.style.paddingLeft = (pl + 32) + 'px';
      const rd = document.createElement('span');
      rd.className = 'tpl-rd'; rd.style.cssText = `position:absolute;left:${pl}px;top:50%;margin-top:-10px;width:20px;height:20px`;
      c0.appendChild(rd);
      row.setAttribute('role', 'radio'); row.setAttribute('aria-label', txt(titleOf(row)));
      on(row, () => pick(i), txt(titleOf(row)));
      row.setAttribute('role', 'radio');
      const det = T(row, 'Detay')[0];
      if (det) {
        const btn = up(det, x => x.dataset.n === 'Single_Button' && x.parentElement.dataset.n === 'Single_Button', 4) || host(det);
        on(btn, () => openDialog(() => pick(i)), txt(titleOf(row)) + ' şablon detayı');
      }
    });
    function pick(i) {
      rows.forEach((row, j) => {
        const L = j === i ? LOOK.on : LOOK.off;
        cellsOf(row).forEach(c => { c.style.background = L.bg; });
        titleOf(row).style.color = L.color;
        row.querySelector('.tpl-rd').innerHTML = (j === i ? radioOn : radioOff).replace(/^<div class="[^"]*"/, '<div class="b" ').replace(/style="[^"]*"/, 'style="width:20px;height:20px;position:relative"');
        row.setAttribute('aria-checked', j === i);
      });
      const name = txt(titleOf(rows[i]));
      if (input) input.textContent = `${name} (${codeOf(rows[i])})`;
      if (S.tpl !== i) { S.tpl = i; if (!S.baslikEdited) S.baslik = name; }
      S.sel = true; save();
    }
    pick(S.tpl != null ? S.tpl : sel);
  }

  // Kullanıcının girdiği değerleri tüm adımlardaki özet/alanlara uygula
  const DEF = {
    sablon: { baslik: 'Beyanname Hatırlatması', aciklama: 'Aralık dönemi KDV mükelleflerine son gün uyarısı' },
    sabit: { baslik: 'Beyanname Son Gün Hatırlatması', aciklama: 'Aralık dönemi KDV mükelleflerine son gün uyarısı', icerik: "Sayın mükellefimiz, 2026 yılı beyannamenizin son verilme tarihi 31.12.2026'dır. Detaylı bilgi için dijital.gib.gov.tr adresini ziyaret ediniz. GİB" }
  };
  function applyState(s) {
    const d = DEF[S.mode];
    const scope = N(s, /^Bildirim Özeti/);
    for (const k of ['baslik', 'aciklama', 'icerik']) {
      if (S[k] == null || !d[k]) continue;
      scope.forEach(sc => T(sc, d[k]).forEach(e => { e.textContent = S[k]; }));
    }
    if (S.tarih || S.saat) scope.forEach(sc => T(sc, /^26 Aralık 2026 Cuma 10:00$/).forEach(e => { e.textContent = when().long; }));
    const SRC = ['Excel Dosyası', 'DWH Tablosu', 'Postgre Tablosu'];
    N(s, 'Özet · Alıcılar').forEach(card => T(card, 'Excel Dosyası').forEach(x => { x.textContent = SRC[S.src3 || 0]; }));
    N(s, 'Özet · Test Grubu').forEach(card => T(card, 'Excel Dosyası').forEach(x => { x.textContent = SRC[S.src4 || 0]; }));
  }

  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function when() {
    const t0 = S.saat || '10:00';
    // Tarih değiştirilmediyse tasarımdaki ifadeyi koru
    if (!S.tarih) return { short: '26.12.2026, Cuma', long: `26 Aralık 2026 Cuma ${t0}`, days: 18 };
    const [y, m, d] = (S.tarih || '2026-12-26').split('-').map(Number);
    const t = S.saat || '10:00';
    const dt = new Date(y, m - 1, d);
    const days = Math.round((dt - new Date(2026, 11, 8)) / 864e5);
    return {
      short: `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}, ${GUN[dt.getDay()]}`,
      long: `${d} ${AY[m - 1]} ${y} ${GUN[dt.getDay()]} ${t}`,
      days
    };
  }

  function contentStep(s) {
    const d = DEF[S.mode];
    const field = (val, key, area) => {
      const e = T(s, val).find(x => up(x, y => y.dataset && y.dataset.n === 'Options', 2));
      if (!e) return null;
      if (S[key] != null) e.textContent = S[key];
      const f = editable(e, { area, label: key });
      f.addEventListener('input', () => {
        S[key] = f.value; if (key === 'baslik') S.baslikEdited = true; save();
        N(s, /^Bildirim Özeti/).forEach(sc => { const tgt = sc.querySelector(`[data-sync="${key}"]`); if (tgt) tgt.textContent = f.value; });
        if (key === 'icerik') counter(f.value);
      });
      N(s, /^Bildirim Özeti/).forEach(sc => T(sc, S[key] != null ? S[key] : val).forEach(t => { t.dataset.sync = key; }));
      return f;
    };
    field(d.baslik, 'baslik');
    field(d.aciklama, 'aciklama');
    const cnt = T(s, /^\d+ \/ 160 Karakter$/)[0];
    function counter(v) { if (cnt) cnt.textContent = `${v.length} / 160 Karakter`; const sm = T(s, /^\d SMS$/)[0]; if (sm) sm.textContent = `${Math.max(1, Math.ceil(v.length / 160))} SMS`; }
    if (S.mode === 'sabit') { const f = field(d.icerik, 'icerik', true); if (f && S.icerik != null) counter(S.icerik); }

    // açılır seçimler: yerel seçim listesi görünmez katman olarak
    const select = (cur, key, opts) => {
      const e = T(s, cur)[0]; if (!e) return;
      const box = up(e, y => y.dataset && y.dataset.n === 'Options', 2); if (!box) return;
      if (S[key]) e.textContent = S[key];
      const sel = document.createElement('select');
      sel.className = 'pick'; sel.setAttribute('aria-label', key);
      opts.forEach(o => sel.add(new Option(o, o, false, o === (S[key] || cur))));
      sel.addEventListener('change', () => { S[key] = sel.value; save(); e.textContent = sel.value; refreshWhen(); });
      box.appendChild(sel);
    };
    select('TurkTelekom', 'operator', ['TurkTelekom', 'Turkcell', 'Vodafone']);
    select('10:00', 'saat', ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00']);
    const te = T(s, /^\d\d\.\d\d\.\d{4}, \S+$/)[0];
    if (te) {
      const box = up(te, y => y.dataset && y.dataset.n === 'Options', 2);
      const inp = document.createElement('input');
      inp.type = 'date'; inp.className = 'pick'; inp.setAttribute('aria-label', 'Tarih');
      inp.value = S.tarih || '2026-12-26'; inp.min = '2026-12-09';
      inp.addEventListener('click', () => { try { inp.showPicker(); } catch (_) { } });
      inp.addEventListener('change', () => { if (inp.value) { S.tarih = inp.value; save(); refreshWhen(); } });
      box.appendChild(inp);
    }
    const note = T(s, /gün sonra gönderilecek$/)[0];
    function refreshWhen() {
      const w = when();
      if (te) te.textContent = w.short;
      if (note) note.textContent = `${w.long.replace(/ (\d\d:\d\d)$/, ' $1')}, ${w.days} gün sonra gönderilecek`;
      N(s, /^Bildirim Özeti/).forEach(sc => T(sc, /^\d+ \S+ \d{4} \S+ \d\d:\d\d$/).forEach(x => { x.textContent = w.long; }));
    }
    if (S.tarih || S.saat) refreshWhen();
  }

  function uploadStep(s, step) {
    const k = step === 3 ? 'up3' : 'up4';
    const SRC = ['Excel Dosyası', 'DWH Tablosu', 'Postgre Tablosu'];
    N(s, 'Özet · Alıcılar').forEach(card => T(card, 'Excel Dosyası').forEach(x => { x.textContent = SRC[S.src3 || 0]; }));
    N(s, 'Özet · Test Grubu').forEach(card => T(card, 'Excel Dosyası').forEach(x => { x.textContent = SRC[S.src4 || 0]; }));
    if (S[k] === 'done') {
      // dosya kartındaki Değiştir / kaldır
      N(s, 'Dosya').filter(c => !up(c, x => /^Bildirim Özeti/.test(x.dataset && x.dataset.n || ''), 6)).forEach(card => {
        T(card, 'Değiştir').forEach(e => on(host(e), () => { S[k] = 'empty'; save(); wizard(step); }, 'Dosyayı değiştir'));
        const x = [...card.querySelectorAll('.v')].pop();
        if (x) on(x, () => { S[k] = 'empty'; save(); wizard(step); }, 'Dosyayı kaldır');
      });
      return;
    }
    sourceTabs(s, step);
    const prog = N(s, 'Kontrol durumu')[0];
    const zone = N(s, 'Yükleme alanı')[0];
    if (prog) prog.style.display = 'none';
    if (!zone) return;
    const start = () => {
      if (S[k] === 'check') return;
      S[k] = 'check';
      prog.style.display = 'flex';
      const bar = N(prog, 'Rectangle')[0], pct = T(prog, /^%\d+/)[0], spin = N(prog, 'icon/load')[0];
      if (spin) spin.classList.add('spin');
      const total = step === 3 ? 2600 : 2000, t0 = performance.now();
      const full = bar ? bar.parentElement.offsetWidth : 0;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / total);
        if (bar) bar.style.width = (full * p) + 'px';
        if (pct) pct.textContent = `%${Math.round(p * 100)}, yaklaşık ${Math.max(1, Math.ceil((1 - p) * (step === 3 ? 20 : 2)))} sn`;
        if (p < 1) requestAnimationFrame(tick);
        else { S[k] = 'done'; save(); setTimeout(() => wizard(step), 250); }
      })(t0);
    };
    on(zone, start, 'Excel dosyası seç');
    zone.addEventListener('dragover', e => { e.preventDefault(); });
    zone.addEventListener('drop', e => { e.preventDefault(); start(); });
  }

  // Alıcı / test kaynağı sekmeleri: Excel Dosyası, DWH Tablosu, Postgre Tablosu
  function sourceTabs(s, step) {
    const key = step === 3 ? 'src3' : 'src4';
    const box = N(s, 'Sekmeler')[0]; if (!box) return;
    const tabs = [...box.children].filter(c => c.dataset.n === 'Sekme');
    if (tabs.length < 2) return;
    const look = t => {
      const cs = getComputedStyle(t), tx = $$(t, '.t')[0], st = t.querySelector('[stroke]:not([stroke="none"])');
      return { bg: cs.background, sh: cs.boxShadow, color: tx && getComputedStyle(tx).color, weight: tx && getComputedStyle(tx).fontWeight, stroke: st && st.getAttribute('stroke') };
    };
    const on_ = look(tabs[0]), off_ = look(tabs[1]);
    const paint = (t, L) => {
      t.style.background = L.bg; t.style.boxShadow = L.sh;
      $$(t, '.t').forEach(x => { x.style.color = L.color; x.style.fontWeight = L.weight; });
      if (L.stroke) t.querySelectorAll('[stroke]:not([stroke="none"])').forEach(p => p.setAttribute('stroke', L.stroke));
    };
    const label = t => txt($$(t, '.t')[0]);
    const summary = name => N(s, step === 3 ? 'Özet · Alıcılar' : 'Özet · Test Grubu').forEach(card =>
      T(card, /^(Excel Dosyası|DWH Tablosu|Postgre Tablosu)$/).forEach(x => { x.textContent = name; }));
    const select = i => {
      tabs.forEach((t, j) => { paint(t, j === i ? on_ : off_); t.setAttribute('aria-selected', j === i); });
      S[key] = i; save(); summary(label(tabs[i]));
    };
    box.setAttribute('role', 'tablist');
    tabs.forEach((t, i) => { on(t, () => select(i), label(t)); t.setAttribute('role', 'tab'); });
    select(S[key] || 0);
  }

  // ---------- şablon detay penceresi ----------
  function openDialog(onPick) {
    if (typeof onPick !== 'function') onPick = null;
    ov.querySelector('.dim').style.background = D.dialog.dim;
    const box = ov.querySelector('.box');
    box.innerHTML = D.dialog.html;
    ov.classList.add('on');
    sizeDialog();
    const dl = box.firstElementChild;
    $$(dl, '.t').filter(e => /bilgisi girin$/.test(txt(e))).forEach(e => editable(e, { placeholder: true }));
    T(dl, 'Kapat').forEach(e => on(host(e), closeDialog, 'Kapat'));
    T(dl, 'Bu Şablonu Seç').forEach(e => on(host(e), () => { closeDialog(); S.sel = true; save(); if (onPick) onPick(); }, 'Bu Şablonu Seç'));
    const head = N(dl, 'Container')[0];
    if (head) { const x = [...head.querySelectorAll('.v')].pop(); if (x) on(x, closeDialog, 'Kapat'); }
    ov.querySelector('.dim').onclick = closeDialog;
    const f = dl.querySelector('.go'); if (f) f.focus();
  }
  function sizeDialog() {
    const box = ov.querySelector('.box'); const dl = box.firstElementChild; if (!dl) return;
    box.style.cssText = `position:absolute;top:0;right:0;width:${D.dialog.w}px;height:${Math.ceil(window.innerHeight / Z)}px;transform:scale(${Z});transform-origin:100% 0`;
    dl.style.height = '100%';
    const mid = [...dl.children].filter(c => c.dataset.n === 'Container')[1];
    if (mid) mid.style.overflowY = 'auto';
  }
  function closeDialog() { if (ov.classList.contains('on')) { ov.classList.remove('on'); ov.querySelector('.box').innerHTML = ''; } }

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', fit);
  window.addEventListener('scroll', () => { const s = app.querySelector('.screen'); if (s) sizeSummary(s); }, { passive: true });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(route);
  // diğer ekranları arka planda hazırla
  setTimeout(() => Object.keys(D.meta).forEach(load), 1200);
})();
