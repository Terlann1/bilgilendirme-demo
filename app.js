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
      if (c.dataset.n === 'Main' && /flex-direction:\s*column/.test(c.getAttribute('style')) && /(^|;)\s*height:/.test(c.getAttribute('style'))) c.style.height = h + 'px';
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

  // ---------- Destek talepleri ----------
  // Liste: SMS kanal ekranının iskeleti; Yeni talep ve talep detayı: sihirbaz ekranının iskeleti (form + sabit özet paneli + alt çubuk)
  const DT_CSS = `
.dt-card{background:#fff;border-radius:16px;box-shadow:inset 0 0 0 1px #ebebee,0 8px 24px rgba(17,20,24,.06);padding:32px 40px 40px;display:flex;flex-direction:column;gap:16px;align-self:stretch}
.dt-tabs{display:flex;align-items:flex-end;border-bottom:1px solid #ddd;gap:8px}
.dt-tab{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;padding:12px 12px 13px;font:700 18px/27px 'Roboto Flex',sans-serif;letter-spacing:.36px;color:#3c3c3c;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.dt-tab:focus-visible{outline:2px solid #2752a9;outline-offset:-2px;border-radius:4px}
.dt-tab.on{color:#2752a9;border-bottom-color:#2752a9}
.dt-cnt{font:700 16px/24px 'Roboto Flex',sans-serif;letter-spacing:.4px;padding:0 8px;border-radius:999px;background:#f6f6f6}
.dt-tab.on .dt-cnt{background:#e6f3ff}
.dt-tools{margin-left:auto;padding-bottom:10px}
.dt-search{display:flex;align-items:center;gap:8px;height:40px;width:320px;padding:0 12px;border:1px solid #d9dee7;border-radius:8px;background:#fff;color:#8a94a6}
.dt-search:focus-within{border-color:#2752a9;box-shadow:0 0 0 3px rgba(39,82,169,.12)}
.dt-search input{all:unset;flex:1;font:500 14px/17px Inter,sans-serif;color:#121a2b}
.dt-search input::placeholder{color:#8a94a6}
.dt-grid{border:1px solid #ebebee;border-radius:8px;overflow:hidden}
.dt-grid table{width:100%;border-collapse:collapse;table-layout:fixed}
.dt-grid th{background:#ebf2ff;height:42px;font:700 14px/20px 'Roboto Flex',sans-serif;letter-spacing:.46px;color:#3561b9;border-right:1px solid #dadada;border-bottom:1px solid #dadada;padding:0 16px;text-align:center}
.dt-grid td{height:64px;font:400 14px/20px 'Roboto Flex',sans-serif;letter-spacing:.46px;color:#121a2b;border-right:1px solid #ebebee;border-bottom:1px solid #ebebee;padding:10px 16px;text-align:center}
.dt-grid th:last-child,.dt-grid td:last-child{border-right:0}
.dt-grid tbody tr{cursor:pointer}
.dt-grid tbody tr:hover td{background:#f8faff}
.dt-grid td.l,.dt-grid th.l{text-align:left}
.dt-konu{font-weight:600;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-sub{display:block;font-size:13px;color:#5f6b7e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 10px 3px;border-radius:999px;font:500 13px/20px Poppins,sans-serif;white-space:nowrap}
.dt-pri{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dt-pri i{width:8px;height:8px;border-radius:50%;display:inline-block}
.dt-btn{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:36px;padding:0 16px;border-radius:6px;background:#3561b9;color:#fff;font:700 14px/20px 'Roboto Flex',sans-serif;letter-spacing:.46px;white-space:nowrap}
.dt-btn:hover{background:#2752a9}.dt-btn:focus-visible{outline:2px solid #2752a9;outline-offset:2px}
.dt-foot{background:#ebf2ff;height:46px;display:flex;align-items:center;padding:0 12px;font:500 14px/20px 'Roboto Flex',sans-serif;letter-spacing:.46px;color:#3c3c3c}
.dt-foot b{color:#2752a9;font-weight:600;margin:0 4px}
.dt-empty{padding:48px 16px;text-align:center;font:500 14px/20px Inter,sans-serif;color:#5f6b7e}
.dt-empty svg{display:block;margin:0 auto 10px;color:#9fb0cf}
.dt-fc{background:#fff;border-radius:16px;box-shadow:inset 0 0 0 1px #e3e9ee,0 8px 24px rgba(17,20,24,.06);align-self:stretch;display:flex;flex-direction:column}
.dt-fc>header{height:72px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 24px;border-bottom:1px solid #e3e9ee}
.dt-fc>header h3{font:600 18px/22px Inter,sans-serif;color:#153678;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-fc>header .dt-meta{font:500 13px/16px Inter,sans-serif;color:#5f6b7e;white-space:nowrap}
.dt-fb{padding:24px;display:grid;grid-template-columns:1fr 1fr;gap:20px 16px}
.dt-f{display:flex;flex-direction:column;gap:8px;min-width:0}
.dt-f.w{grid-column:1/-1}
.dt-f>label,.dt-lab{font:600 16px/24px Poppins,sans-serif;color:#24414a}
.dt-f>label .req{color:#d32f2f;margin-left:2px}
.dt-in{all:unset;box-sizing:border-box;height:44px;width:100%;padding:0 16px;border:1px solid #d9dee7;border-radius:8px;background:#fff;font:500 16px/19px Inter,sans-serif;color:#121a2b}
.dt-in::placeholder{color:#8a94a6;font-weight:400}
select.dt-in{display:block;line-height:42px;appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:44px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none'%3E%3Cpath d='m4 6 4 4 4-4' stroke='%23121a2b' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 16px center}
select.dt-in.ph{color:#8a94a6;font-weight:400}
textarea.dt-in{height:auto;min-height:150px;padding:14px 16px;line-height:24px;white-space:pre-wrap;resize:vertical}
.dt-in:focus{border-color:#2752a9;box-shadow:0 0 0 3px rgba(39,82,169,.12)}
.dt-in.err{border-color:#d32f2f;box-shadow:0 0 0 3px rgba(211,47,47,.10)}
.dt-msg-err{font:500 13px/16px Inter,sans-serif;color:#d32f2f;display:none}
.dt-f.bad .dt-msg-err{display:block}
.dt-hint{display:flex;justify-content:space-between;font:500 13px/16px Inter,sans-serif;color:#5f6b7e}
.dt-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.dt-seg button{all:unset;cursor:pointer;height:44px;box-sizing:border-box;border:1px solid #d9dee7;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:8px;font:500 15px/18px Inter,sans-serif;color:#121a2b;background:#fff}
.dt-seg button[aria-checked=true]{border-color:#2752a9;background:#ebf2ff;color:#2752a9;font-weight:600}
.dt-seg button:focus-visible{outline:2px solid #2752a9;outline-offset:2px}
.dt-seg i{width:8px;height:8px;border-radius:50%}
.dt-dz{all:unset;box-sizing:border-box;cursor:pointer;grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 16px;border:1.5px dashed #a9bdf0;border-radius:12px;background:#f8f9fc;text-align:center}
.dt-dz:hover{background:#f2f6ff}.dt-dz:focus-visible{outline:2px solid #2752a9;outline-offset:2px}
.dt-dz .ic{width:48px;height:48px;border-radius:50%;background:#dde7fb;display:flex;align-items:center;justify-content:center;color:#2752a9}
.dt-dz b{font:600 16px/24px Inter,sans-serif;color:#121a2b}.dt-dz b span{color:#2752a9}
.dt-dz small{font:400 13px/16px Inter,sans-serif;color:#5f6b7e}
.dt-files{grid-column:1/-1;display:flex;flex-direction:column;gap:8px}
.dt-file{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid #e3e9ee;border-radius:10px;background:#fff}
.dt-file .fi{width:36px;height:36px;border-radius:8px;background:#e6eefc;color:#2752a9;display:flex;align-items:center;justify-content:center;flex:none}
.dt-file .nm{font:600 14px/17px Inter,sans-serif;color:#121a2b}
.dt-file .sz{font:500 12px/15px Inter,sans-serif;color:#5f6b7e}
.dt-file .x{all:unset;cursor:pointer;margin-left:auto;width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#5f6b7e}
.dt-file .x:hover{background:#f1f4f8}
.dt-file.auto{background:#f6f9ff;border-style:dashed;border-color:#c5d5f5}
.dt-sc{background:#f6f8fa;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:14px;align-self:stretch;flex:none}
.dt-sc.cur{background:#f0f5ff}
.dt-sc h4{font:600 15px/23px Poppins,sans-serif;color:#0f2a33;display:flex;justify-content:space-between;align-items:center;gap:8px}
.dt-sc dl{display:flex;flex-direction:column;gap:12px}
.dt-sc dt{font:500 12px/15px Inter,sans-serif;color:#5f6b7e;margin-bottom:3px}
.dt-sc dd{font:600 14px/18px Inter,sans-serif;color:#121a2b;overflow-wrap:anywhere}
.dt-sc dd.mut{color:#8a94a6;font-weight:500}
.dt-sc p{font:500 13px/19px Inter,sans-serif;color:#5f6b7e}
.dt-lnk{all:unset;cursor:pointer;font:600 12px/15px Inter,sans-serif;color:#2850a1;display:inline-flex;align-items:center;gap:4px}
.dt-lnk:hover{text-decoration:underline}.dt-lnk:focus-visible{outline:2px solid #2752a9;outline-offset:2px;border-radius:2px}
.dt-thread{padding:24px;display:flex;flex-direction:column;gap:20px}
.dt-m{display:flex;gap:12px;align-items:flex-start}
.dt-m .av{width:36px;height:36px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:600 13px/16px Inter,sans-serif;background:#eef1f5;color:#2b3446}
.dt-m.gib .av{background:#2752a9;color:#fff;font-size:11px}
.dt-m .bd{flex:1;min-width:0;border:1px solid #e3e9ee;border-radius:12px;padding:14px 16px;background:#fff;display:flex;flex-direction:column;gap:8px}
.dt-m.me .bd{background:#f6f9ff;border-color:#dbe6fb}
.dt-m .mh{display:flex;align-items:center;gap:8px;font:500 12px/15px Inter,sans-serif;color:#5f6b7e}
.dt-m .mh b{font:600 14px/17px Inter,sans-serif;color:#121a2b}
.dt-m .mh .rl{padding:1px 8px;border-radius:999px;background:#deeaff;color:#2752a9;font-weight:600}
.dt-m .mh time{margin-left:auto}
.dt-m p{font:400 15px/23px Inter,sans-serif;color:#121a2b;white-space:pre-wrap;overflow-wrap:anywhere}
.dt-m .fl{display:flex;flex-wrap:wrap;gap:8px}
.dt-m .fl span{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:6px;background:#fff;border:1px solid #e3e9ee;font:500 13px/16px Inter,sans-serif;color:#2752a9}
.dt-sys{display:flex;align-items:center;gap:12px;font:500 12px/15px Inter,sans-serif;color:#5f6b7e}
.dt-sys:before,.dt-sys:after{content:"";flex:1;height:1px;background:#e3e9ee}
.dt-typing .bd{flex:none;flex-direction:row;align-items:center;gap:4px;padding:12px 16px}
.dt-typing i{width:6px;height:6px;border-radius:50%;background:#9fb0cf;animation:dtb 1s infinite}
.dt-typing i:nth-child(2){animation-delay:.15s}.dt-typing i:nth-child(3){animation-delay:.3s}
@keyframes dtb{0%,80%,100%{opacity:.3}40%{opacity:1}}
.dt-comp{padding:24px;display:flex;flex-direction:column;gap:12px}
.dt-comp .row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.dt-pbtn{all:unset;cursor:pointer;height:40px;padding:0 24px;border-radius:8px;background:#2752a9;color:#fff;font:600 14px/17px Inter,sans-serif;display:inline-flex;align-items:center;gap:8px;margin-left:auto}
.dt-pbtn:hover{background:#1f4690}.dt-pbtn:focus-visible{outline:2px solid #2752a9;outline-offset:2px}
.dt-pbtn[aria-disabled=true]{opacity:.45;cursor:not-allowed}
.dt-closed{padding:20px 24px;display:flex;align-items:center;gap:12px;font:500 14px/20px Inter,sans-serif;color:#5f6b7e}
.dt-toast{position:fixed;top:20px;right:20px;z-index:90;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:10px;background:#0f2a33;color:#fff;font:500 14px/18px Inter,sans-serif;box-shadow:0 8px 24px rgba(17,20,24,.18);opacity:0;transform:translateY(-8px);transition:.2s}
.dt-toast.on{opacity:1;transform:none}
.dt-toast svg{color:#5fd39a;flex:none}
`;
  (function () { const st = document.createElement('style'); st.textContent = DT_CSS; document.head.appendChild(st); })();

  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DT_ICON = {
    head: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2z"/><path d="M20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2z"/><path d="M17 18v.5a2.5 2.5 0 0 1-2.5 2.5H12"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.6" stroke="currentColor" stroke-width="1.5"/><path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    up: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    file: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    clip: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L15.5 7"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    ok: '<svg width="18" height="18" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="m5.3 8.2 1.8 1.8 3.6-3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    inbox: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/></svg>'
  };
  const DT_STATUS = {
    'Alındı': ['#2752a9', '#deeaff'],
    'İnceleniyor': ['#9a5b00', '#fff2d9'],
    'Yanıtınız Bekleniyor': ['#c62828', '#fdeaea'],
    'Çözüldü': ['#18794e', '#e2f5ea'],
    'Kapatıldı': ['#5f6b7e', '#eef1f5']
  };
  const DT_OPEN = ['Alındı', 'İnceleniyor', 'Yanıtınız Bekleniyor'];
  const DT_PRI = { 'Düşük': '#8a94a6', 'Normal': '#2752a9', 'Yüksek': '#e8590c', 'Acil': '#c62828' };
  const DT_SLA = { 'Düşük': '3 iş günü', 'Normal': '1 iş günü', 'Yüksek': '4 saat', 'Acil': '1 saat' };
  const DT_KAT = ['Gönderim hatası', 'Veri aktarım hatası', 'Şablon talebi', 'Alıcı listesi', 'Onay süreci', 'Erişim ve yetki', 'Diğer'];
  const GONDERIMLER = [
    { ad: 'Beyanname Hatırlatması', kod: '#SBL-SMS-012', durum: 'Veri tabanına aktarılırken sorun oluştu', yer: 'Onay Öncesi', to: '#/sms', err: true },
    { ad: 'Beyanname Hatırlatması', kod: '#SBL-SMS-012', durum: 'Gönderim sırasında sorun oluştu', yer: 'Gönderim İşlemi', to: '#/sms/gonderim', err: true },
    { ad: 'Vadesi Geçmiş Borç Bildirimi', kod: '#SBL-SMS-009', durum: 'Test Gönderildi', yer: 'Onay Öncesi', to: '#/sms' },
    { ad: 'Ödeme Son Gün Hatırlatması', kod: '#SBL-SMS-007', durum: 'Test Bekleniyor', yer: 'Onay Öncesi', to: '#/sms' },
    { ad: 'Yapılandırma Duyurusu', kod: '#SBL-SMS-004', durum: '3. Onaya Sunuldu', yer: 'Onay İşlemi', to: '#/sms/onay' },
    { ad: 'KDV Beyan Hatırlatması', kod: '#SBL-SMS-015', durum: 'Kaydedildi', yer: 'Onay Öncesi', to: '#/sms' },
    { ad: 'e-Tebligat Bilgilendirme', kod: '#SBL-SMS-018', durum: 'Kaydedildi', yer: 'Onay Öncesi', to: '#/sms' }
  ];
  const ME = { ad: 'Ahmet Demir', kisa: 'AD' };
  const DT_SEED = [
    { no: 'DT-2026-0148', konu: 'Beyanname Hatırlatması veri tabanına aktarılamıyor', kat: 'Veri aktarım hatası', pri: 'Yüksek', g: 0, durum: 'Yanıtınız Bekleniyor', acilis: '21.12.2026 09:14', son: '21.12.2026 15:42',
      msgs: [
        { who: 'me', at: '21.12.2026 09:14', text: 'Onay öncesi aşamadaki "Beyanname Hatırlatması" gönderimini kaydederken "Veri tabanına aktarılırken sorun oluştu" hatası alıyoruz. Tekrar Dene ile iki kez denedik, sonuç değişmedi.', files: ['hata_ekrani.png'] },
        { sys: 'Talep alındı ve 2. Seviye Destek ekibine atandı', at: '21.12.2026 09:20' },
        { who: 'gib', name: 'Elif Kaya', at: '21.12.2026 15:42', text: 'Merhaba, kayıtları inceledik. Alıcı dosyasındaki 3 satırda T.C. kimlik numarası 10 haneli görünüyor ve aktarım bu satırlarda duruyor. Dosyanın düzeltilmiş halini bu talebe ekleyebilir misiniz?' },
        { sys: 'Durum "Yanıtınız Bekleniyor" olarak güncellendi', at: '21.12.2026 15:42' }
      ] },
    { no: 'DT-2026-0145', konu: 'Şablona {vade_tarihi} değişkeni eklenmesi', kat: 'Şablon talebi', pri: 'Normal', g: 3, durum: 'İnceleniyor', acilis: '19.12.2026 14:30', son: '20.12.2026 10:12',
      msgs: [
        { who: 'me', at: '19.12.2026 14:30', text: '"Ödeme Son Gün Hatırlatması" şablonunda vade tarihini alıcı dosyasından okuyabilmek için {vade_tarihi} değişkenine ihtiyacımız var.' },
        { sys: 'Talep alındı', at: '19.12.2026 14:31' },
        { who: 'gib', name: 'Murat Yıldız', at: '20.12.2026 10:12', text: 'Talebiniz şablon yönetim ekibine iletildi. Değişiklik onaylandığında şablon yeni sürümüyle yayınlanacak.' }
      ] },
    { no: 'DT-2026-0141', konu: 'Test gönderimi bazı numaralara ulaşmadı', kat: 'Gönderim hatası', pri: 'Normal', g: 2, durum: 'Alındı', acilis: '22.12.2026 08:55', son: '22.12.2026 08:55',
      msgs: [
        { who: 'me', at: '22.12.2026 08:55', text: '"Vadesi Geçmiş Borç Bildirimi" test gönderiminde 12 numaradan 2\'sine SMS ulaşmadı. Operatör raporunda bu numaralar "iletildi" görünüyor.', files: ['test_grubu.xlsx'] },
        { sys: 'Talep alındı', at: '22.12.2026 08:55' }
      ] },
    { no: 'DT-2026-0139', konu: 'Alıcı listesinde mükerrer kayıt uyarısı', kat: 'Alıcı listesi', pri: 'Düşük', g: 5, durum: 'Çözüldü', acilis: '15.12.2026 11:02', son: '16.12.2026 09:40',
      msgs: [
        { who: 'me', at: '15.12.2026 11:02', text: 'Aynı vergi numarası iki kez geçtiğinde dosya kontrolü uyarı veriyor. Mükerrer kayıtlar otomatik ayıklanabilir mi?' },
        { sys: 'Talep alındı', at: '15.12.2026 11:03' },
        { who: 'gib', name: 'Elif Kaya', at: '16.12.2026 09:40', text: 'Dosya kontrolünde mükerrer satırlar artık otomatik ayıklanıyor ve kontrol sonucunda ayrıca listeleniyor.' },
        { sys: 'Talep "Çözüldü" olarak kapatıldı', at: '16.12.2026 09:40' }
      ] },
    { no: 'DT-2026-0127', konu: 'Onay yetkisinin yeni kullanıcıya tanımlanması', kat: 'Erişim ve yetki', pri: 'Normal', g: -1, durum: 'Kapatıldı', acilis: '02.12.2026 10:20', son: '03.12.2026 16:05',
      msgs: [
        { who: 'me', at: '02.12.2026 10:20', text: '2. onay yetkisinin Zeynep Arslan kullanıcısına tanımlanmasını rica ederiz.' },
        { sys: 'Talep alındı', at: '02.12.2026 10:21' },
        { who: 'gib', name: 'Murat Yıldız', at: '03.12.2026 15:50', text: 'Yetki tanımlandı. Kullanıcının oturumu yenilemesi yeterli olacaktır.' },
        { sys: 'Talep sizin tarafınızdan kapatıldı', at: '03.12.2026 16:05' }
      ] }
  ];
  const DT_REPLY = {
    'DT-2026-0148': 'Teşekkürler, düzeltilmiş dosya ile aktarımı yeniden başlattık ve kayıt başarıyla tamamlandı. Gönderimi SMS ekranından onaya sunabilirsiniz.',
    'DT-2026-0145': 'Değişken şablonun yeni sürümüne eklendi; yayın onayından sonra şablon seçiminde görünecek.',
    'DT-2026-0141': 'İlgili iki numaranın operatör tarafında taşınma sürecinde olduğu görüldü. Numaralar güncellendi, testi yeniden başlatabilirsiniz.'
  };
  let DT = (() => { try { return JSON.parse(sessionStorage.getItem('destek')) || null; } catch (e) { return null; } })() || JSON.parse(JSON.stringify(DT_SEED));
  const saveDT = () => sessionStorage.setItem('destek', JSON.stringify(DT));
  const findDT = no => DT.find(t => t.no === no);
  const nowStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const shortT = s => { const [d, t] = s.split(' '); return d === nowStr().split(' ')[0] ? 'Bugün ' + t : (s); };
  const badgeHtml = st => { const c = DT_STATUS[st] || DT_STATUS['Alındı']; return `<span class="dt-badge" style="color:${c[0]};background:${c[1]}">${esc(st)}</span>`; };
  const priHtml = p => `<span class="dt-pri"><i style="background:${DT_PRI[p]}"></i>${esc(p)}</span>`;
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'dt-toast'; t.setAttribute('role', 'status');
    t.innerHTML = DT_ICON.ok + `<span>${esc(msg)}</span>`;
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  // Kenar çubuğunda Destek talepleri seçili görünsün
  function navActive(s, name) {
    const navs = N(s, /^Nav · /);
    const cur = navs.find(n => (n.style.background || n.style.backgroundColor) && txt(n) !== name && /rgb|#/.test(n.style.background + n.style.backgroundColor));
    const nx = navs.find(n => txt(n) === name);
    if (!nx || !cur || cur === nx) return;
    const tc = $$(cur, '.t')[0], tn = $$(nx, '.t')[0];
    const pick = e => { const c = getComputedStyle(e); return { fontFamily: c.fontFamily, fontSize: c.fontSize, fontWeight: c.fontWeight, lineHeight: c.lineHeight, color: c.color }; };
    const a = pick(tc), b = pick(tn);
    const col = el => { const p = el.querySelector('svg [stroke]:not([stroke=none]),svg [fill]:not([fill=none])'); return p ? (p.getAttribute('stroke') && p.getAttribute('stroke') !== 'none' ? p.getAttribute('stroke') : p.getAttribute('fill')) : null; };
    const ca = col(cur), cb = col(nx);
    const paint = (el, c) => { if (!c) return; $$(el, 'svg [stroke]').forEach(p => { if (p.getAttribute('stroke') !== 'none') p.setAttribute('stroke', c); }); $$(el, 'svg [fill]').forEach(p => { if (p.getAttribute('fill') !== 'none') p.setAttribute('fill', c); }); };
    const bg = cur.style.background || cur.style.backgroundColor;
    cur.style.background = 'transparent'; nx.style.background = bg;
    Object.assign(tc.style, b); Object.assign(tn.style, a);
    tc.style.width = tn.style.width = 'auto';
    paint(cur, cb); paint(nx, ca);
    nx.setAttribute('aria-current', 'page'); cur.removeAttribute('aria-current');
  }
  // Sayfa başlığı: gezinti yolu, başlık, ikon ve sağdaki buton
  function pageHead(s, crumbs, title, cta) {
    const ct = N(s, 'Content')[0], heads = ct ? [...ct.children].filter(c => c.dataset.n === 'Başlık') : [];
    heads.slice(0, -1).forEach(c => { c.style.display = 'none'; });  // üst çubuğun altındaki kopya başlık
    N(s, 'Başlık').filter(x => T(x, 'Anasayfa').length).forEach(b => pageHead1(b, crumbs, title, cta));
  }
  function pageHead1(b, crumbs, title, cta) {
    const home = T(b, 'Anasayfa')[0], row = home.parentElement;
    const texts = [...row.children].filter(c => c.classList.contains('t'));
    const chev = [...row.children].find(c => !c.classList.contains('t'));
    const tplA = home.cloneNode(true), tplB = texts[texts.length - 1].cloneNode(true), tplC = chev && chev.cloneNode(true);
    row.innerHTML = '';
    crumbs.forEach((c, i) => {
      if (i && tplC) row.appendChild(tplC.cloneNode(true));
      const last = i === crumbs.length - 1, e = (last ? tplB : tplA).cloneNode(true);
      e.textContent = c[0]; e.style.width = 'auto'; e.style.whiteSpace = 'nowrap';
      row.appendChild(e);
      if (!last && c[1]) on(e, () => go(c[1]), c[0]);
    });
    const tt = $$(b, '.t').find(e => parseFloat(getComputedStyle(e).fontSize) >= 24);
    if (tt) {
      tt.textContent = title; tt.style.width = 'auto'; tt.style.whiteSpace = 'nowrap';
      if (!tt.previousElementSibling) {
        // başlığında ikon kutusu olmayan iskelet: liste sayfasındakiyle aynı kutuyu ekle
        const nb = document.createElement('div');
        Object.assign(nb.style, { width: '40px', height: '40px', flex: 'none', borderRadius: '8px', background: '#cad9fb', position: 'relative' });
        nb.innerHTML = '<svg width="40" height="40" style="position:absolute;inset:0"><rect width="40" height="40" rx="8" fill="#cad9fb"/></svg>';
        tt.before(nb); tt.parentElement.style.columnGap = '8px'; tt.parentElement.style.alignItems = 'center';
      }
      const box = tt.previousElementSibling, svg = box && box.querySelector('svg');
      if (svg) {
        // kutunun zemini (ilk dikdörtgen) kalsın, içindeki SMS ikonu kulaklıkla değişsin
        const bg = svg.querySelector('rect');
        [...svg.children].forEach(c => { if (c !== bg && c.tagName.toLowerCase() !== 'defs') c.remove(); });
        const n = document.createElement('span'); n.innerHTML = DT_ICON.head;
        const ns = n.firstChild; ns.setAttribute('width', 22); ns.setAttribute('height', 22);
        Object.assign(ns.style, { color: '#2752a9', position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)' });
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
        box.appendChild(ns);
      }
    }
    const btn = N(b, 'CTA · Yeni gönderim')[0];
    if (btn) {
      if (!cta) { btn.style.visibility = 'hidden'; return; }
      const nb = btn.cloneNode(true); delete nb.dataset.wired; nb.removeAttribute('role'); btn.replaceWith(nb);
      const lt = $$(nb, '.t')[0]; if (lt) { lt.textContent = cta[0]; lt.style.width = 'auto'; }
      nb.style.width = 'auto';
      on(nb, cta[1], cta[0]);
    }
  }
  // Sayfa yüksekliği içeriğe göre
  function regrow(s, els) {
    const sr = s.getBoundingClientRect(), k = s.offsetHeight ? sr.height / s.offsetHeight : 1;
    const bar = N(s, 'Sayfa alt çubuğu')[0];
    let bottom = 0; els.forEach(e => { if (e) bottom = Math.max(bottom, (e.getBoundingClientRect().bottom - sr.top) / k); });
    const need = Math.ceil(bottom + 40 + (bar ? bar.offsetHeight : 0));
    s.dataset.h0 = need;
    return need;
  }

  function destek(arg) {
    if (arg === 'yeni') return show('2102_9429', s => dtNew(s), 'Yeni Destek Talebi');
    if (arg && findDT(arg)) return show('2102_9429', s => dtDetail(s, arg), arg);
    return show('2102_12368', dtList, 'Destek Talepleri');
  }

  // ----- liste -----
  let dtTab = sessionStorage.getItem('dtTab') || 'acik';
  function dtList(s) {
    navActive(s, 'Destek talepleri');
    pageHead(s, [['Anasayfa', '#/'], ['Destek Talepleri']], 'Destek Talepleri', ['Yeni Talep', () => go('#/destek/yeni')]);
    // özet sayılar
    const open = DT.filter(t => DT_OPEN.includes(t.durum)).length, wait = DT.filter(t => t.durum === 'Yanıtınız Bekleniyor').length;
    const solved = DT.filter(t => t.durum === 'Çözüldü' && /\.12\.2026/.test(t.son)).length;
    const stats = [['Açık Talep', open], ['Yanıtınızı Bekleyen', wait], ['Bu Ay Çözülen', solved], ['Ort. İlk Yanıt Süresi', '3 sa']];
    const bar = N(s, 'Frame 14748')[0], secs = bar ? [...(N(bar, 'Section')[0] || bar).children].filter(c => c.dataset.n === 'Section') : [];
    secs.forEach((sec, i) => {
      const ts = $$(sec, '.t'); if (!stats[i] || ts.length < 2) return;
      ts[0].textContent = stats[i][0]; ts[ts.length - 1].textContent = stats[i][1];
      ts.forEach(t => { t.style.width = 'auto'; t.style.whiteSpace = 'nowrap'; });
    });
    // kart
    const card = N(s, 'Card')[0]; if (!card) return;
    const host = document.createElement('div'); host.className = 'dt-card';
    card.replaceWith(host);
    if (bar) { bar.style.height = 'auto'; }
    const tabs = [['acik', 'Açık Talepler', t => DT_OPEN.includes(t.durum)], ['bekleyen', 'Yanıtınızı Bekleyen', t => t.durum === 'Yanıtınız Bekleniyor'], ['kapanan', 'Kapanan Talepler', t => !DT_OPEN.includes(t.durum)]];
    let q = '';
    const render = () => {
      const tb = tabs.find(x => x[0] === dtTab) || tabs[0];
      const ql = q.toLocaleLowerCase('tr');
      const rows = DT.filter(tb[2]).filter(t => !ql || [t.no, t.konu, t.kat, t.g >= 0 ? GONDERIMLER[t.g].ad : ''].join(' ').toLocaleLowerCase('tr').includes(ql));
      host.innerHTML = `
        <div class="dt-tabs" role="tablist" aria-label="Talep durumları">
          ${tabs.map(x => `<button class="dt-tab${x[0] === tb[0] ? ' on' : ''}" role="tab" aria-selected="${x[0] === tb[0]}" data-k="${x[0]}">${x[1]} <span class="dt-cnt">${DT.filter(x[2]).length}</span></button>`).join('')}
          <div class="dt-tools"><label class="dt-search">${DT_ICON.search}<input type="search" placeholder="Talep no, konu veya gönderim ara" aria-label="Taleplerde ara" value="${esc(q)}"></label></div>
        </div>
        <div class="dt-grid">
          <table>
            <colgroup><col style="width:150px"><col><col style="width:250px"><col style="width:120px"><col style="width:210px"><col style="width:170px"><col style="width:140px"></colgroup>
            <thead><tr><th>Talep No</th><th class="l">Konu</th><th>İlgili Gönderim</th><th>Öncelik</th><th>Durum</th><th>Son Güncelleme</th><th></th></tr></thead>
            <tbody>${rows.map(t => `<tr data-no="${t.no}"><td>${t.no}</td><td class="l"><span class="dt-konu">${esc(t.konu)}</span><span class="dt-sub">${esc(t.kat)}</span></td><td>${t.g >= 0 ? `<span class="dt-konu" style="font-weight:400">${esc(GONDERIMLER[t.g].ad)}</span><span class="dt-sub">${GONDERIMLER[t.g].kod}</span>` : '<span class="dt-sub">—</span>'}</td><td>${priHtml(t.pri)}</td><td>${badgeHtml(t.durum)}</td><td>${shortT(t.son)}</td><td><button class="dt-btn" data-no="${t.no}">Görüntüle</button></td></tr>`).join('')}</tbody>
          </table>
          ${rows.length ? '' : `<div class="dt-empty">${DT_ICON.inbox}${q ? 'Aramanızla eşleşen talep bulunamadı.' : 'Bu sekmede talep bulunmuyor.'}</div>`}
          <div class="dt-foot">${DT.filter(tb[2]).length} talepten<b>${rows.length}</b>adet gösteriliyor.</div>
        </div>`;
      host.querySelectorAll('.dt-tab').forEach(b => b.addEventListener('click', () => { dtTab = b.dataset.k; sessionStorage.setItem('dtTab', dtTab); render(); host.querySelector('.dt-tab.on').focus(); }));
      host.querySelectorAll('tbody tr').forEach(tr => tr.addEventListener('click', () => go('#/destek/' + tr.dataset.no)));
      host.querySelectorAll('.dt-btn').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); go('#/destek/' + b.dataset.no); }));
      const inp = host.querySelector('input');
      inp.addEventListener('input', () => { q = inp.value; const pos = inp.selectionStart; render(); const ni = host.querySelector('input'); ni.focus(); ni.setSelectionRange(pos, pos); });
      if (s.__ready) { regrow(s, [host]); fit(); }
    };
    render();
    regrow(s, [host]);
    setTimeout(() => { s.__ready = 1; });
  }

  // ----- ortak: sihirbaz iskeletini sadeleştir -----
  function dtFrame(s, alertText) {
    const step = N(s, /^Section - Dilekçe/)[0]; if (step) step.remove();
    const ct = N(s, 'Content')[0];
    if (ct && ct.firstElementChild && kid(ct.firstElementChild, 'Başlık')) [...ct.children].filter(c => c.dataset.n === 'Başlık').forEach(c => { c.style.display = 'none'; });
    const al = N(s, 'Alert-p')[0]; if (al) { const t = $$(al, '.t')[0] || al; t.textContent = alertText; }
    const form = N(s, 'Form')[0], panel = N(s, /^Bildirim Özeti/)[0];
    form.innerHTML = ''; form.style.height = 'auto';
    const head = kid(panel, 'Başlık');
    [...panel.children].filter(c => c !== head && !c.classList.contains('fs')).forEach(c => c.remove());
    panel.style.height = 'auto';
    const pt = head && T(head, 'Bildirim Özeti')[0];
    const badge = head && $$(head, '.t').find(t => /^Adım/.test(txt(t)));
    const bar = N(s, 'Sayfa alt çubuğu')[0];
    const back = bar && T(bar, 'Geri')[0], next = bar && T(bar, 'İleri')[0];
    return { form, panel, head, pt, badge, back: back && host(back), backT: back, next: next && host(next), nextT: next };
  }
  function setBadge(badge, st) {
    if (!badge) return;
    badge.textContent = st; badge.style.width = 'auto'; badge.style.whiteSpace = 'nowrap';
    const c = DT_STATUS[st]; const box = badge.parentElement;
    if (c) { badge.style.color = c[0]; box.style.background = c[1]; }
    box.style.width = 'auto';
  }
  function relabel(t, h, label) { if (!t) return; t.textContent = label; t.style.width = 'auto'; t.style.whiteSpace = 'nowrap'; if (h) { h.style.width = 'auto'; delete h.dataset.wired; } }

  // ----- yeni talep -----
  function dtNew(s) {
    navActive(s, 'Destek talepleri');
    pageHead(s, [['Anasayfa', '#/'], ['Destek Talepleri', '#/destek'], ['Yeni Talep']], 'Yeni Destek Talebi');
    const F = dtFrame(s, 'Talebiniz GİB Bilgilendirme Servisi destek ekibine iletilir. Bir gönderimle ilgiliyse gönderimi seçin; işlem kayıtları talebe otomatik eklenir.');
    let pre = null; try { pre = JSON.parse(sessionStorage.getItem('dtPrefill') || 'null'); } catch (e) { }
    sessionStorage.removeItem('dtPrefill');
    const st = { kat: '', pri: 'Normal', g: -1, konu: '', acik: '', files: [] };
    if (pre) {
      const gi = GONDERIMLER.findIndex(g => g.ad === pre.ad && g.durum === pre.durum);
      const gi2 = gi >= 0 ? gi : GONDERIMLER.findIndex(g => g.ad === pre.ad);
      st.g = gi2; st.kat = /aktar|veri ?taban/i.test(pre.durum || '') ? 'Veri aktarım hatası' : 'Gönderim hatası'; st.pri = 'Yüksek';
      st.konu = `${pre.ad}: ${(pre.durum || '').replace(/\.$/, '')}`;
    }
    F.form.insertAdjacentHTML('beforeend', `
      <section class="dt-fc" aria-labelledby="dt-h1"><header><h3 id="dt-h1">Talep Bilgileri</h3></header>
        <div class="dt-fb">
          <div class="dt-f" data-k="kat"><label for="dt-kat">Kategori<span class="req">*</span></label>
            <select id="dt-kat" class="dt-in"><option value="">Kategori seçiniz</option>${DT_KAT.map(k => `<option${k === st.kat ? ' selected' : ''}>${k}</option>`).join('')}</select>
            <span class="dt-msg-err">Bir kategori seçin.</span></div>
          <div class="dt-f"><span class="dt-lab" id="dt-pl">Öncelik</span>
            <div class="dt-seg" role="radiogroup" aria-labelledby="dt-pl">${Object.keys(DT_PRI).map(p => `<button type="button" role="radio" aria-checked="${p === st.pri}" data-p="${p}"><i style="background:${DT_PRI[p]}"></i>${p}</button>`).join('')}</div></div>
          <div class="dt-f w"><label for="dt-g">İlgili Gönderim</label>
            <select id="dt-g" class="dt-in"><option value="-1">Bir gönderimle ilgili değil</option>${GONDERIMLER.map((g, i) => `<option value="${i}"${i === st.g ? ' selected' : ''}>${esc(g.ad)} (${g.kod}) · ${esc(g.durum)}</option>`).join('')}</select></div>
          <div class="dt-f w" data-k="konu"><label for="dt-konu">Konu<span class="req">*</span></label>
            <input id="dt-konu" class="dt-in" maxlength="120" placeholder="Sorunu kısaca özetleyin" value="${esc(st.konu)}">
            <span class="dt-msg-err">Konu en az 5 karakter olmalı.</span></div>
          <div class="dt-f w" data-k="acik"><label for="dt-acik">Açıklama<span class="req">*</span></label>
            <textarea id="dt-acik" class="dt-in" maxlength="1000" placeholder="Ne yaptığınızı, ne beklediğinizi ve aldığınız hatayı yazın"></textarea>
            <div class="dt-hint"><span class="dt-msg-err" style="display:revert;visibility:hidden">Açıklama en az 20 karakter olmalı.</span><span id="dt-cc">0 / 1000</span></div></div>
        </div>
      </section>
      <section class="dt-fc" aria-labelledby="dt-h2"><header><h3 id="dt-h2">Ekler</h3><span class="dt-meta">İsteğe bağlı · en fazla 5 dosya</span></header>
        <div class="dt-fb"><button type="button" class="dt-dz"><span class="ic">${DT_ICON.up}</span><b>Dosyayı sürükleyin veya <span>Seçin</span></b><small>.png, .jpg, .pdf, .xlsx · en fazla 10 MB</small></button><div class="dt-files"></div></div>
      </section>`);
    const $ = sel => F.form.querySelector(sel);
    const SAMPLE = [['ekran_goruntusu.png', '248 KB'], ['alici_listesi_duzeltilmis.xlsx', '1,1 MB'], ['hata_kaydi.pdf', '96 KB'], ['operator_raporu.pdf', '312 KB'], ['not.txt', '2 KB']];
    // özet paneli
    // Yeni talepte özet paneli yok: form tüm genişliği kullanır
    F.panel.remove();
    const sum = () => { };
    const files = () => {
      const box = $('.dt-files');
      const g = st.g >= 0 ? GONDERIMLER[st.g] : null;
      box.innerHTML = (g ? `<div class="dt-file auto"><span class="fi">${DT_ICON.file}</span><span><div class="nm">islem_kaydi_${g.kod.replace('#', '')}.log</div><div class="sz">Gönderim kayıtları otomatik eklenecek</div></span></div>` : '') +
        st.files.map((f, i) => `<div class="dt-file"><span class="fi">${DT_ICON.file}</span><span><div class="nm">${f[0]}</div><div class="sz">${f[1]}</div></span><button type="button" class="x" data-i="${i}" aria-label="${f[0]} dosyasını kaldır">${DT_ICON.x}</button></div>`).join('');
      box.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => { st.files.splice(+b.dataset.i, 1); files(); relayout(); }));
    };
    const relayout = () => { regrow(s, [F.form]); fit(); };
    const kat = $('#dt-kat'), g = $('#dt-g'), konu = $('#dt-konu'), acik = $('#dt-acik');
    const ph = () => kat.classList.toggle('ph', !kat.value);
    ph();
    kat.addEventListener('change', () => { st.kat = kat.value; ph(); valid(false); sum(); });
    g.addEventListener('change', () => { st.g = +g.value; files(); sum(); relayout(); });
    konu.addEventListener('input', () => { st.konu = konu.value.trim(); valid(false); sum(); });
    acik.addEventListener('input', () => { st.acik = acik.value.trim(); $('#dt-cc').textContent = `${acik.value.length} / 1000`; valid(false); });
    F.form.querySelectorAll('.dt-seg button').forEach(b => b.addEventListener('click', () => {
      st.pri = b.dataset.p; F.form.querySelectorAll('.dt-seg button').forEach(x => x.setAttribute('aria-checked', x === b)); sum();
    }));
    $('.dt-dz').addEventListener('click', () => { if (st.files.length >= 5) return; st.files.push(SAMPLE[st.files.length % SAMPLE.length]); files(); relayout(); });
    let tried = false;
    function valid(show) {
      if (show) tried = true;
      if (!tried) return true;
      const bad = { kat: !st.kat, konu: st.konu.length < 5, acik: st.acik.length < 20 };
      Object.entries(bad).forEach(([k, v]) => {
        const f = F.form.querySelector(`[data-k="${k}"]`); f.classList.toggle('bad', v);
        f.querySelector('.dt-in').classList.toggle('err', v); f.querySelector('.dt-in').setAttribute('aria-invalid', v);
        const m = f.querySelector('.dt-msg-err'); if (k === 'acik') m.style.visibility = v ? 'visible' : 'hidden';
      });
      const first = Object.keys(bad).find(k => bad[k]);
      if (show && first) F.form.querySelector(`[data-k="${first}"] .dt-in`).focus();
      return !first;
    }
    files(); sum();
    setTimeout(() => { s.__ready = 1; });
    relabel(F.backT, F.back, 'Vazgeç'); relabel(F.nextT, F.next, 'Talebi Gönder');
    if (F.back) { F.back.style.opacity = ''; on(F.back, () => go('#/destek'), 'Vazgeç'); }
    if (F.next) on(F.next, () => {
      if (!valid(true)) return;
      const max = Math.max(...DT.map(t => +t.no.split('-')[2]));
      const no = `DT-2026-${String(max + 1).padStart(4, '0')}`, at = nowStr();
      const gg = st.g >= 0 ? GONDERIMLER[st.g] : null;
      const t = { no, konu: st.konu, kat: st.kat, pri: st.pri, g: st.g, durum: 'Alındı', acilis: at, son: at, fresh: true,
        msgs: [{ who: 'me', at, text: st.acik, files: st.files.map(f => f[0]).concat(gg ? [`islem_kaydi_${gg.kod.replace('#', '')}.log`] : []) }, { sys: `Talep alındı · hedef ilk yanıt süresi ${DT_SLA[st.pri]}`, at }] };
      DT.unshift(t); saveDT();
      notify('i', no, 'Destek talebiniz oluşturuldu.', '#/destek/' + no, 'Destek');
      sessionStorage.setItem('dtToast', `${no} numaralı talebiniz oluşturuldu.`);
      go('#/destek/' + no);
    }, 'Talebi Gönder');
    regrow(s, [F.form, F.panel]);
  }

  // ----- talep detayı -----
  const dtTimers = {};
  function dtDetail(s, no) {
    const t = findDT(no);
    navActive(s, 'Destek talepleri');
    pageHead(s, [['Anasayfa', '#/'], ['Destek Talepleri', '#/destek'], [no]], no);
    const alertFor = st => st === 'Yanıtınız Bekleniyor' ? 'Destek ekibi sizden yanıt bekliyor. Yanıtınızı ve varsa dosyaları aşağıdan iletebilirsiniz.'
      : DT_OPEN.includes(st) ? 'Talebiniz destek ekibi tarafından inceleniyor. Yanıt geldiğinde bildirim alacaksınız.'
        : 'Bu talep kapatıldı. Sorun devam ediyorsa talebi yeniden açabilirsiniz.';
    const F = dtFrame(s, alertFor(t.durum));
    if (F.pt) F.pt.textContent = 'Talep Bilgileri';
    const alertT = (() => { const al = N(s, 'Alert-p')[0]; return al && ($$(al, '.t')[0] || al); })();
    F.form.insertAdjacentHTML('beforeend', `
      <section class="dt-fc" aria-labelledby="dt-th"><header><h3 id="dt-th">${esc(t.konu)}</h3><span class="dt-meta">${esc(t.kat)}</span></header><div class="dt-thread" aria-live="polite"></div></section>
      <section class="dt-fc" id="dt-comp"></section>`);
    F.panel.insertAdjacentHTML('beforeend', `<div class="dt-sc cur" id="dt-p1"></div><div class="dt-sc" id="dt-p2"></div><div class="dt-sc" id="dt-p3"></div>`);
    const th = F.form.querySelector('.dt-thread'), comp = F.form.querySelector('#dt-comp');
    let typing = !!dtTimers[no];
    const draft = { text: '', files: [] };
    const relayout = () => { regrow(s, [F.form, F.panel]); fit(); };
    const renderThread = () => {
      th.innerHTML = t.msgs.map(m => m.sys ? `<div class="dt-sys">${esc(m.sys)} · ${shortT(m.at)}</div>` :
        `<div class="dt-m ${m.who}"><span class="av" aria-hidden="true">${m.who === 'me' ? ME.kisa : 'GİB'}</span><div class="bd"><div class="mh"><b>${m.who === 'me' ? ME.ad : esc(m.name)}</b><span class="rl">${m.who === 'me' ? 'Siz' : 'GİB Destek'}</span><time>${shortT(m.at)}</time></div><p>${esc(m.text)}</p>${m.files && m.files.length ? `<div class="fl">${m.files.map(f => `<span>${DT_ICON.clip}${esc(f)}</span>`).join('')}</div>` : ''}</div></div>`).join('') +
        (typing ? `<div class="dt-m gib dt-typing"><span class="av" aria-hidden="true">GİB</span><div class="bd" aria-label="Destek ekibi yazıyor"><i></i><i></i><i></i></div></div>` : '');
    };
    const renderComp = () => {
      if (!DT_OPEN.includes(t.durum)) { comp.innerHTML = `<div class="dt-closed">${DT_ICON.lock}<span>Bu talep ${t.durum === 'Çözüldü' ? 'çözüldü olarak' : ''} kapatıldı. Yazışmaya devam etmek için talebi yeniden açın.</span></div>`; return; }
      comp.innerHTML = `<header><h3>Yanıt Yaz</h3></header><div class="dt-comp">
        <textarea class="dt-in" id="dt-rep" maxlength="1000" placeholder="Destek ekibine iletmek istediğiniz bilgiyi yazın" aria-label="Yanıtınız" style="min-height:120px">${esc(draft.text)}</textarea>
        <div class="dt-files">${draft.files.map((f, i) => `<div class="dt-file"><span class="fi">${DT_ICON.file}</span><span><div class="nm">${f}</div><div class="sz">Gönderilmeye hazır</div></span><button type="button" class="x" data-i="${i}" aria-label="${f} dosyasını kaldır">${DT_ICON.x}</button></div>`).join('')}</div>
        <div class="row"><button type="button" class="dt-lnk" id="dt-att">${DT_ICON.clip} Dosya ekle</button><button type="button" class="dt-pbtn" id="dt-send" aria-disabled="${!draft.text.trim()}">Yanıt Gönder</button></div></div>`;
      const ta = comp.querySelector('#dt-rep'), sb = comp.querySelector('#dt-send');
      ta.addEventListener('input', () => { draft.text = ta.value; sb.setAttribute('aria-disabled', !ta.value.trim()); });
      comp.querySelector('#dt-att').addEventListener('click', () => { const opts = no === 'DT-2026-0148' ? ['alici_listesi_duzeltilmis.xlsx', 'ekran_goruntusu.png'] : ['ekran_goruntusu.png', 'hata_kaydi.pdf']; if (draft.files.length < opts.length) { draft.files.push(opts[draft.files.length]); renderComp(); relayout(); } });
      comp.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => { draft.files.splice(+b.dataset.i, 1); renderComp(); relayout(); }));
      sb.addEventListener('click', () => {
        if (!draft.text.trim()) { ta.focus(); return; }
        const at = nowStr();
        t.msgs.push({ who: 'me', at, text: draft.text.trim(), files: draft.files.slice() });
        if (t.durum !== 'İnceleniyor') { t.durum = 'İnceleniyor'; t.msgs.push({ sys: 'Durum "İnceleniyor" olarak güncellendi', at }); }
        t.son = at; saveDT();
        draft.text = ''; draft.files = [];
        autoReply(t);
        all();
      });
    };
    const renderPanel = () => {
      const g = t.g >= 0 ? GONDERIMLER[t.g] : null;
      setBadge(F.badge, t.durum);
      F.panel.querySelector('#dt-p1').innerHTML = `<h4>Durum</h4><dl><div><dt>Talep Durumu</dt><dd>${badgeHtml(t.durum)}</dd></div><div><dt>Öncelik</dt><dd>${priHtml(t.pri)}</dd></div><div><dt>Kategori</dt><dd>${esc(t.kat)}</dd></div></dl>`;
      F.panel.querySelector('#dt-p2').innerHTML = `<h4>İlgili Gönderim${g ? `<button type="button" class="dt-lnk" id="dt-gogo">Gönderime git ${DT_ICON.arrow}</button>` : ''}</h4>` +
        (g ? `<dl><div><dt>Gönderim</dt><dd>${esc(g.ad)}</dd></div><div><dt>Şablon Kodu</dt><dd>${g.kod}</dd></div><div><dt>Bulunduğu Sekme</dt><dd>${g.yer}</dd></div><div><dt>Durum</dt><dd style="color:${g.err ? '#d32f2f' : '#121a2b'}">${esc(g.durum)}</dd></div></dl>` : '<p>Talep bir gönderimle ilişkilendirilmedi.</p>');
      const gg = F.panel.querySelector('#dt-gogo'); if (gg) gg.addEventListener('click', () => go(g.to));
      F.panel.querySelector('#dt-p3').innerHTML = `<h4>Talep Detayları</h4><dl><div><dt>Talep No</dt><dd>${t.no}</dd></div><div><dt>Oluşturan</dt><dd>${ME.ad}</dd></div><div><dt>Açılış</dt><dd>${t.acilis}</dd></div><div><dt>Son Güncelleme</dt><dd>${t.son}</dd></div><div><dt>Atanan Ekip</dt><dd>${t.durum === 'Alındı' ? '<span style="color:#8a94a6;font-weight:500">Atama bekleniyor</span>' : 'GİB Destek · 2. Seviye'}</dd></div><div><dt>Hedef İlk Yanıt</dt><dd>${DT_SLA[t.pri]}</dd></div></dl>`;
    };
    const renderBar = () => {
      relabel(F.backT, F.back, 'Listeye Dön');
      relabel(F.nextT, F.next, DT_OPEN.includes(t.durum) ? 'Talebi Kapat' : 'Talebi Yeniden Aç');
      if (F.next) F.next.setAttribute('aria-label', txt(F.nextT));
    };
    function all() {
      typing = !!dtTimers[no];
      if (alertT) alertT.textContent = alertFor(t.durum);
      renderThread(); renderComp(); renderPanel(); renderBar();
      if (s.__ready) relayout();
    }
    s.__dtRefresh = all;
    if (F.back) { F.back.style.opacity = ''; on(F.back, () => go('#/destek'), 'Listeye Dön'); }
    if (F.next) on(F.next, () => {
      const at = nowStr();
      if (DT_OPEN.includes(t.durum)) { t.durum = 'Kapatıldı'; t.msgs.push({ sys: 'Talep sizin tarafınızdan kapatıldı', at }); if (dtTimers[no]) { clearTimeout(dtTimers[no]); delete dtTimers[no]; } toast(`${no} kapatıldı.`); }
      else { t.durum = 'İnceleniyor'; t.msgs.push({ sys: 'Talep yeniden açıldı', at }); toast(`${no} yeniden açıldı.`); }
      t.son = at; saveDT(); all();
    });
    all();
    regrow(s, [F.form, F.panel]);
    setTimeout(() => { s.__ready = 1; });
    const tm = sessionStorage.getItem('dtToast'); if (tm) { sessionStorage.removeItem('dtToast'); setTimeout(() => toast(tm), 300); }
    if (t.fresh) { delete t.fresh; saveDT(); autoAssign(t); }
  }
  // Yeni talep birkaç saniye sonra ekibe atanır; yanıt gönderilince destek ekibi yanıtlar
  function refreshIf(no) { const s = app.firstElementChild; if (s && s.__dtRefresh && location.hash === '#/destek/' + no) s.__dtRefresh(); }
  function autoAssign(t) {
    dtTimers[t.no] = setTimeout(() => {
      delete dtTimers[t.no];
      const at = nowStr();
      t.durum = 'İnceleniyor'; t.son = at;
      t.msgs.push({ sys: 'Talep 2. Seviye Destek ekibine atandı', at });
      t.msgs.push({ who: 'gib', name: 'Elif Kaya', at, text: 'Merhaba, talebinizi aldık ve inceliyoruz. Ek bilgiye ihtiyaç olursa bu talep üzerinden size yazacağız.' });
      saveDT(); notify('i', t.no, 'Talebiniz destek ekibine atandı.', '#/destek/' + t.no, 'Destek'); refreshIf(t.no);
    }, 4000);
    refreshIf(t.no);
  }
  function autoReply(t) {
    if (dtTimers[t.no]) clearTimeout(dtTimers[t.no]);
    dtTimers[t.no] = setTimeout(() => {
      delete dtTimers[t.no];
      if (!DT_OPEN.includes(t.durum)) return;
      const at = nowStr();
      const solved = !!DT_REPLY[t.no];
      t.msgs.push({ who: 'gib', name: t.no === 'DT-2026-0145' ? 'Murat Yıldız' : 'Elif Kaya', at, text: DT_REPLY[t.no] || 'Bilgi için teşekkürler. Konuyu ilgili ekiple değerlendiriyoruz; netleştirmek için son denemenin saatini paylaşabilir misiniz?' });
      t.durum = solved ? 'Çözüldü' : 'Yanıtınız Bekleniyor';
      t.msgs.push({ sys: `Durum "${t.durum}" olarak güncellendi`, at });
      t.son = at; saveDT();
      notify(solved ? 's' : 'i', t.no, solved ? 'Talebiniz çözüldü.' : 'Destek ekibi talebinize yanıt verdi.', '#/destek/' + t.no, 'Destek');
      refreshIf(t.no);
    }, 3500);
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    if (a === 'sms') return tab(b || '');
    if (a === 'destek') return destek(b);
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
    // Sayfa boyu Figma çerçevesine göre değil içeriğe göre: kısa adımda gereksiz sayfa kaydırması olmasın
    const ctn = N(s, 'Content')[0];
    if (ctn && /px/.test(ctn.style.height)) Object.assign(ctn.style, { height: 'auto', flex: '1 0 auto' });   // Figma'daki sabit içerik yüksekliği sayfayı uzatmasın
    const cols = [...g.children].filter(c => c !== p && c.style.position !== 'absolute');
    const parts = () => cols.flatMap(c => c.children.length ? [...c.children] : [c]);
    regrow(s, parts());
    if (window.ResizeObserver) {
      let raf = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!s.isConnected) { ro.disconnect(); return; } const before = s.dataset.h0; regrow(s, parts()); if (s.dataset.h0 !== before) fit(); }); });
      cols.forEach(c => { ro.observe(c); [...c.children].forEach(x => ro.observe(x)); });
    }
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
    // Yükseklik sabit: sayfa en üstteyken panelin sığdığı boy. Kaydırınca uzamaz, içerik panelin içinde kayar.
    const r = p.getBoundingClientRect();
    const k = p.offsetHeight ? r.height / p.offsetHeight : Z;   // tarayıcıdan bağımsız ölçek
    const top0 = p.parentElement.getBoundingClientRect().top + window.scrollY;   // panelin kaymadan önceki yeri
    const barH = bar ? bar.getBoundingClientRect().height : 0;
    const ct = N(s, 'Content')[0], padB = ct ? parseFloat(getComputedStyle(ct).paddingBottom) || 0 : 0;
    const avail = Math.floor((window.innerHeight - barH - top0) / k - Math.max(24, padB + 2));   // içerik alt boşluğu dahil ekrana sığsın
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
      if (t === 'Destek talepleri') on(n, () => go('#/destek'), 'Destek talepleri');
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
  function notify(t, title, msg, to, ch) { NOTIFS.unshift({ t, title, msg, when: 'Az önce', to, un: true, ch }); const s = app.firstElementChild; if (s) badge(s); }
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
          (NOTIFS.length ? `<ul>${NOTIFS.map((n, i) => `<li tabindex="0" data-i="${i}" class="${n.un ? 'un' : ''}"><span class="dot ${n.t}">${SVG[n.t]}</span><span class="tx"><div class="t1">${n.title}</div><div class="t2">${n.msg}</div><div class="t3">${n.ch || 'SMS'} · ${n.when}</div></span></li>`).join('')}</ul>` : '<div class="empty">Yeni bildirim yok</div>');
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
    // Son işlemler tablosundaki kanal ikonları: SMS satırlarında Figma'da farklı/bozuk ikonlar var, hepsi aynı kutulu ikonu kullansın
    const smsTile = N(s, 'Heading 3').filter(h => txt(h) === 'SMS').map(h => h.previousElementSibling).find(i => i && i.dataset.n === 'Frame 1000003679');
    if (smsTile) N(s, 'Heading 3').filter(h => txt(h) === 'SMS').forEach(h => {
      const ic = h.previousElementSibling;
      if (ic && ic !== smsTile && ic.dataset.n === 'Icon') { const c = smsTile.cloneNode(true); c.style.cssText = ic.style.cssText; ic.replaceWith(c); }
    });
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
    if (isErr) {
      const its = $$(el, '[data-n="<MenuItem>"]'), src = its.find(i => txt(i) === 'Mesaj Detayı') || its[0];
      if (src && !its.some(i => txt(i) === 'Destek Talebi Oluştur')) {
        const c = src.cloneNode(true); const ct = $$(c, '.t')[0]; if (ct) { ct.textContent = 'Destek Talebi Oluştur'; ct.style.width = 'auto'; ct.style.whiteSpace = 'nowrap'; }
        const ic = c.querySelector('svg');
        if (ic) { const w = ic.getAttribute('width') || ic.getBoundingClientRect().width || 16; const n = document.createElement('span'); n.innerHTML = DT_ICON.head; const ns = n.firstChild; ns.setAttribute('width', w); ns.setAttribute('height', w); ns.setAttribute('style', ic.getAttribute('style') || ''); ns.style.color = getComputedStyle(ct || c).color || '#2752a9'; ic.replaceWith(ns); }
        its[its.length - 1].after(c);
      }
    }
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
    if (label === 'Mesaj Detayı') return openMsgDialog(s, rb);
    if (label === 'Destek Talebi Oluştur') {
      const cells = [...rb.parentElement.children], st = statusCell(s, rb);
      sessionStorage.setItem('dtPrefill', JSON.stringify({ ad: cells[0] ? txt(cells[0]) : '', durum: st ? txt(st) : '' }));
      return go('#/destek/yeni');
    }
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
  // 1. adımın Figma çerçevesinde başlık "SMS" + ikon; diğer adımlar gibi "Yeni Bildirim Oluştur" olsun
  function wizTitle(s) {
    N(s, 'Başlık').forEach(b => {
      const t = $$(b, '.t').find(e => txt(e) === 'SMS' && parseFloat(e.style.fontSize || getComputedStyle(e).fontSize) >= 24);
      if (!t) return;
      const icon = t.previousElementSibling; if (icon) icon.remove();
      t.textContent = 'Yeni Bildirim Oluştur'; t.style.width = 'auto'; t.style.whiteSpace = 'nowrap';
    });
  }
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
      show(id, s => { wizTitle(s); rebuildProgress(s, step, docs); wizSetup(s, step); }, 'Yeni Bildirim Oluştur');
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

  // ----- Mesaj Detayı: satırdaki gönderime göre doldurulan çekmece -----
  const MSG_TPL = {
    'Beyanname Hatırlatması': { kod: '#SBL-SMS-012', metin: "Sayın {unvan}, {donem} dönemi beyannamenizin son verilme tarihi {tarih}'dir. GİB", p: [['unvan', 'Alıcı dosyası', 'Uğur Uçar'], ['donem', 'Sabit değer', 'Aralık 2026'], ['tarih', 'Sabit değer', '26.01.2027']], alici: '8.395', op: 'Turkcell', plan: '26 Aralık 2026 Cuma 10:00', olus: '18.12.2026 14:22' },
    'Vadesi Geçmiş Borç Bildirimi': { kod: '#SBL-SMS-009', metin: 'Sayın {unvan}, {tutar} TL vadesi geçmiş {vergi_turu} borcunuz bulunmaktadır. Detaylı bilgi: dijital.gib.gov.tr GİB', p: [['unvan', 'Alıcı dosyası', 'Bir Uçar'], ['tutar', 'Alıcı dosyası', '12.450,00'], ['vergi_turu', 'Sabit değer', 'KDV']], alici: '3.120', op: 'Vodafone', plan: '27 Aralık 2026 Cumartesi 11:00', olus: '17.12.2026 09:41' },
    'Ödeme Son Gün Hatırlatması': { kod: '#SBL-SMS-007', metin: '{donem} dönemi {vergi_turu} ödemenizin son günü {tarih}. Ödemelerinizi dijital.gib.gov.tr üzerinden yapabilirsiniz. GİB', p: [['donem', 'Sabit değer', 'Kasım 2026'], ['vergi_turu', 'Sabit değer', 'Gelir Vergisi'], ['tarih', 'Sabit değer', '31.12.2026']], alici: '12.840', op: 'TurkTelekom', plan: '29 Aralık 2026 Pazartesi 09:30', olus: '16.12.2026 16:05' },
    'Yapılandırma Duyurusu': { kod: '#SBL-SMS-004', metin: 'Sayın {unvan}, {kanun_no} sayılı Kanun kapsamında yapılandırma başvuruları {tarih} tarihine kadar devam etmektedir. GİB', p: [['unvan', 'Alıcı dosyası', 'İki Uçar'], ['kanun_no', 'Sabit değer', '7524'], ['tarih', 'Sabit değer', '31.01.2027']], alici: '25.600', op: 'Turkcell', plan: '2 Ocak 2027 Cuma 10:00', olus: '12.12.2026 11:18' },
    'KDV Beyan Hatırlatması': { kod: '#SBL-SMS-015', metin: 'Sayın {unvan}, {donem} dönemi KDV beyannamenizi {tarih} tarihine kadar vermeyi unutmayınız. GİB', p: [['unvan', 'Alıcı dosyası', 'Üç Uçar'], ['donem', 'Sabit değer', 'Aralık 2026'], ['tarih', 'Sabit değer', '28.01.2027']], alici: '6.710', op: 'Vodafone', plan: '5 Ocak 2027 Pazartesi 10:00', olus: '15.12.2026 13:30' },
    'e-Tebligat Bilgilendirme': { kod: '#SBL-SMS-018', metin: 'Sayın {unvan}, adınıza {tarih} tarihinde e-Tebligat gönderilmiştir. Görüntülemek için dijital.gib.gov.tr adresini ziyaret ediniz. GİB', p: [['unvan', 'Alıcı dosyası', 'Dört Uçar'], ['tarih', 'Sabit değer', '22.12.2026']], alici: '1.940', op: 'TurkTelekom', plan: 'Hemen gönderilecek', olus: '21.12.2026 17:12' }
  };
  function msgTimeline(durum, err, m) {
    const ev = [['Gönderim oluşturuldu', m.olus, 'Ahmet Demir'], ['Alıcı listesi kontrol edildi', m.olus, `${m.alici} geçerli alıcı`]];
    const d = durum.toLocaleLowerCase('tr');
    if (/test gönderildi|onaya|onaylan|gönderim|gönderildi|teste hazır|hazır/.test(d) || err) ev.push(['Test gönderimi yapıldı', m.olus, '12 test alıcısı, hata yok']);
    const n = (/(\d)\.\s*onaya/.exec(d) || [])[1];
    if (n) for (let i = 1; i <= +n; i++) ev.push([`${i}. onaya sunuldu`, m.olus, i < +n ? `${i}. onay verildi` : 'Onay bekleniyor']);
    if (/onaya hazır/.test(d)) ev.push(['Onaya hazır', m.olus, 'Onaya gönderilmeyi bekliyor']);
    if (err) ev.push([durum.replace(/\.$/, ''), 'Bugün', 'Tekrar Dene ile işlemi yeniden başlatabilir ya da destek talebi oluşturabilirsiniz', 1]);
    else if (!n && !/onaya hazır/.test(d)) ev.push([durum, 'Bugün', '']);
    return ev;
  }
  function openMsgDialog(s, rb) {
    const cells = [...rb.parentElement.children];
    const ad = cells[0] ? txt(cells[0]) : '';
    const stc = statusCell(s, rb), durum = stc ? txt(stc) : '';
    const err = isError(s, rb), stColor = stc ? getComputedStyle(stc).color : '#121a2b';
    const m = MSG_TPL[ad] || { kod: '#SBL-SMS-000', metin: ad, p: [], alici: '—', op: 'Turkcell', plan: '—', olus: '—' };
    openDialog();
    const dl = ov.querySelector('.box').firstElementChild;
    const title = $$(dl, '.t').find(t => txt(t) === 'Şablon Detayı'); if (title) title.textContent = 'Mesaj Detayı';
    const al = N(dl, 'Alert-p')[0];
    if (al) { al.textContent = err ? 'Bu gönderimde hata oluştu. Aşağıdaki işlem geçmişinden ayrıntıları görebilir, işlemi yeniden başlatabilirsiniz.' : 'Gönderimin içeriği, kullanılan parametreler ve işlem geçmişi aşağıda yer alır.'; al.style.width = 'auto'; al.style.flex = '1 1 0'; }
    const forms = N(dl, 'Form'), tplCard = forms[0] && forms[0].firstElementChild;
    const lab0 = T(dl, 'ID')[0], val0 = lab0 && lab0.nextElementSibling;
    const clean = st => (st || '').replace(/(^|;)\s*(height|width|white-space)\s*:[^;]*/g, '$1');
    const LS = clean(lab0 && lab0.getAttribute('style')), VS = clean(val0 && val0.getAttribute('style'));
    const item = (l, v, extra) => `<div style="display:flex;flex-direction:column;gap:4px;min-width:0"><div class="t" style="${LS};width:auto;white-space:nowrap">${esc(l)}</div><div class="t" style="${VS};width:auto;white-space:normal;${extra || ''}">${v}</div></div>`;
    const hi = t => esc(t).replace(/\{(\w+)\}/g, '<b style="color:#2752a9;font-weight:600">{$1}</b>');
    const sample = m.metin.replace(/\{(\w+)\}/g, (x, k) => { const p = m.p.find(q => q[0] === k); return p ? p[2] : x; });
    const sections = [
      ['Gönderim Bilgileri', `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px 24px;align-self:stretch">${[
        item('Gönderim Adı', esc(ad)), item('Şablon Kodu', m.kod), item('Kanal', 'SMS'),
        item('Durum', esc(durum), `color:${stColor};font-weight:600`), item('Operatör', m.op), item('Planlanan Gönderim', m.plan),
        item('Alıcı Sayısı', m.alici), item('Oluşturan', 'Ahmet Demir'), item('Oluşturulma', m.olus)].join('')}</div>`],
      ['Mesaj İçeriği', `<div style="display:flex;flex-direction:column;gap:16px;align-self:stretch">
        ${item('Şablon Metni', hi(m.metin))}
        <div style="display:flex;flex-direction:column;gap:8px"><div class="t" style="${LS};width:auto">Örnek Mesaj</div>
          <div style="align-self:flex-start;max-width:560px;padding:12px 16px;border-radius:16px 16px 16px 4px;background:#ebf2ff;font:400 15px/22px Inter,sans-serif;color:#121a2b">${esc(sample)}</div>
          <div style="font:500 13px/16px Inter,sans-serif;color:#5f6b7e">${sample.length} / 160 karakter · ${Math.max(1, Math.ceil(sample.length / 160))} SMS</div></div></div>`],
      ['Parametreler', m.p.length ? `<div style="align-self:stretch;border:1px solid #ebebee;border-radius:8px;overflow:hidden"><table style="width:100%;border-collapse:collapse;font:400 14px/20px 'Roboto Flex',sans-serif;letter-spacing:.46px">
          <thead><tr>${['Parametre', 'Kaynak', 'Örnek Değer'].map(h => `<th style="background:#ebf2ff;color:#3561b9;font-weight:700;text-align:left;padding:10px 16px;border-bottom:1px solid #dadada">${h}</th>`).join('')}</tr></thead>
          <tbody>${m.p.map(p => `<tr><td style="padding:12px 16px;border-top:1px solid #ebebee;color:#2752a9;font-weight:600">{${p[0]}}</td><td style="padding:12px 16px;border-top:1px solid #ebebee">${p[1]}</td><td style="padding:12px 16px;border-top:1px solid #ebebee">${esc(p[2])}</td></tr>`).join('')}</tbody></table></div>` : '<div class="t" style="' + VS + '">Bu mesajda parametre kullanılmıyor.</div>'],
      ['İşlem Geçmişi', `<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-self:stretch">${msgTimeline(durum, err, m).map((e, i, a) => `
        <li style="display:flex;gap:14px;position:relative;padding-bottom:${i < a.length - 1 ? 18 : 0}px">
          ${i < a.length - 1 ? '<span style="position:absolute;left:7px;top:18px;bottom:0;width:2px;background:#dbe3f0"></span>' : ''}
          <span style="flex:none;width:16px;height:16px;border-radius:50%;margin-top:2px;background:${e[3] ? '#d32f2f' : i === a.length - 1 ? '#2752a9' : '#9fb3e0'};box-shadow:0 0 0 3px ${e[3] ? '#fde4e4' : '#e6eefc'}"></span>
          <span style="display:flex;flex-direction:column;gap:2px"><b style="font:600 15px/20px Inter,sans-serif;color:${e[3] ? '#d32f2f' : '#121a2b'}">${esc(e[0])}</b><span style="font:500 13px/18px Inter,sans-serif;color:#5f6b7e">${esc(e[1])}${e[2] ? ' · ' + esc(e[2]) : ''}</span></span></li>`).join('')}</ol>`]
    ];
    const wrap = forms[0] && forms[0].parentElement;
    forms.forEach(f => f.remove());
    if (tplCard && wrap) sections.forEach(([h, body]) => {
      const f = document.createElement('div'); f.setAttribute('style', forms[0].getAttribute('style')); Object.assign(f.style, { height: 'auto', width: 'auto', alignSelf: 'stretch' });
      const c = tplCard.cloneNode(true); c.style.height = 'auto';
      const ht = $$(c.firstElementChild, '.t')[0]; if (ht) { ht.textContent = h; ht.style.width = 'auto'; }
      const bodyBox = [...c.children].filter(x => !x.classList.contains('fs'))[1];
      if (bodyBox) { bodyBox.style.height = 'auto'; [...bodyBox.children].filter(x => !x.classList.contains('fs')).forEach(x => x.remove()); bodyBox.insertAdjacentHTML('afterbegin', body); }
      f.appendChild(c); wrap.appendChild(f);
    });
    // Alt çubuk: hata varsa Tekrar Dene, yoksa yalnızca Kapat
    const pick = T(dl, 'Bu Şablonu Seç')[0], pickBtn = pick && host(pick);
    if (pickBtn) {
      if (!err) pickBtn.style.visibility = 'hidden';
      else {
        const nb = pickBtn.cloneNode(true); delete nb.dataset.wired; pickBtn.replaceWith(nb);
        const t = T(nb, 'Bu Şablonu Seç')[0]; t.textContent = 'Tekrar Dene'; t.style.width = 'auto';
        on(nb, () => { closeDialog(); menuAction('Tekrar Dene', s, rb, rb.parentElement); }, 'Tekrar Dene');
      }
    }
  }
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
