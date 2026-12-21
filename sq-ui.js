/*!
 * sq-ui.js - واجهة النماذج الديناميكية والعرض (سوق العاشر)
 * يعتمد على fields.js (window.SQF). ES5 فقط. لو SQF مش موجود كل الدوال بترجع فاضي والكود المستدعي بيرجع للسلوك القديم.
 */
(function (root) {
  'use strict';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(x) { return Object.prototype.toString.call(x) === '[object Array]' ? x : (x == null || x === '' ? [] : [x]); }
  function idx(a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return i; return -1; }
  function Q(el, sel) { return el.querySelector(sel); }
  function QA(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }

  var cssDone = false;
  function css() {
    if (cssDone || typeof document === 'undefined') return; cssDone = true;
    var st = document.createElement('style');
    st.setAttribute('data-sq', '1');
    st.textContent =
      '.sqf{margin:2px 0 6px}.sqf[hidden]{display:none}.sqf>label{display:block}' +
      '.sq-rq{color:#C8452D;font-weight:800;margin-inline-start:4px}' +
      '.sq-row{display:grid;grid-template-columns:1fr 110px;gap:8px}.sq-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.sq-ms{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}' +
      '.sq-ck{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line,#E6DFC8);border-radius:999px;padding:6px 12px;background:var(--bg,#FAF5E4);font-weight:600;font-size:.85rem;margin:0;cursor:pointer}' +
      '.sq-ck input{width:auto;margin:0}' +
      '.sq-note{border-radius:12px;padding:10px 14px;margin:8px 0 10px;font-weight:700;background:var(--soft,#F3EDD6);border:1.5px solid var(--am,#F5C518);font-size:.88rem}' +
      '.sq-sec{margin:14px 0 4px;font-weight:800;color:var(--g,var(--y,#0C5B2E));font-size:.95rem}' +
      '.sq-specs{margin:14px 0}.sq-specs h3{font-size:1rem;margin:0 0 8px}' +
      '.sq-specs dl{display:grid;grid-template-columns:minmax(90px,38%) 1fr;gap:0;margin:0;border:1px solid var(--line,#E6DFC8);border-radius:12px;overflow:hidden}' +
      '.sq-specs dt,.sq-specs dd{margin:0;padding:8px 12px;border-bottom:1px solid var(--line,#E6DFC8);font-size:.88rem}' +
      '.sq-specs dt{background:var(--soft,#F3EDD6);font-weight:700;color:var(--ink,#1D2A22)}.sq-specs dd{background:var(--card,#fff)}' +
      '.sq-specs dt:last-of-type,.sq-specs dd:last-of-type{border-bottom:0}' +
      '.sq-bd{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.sq-bd span{background:var(--soft,#F3EDD6);border-radius:999px;padding:1px 9px;font-size:.72rem;font-weight:700;color:var(--ink,#1D2A22)}' +
      '.sq-cat{display:inline-block;font-size:.72rem;font-weight:700;color:var(--mu,var(--mute,#667064))}';
    (document.head || document.documentElement).appendChild(st);
  }

  function opt(v, sel, label) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(label == null ? v : label) + '</option>'; }

  function control(def, val, o) {
    var k = esc(def.k), h = '', i, a, v;
    switch (def.t) {
      case 'text': return '<input type="text" maxlength="120" data-sq="' + k + '" value="' + esc(val) + '">';
      case 'area': return '<textarea rows="3" maxlength="500" data-sq="' + k + '">' + esc(val) + '</textarea>';
      case 'num': return '<input inputmode="decimal" data-sq="' + k + '" value="' + esc(val) + '">';
      case 'year': return '<input inputmode="numeric" maxlength="4" data-sq="' + k + '" value="' + esc(val) + '" placeholder="مثال: ' + new Date().getFullYear() + '">';
      case 'date': return '<input type="date" data-sq="' + k + '" value="' + esc(val) + '">';
      case 'numu':
        v = val && typeof val === 'object' ? val : {};
        h = '<div class="sq-row"><input inputmode="decimal" data-sq="' + k + '" data-part="n" value="' + esc(v.n) + '"><select data-sq="' + k + '" data-part="u">';
        for (i = 0; i < def.u.length; i++) h += opt(def.u[i], v.u === def.u[i]);
        return h + '</select></div>';
      case 'sel':
        h = '<select data-sq="' + k + '"><option value="">اختار...</option>';
        for (i = 0; i < (def.o || []).length; i++) h += opt(def.o[i], String(val) === def.o[i]);
        return h + '</select>';
      case 'yn':
        return '<select data-sq="' + k + '"><option value="">اختار...</option>' + opt('نعم', val === true || val === 'نعم') + opt('لا', val === false || val === 'لا') + '</select>';
      case 'multi':
        a = arr(val);
        if (def.src) {
          var zs = (o && o.zones) || [];
          if (!zs.length) return '<input type="text" data-sq="' + k + '" data-csv="1" placeholder="اكتب المناطق مفصولة بفاصلة" value="' + esc(a.join('، ')) + '">';
          h = '<div class="sq-ms">';
          for (i = 0; i < zs.length; i++) h += '<label class="sq-ck"><input type="checkbox" data-sq="' + k + '" value="' + esc(zs[i]) + '"' + (idx(a, zs[i]) > -1 ? ' checked' : '') + '> ' + esc(zs[i]) + '</label>';
          return h + '</div>';
        }
        h = '<div class="sq-ms">';
        for (i = 0; i < def.o.length; i++) h += '<label class="sq-ck"><input type="checkbox" data-sq="' + k + '" value="' + esc(def.o[i]) + '"' + (idx(a, def.o[i]) > -1 ? ' checked' : '') + '> ' + esc(def.o[i]) + '</label>';
        return h + '</div>';
      case 'range':
        v = val && typeof val === 'object' ? val : {};
        return '<div class="sq-row2"><input inputmode="decimal" data-sq="' + k + '" data-part="a" placeholder="من" value="' + esc(v.a) + '"><input inputmode="decimal" data-sq="' + k + '" data-part="b" placeholder="إلى" value="' + esc(v.b) + '"></div>';
      case 'hours':
        v = val && typeof val === 'object' ? val : {};
        h = '<div class="sq-ms">';
        for (i = 0; i < (SQF().data.DAYS || []).length; i++) { var d = SQF().data.DAYS[i]; h += '<label class="sq-ck"><input type="checkbox" data-sq="' + k + '" data-part="d" value="' + esc(d) + '"' + (idx(arr(v.days), d) > -1 ? ' checked' : '') + '> ' + esc(d) + '</label>'; }
        h += '</div><div class="sq-row2"><input type="time" data-sq="' + k + '" data-part="from" value="' + esc(v.from) + '"><input type="time" data-sq="' + k + '" data-part="to" value="' + esc(v.to) + '"></div>';
        return h;
    }
    return '';
  }
  function SQF() { return root.SQF; }

  function wrap(def, val, ctx, o) {
    var S = SQF(), vis = S.isVisible(def, ctx), rq = S.isRequired(def, ctx);
    return '<div class="sqf" data-k="' + esc(def.k) + '"' + (vis ? '' : ' hidden') + '><label>' + esc(def.l) + '<span class="sq-rq" data-rq="1">' + (rq ? '★' : '') + '</span></label>' + control(def, val, o) + '</div>';
  }

  /* حقول القسم الديناميكية. values: القيم الحالية (attrs)، ad: نوع الإعلان، pm: نمط السعر */
  function formHtml(spec, values, ad, pm, o) {
    css(); var S = SQF(); if (!S || !spec) return '';
    values = values || {};
    var ctx = S.ctx(spec, values, ad, pm), h = '', i, f;
    if (spec.notice) h += '<div class="sq-note">' + esc(spec.notice) + '</div>';
    if (spec.ad && spec.ad.opts) {
      h += '<div class="sqf" data-k="@ad"><label>نوع الإعلان<span class="sq-rq">★</span></label><select data-sq="@ad"><option value="">اختار...</option>';
      for (i = 0; i < spec.ad.opts.length; i++) h += opt(spec.ad.opts[i], ad === spec.ad.opts[i], S.data.AD[spec.ad.opts[i]]);
      h += '</select></div>';
    }
    for (i = 0; i < spec.fields.length; i++) { f = spec.fields[i]; if (f.auto !== undefined) continue; h += wrap(f, values[f.k], ctx, o); }
    return h;
  }

  function read(def, w) {
    var k = def.k, t = def.t, el, els, out, i, n;
    function part(p) { return Q(w, '[data-part="' + p + '"]'); }
    if (t === 'numu') { return { n: part('n').value, u: part('u').value }; }
    if (t === 'range') { var a = part('a').value, b = part('b').value; return (a === '' && b === '') ? '' : { a: a, b: b }; }
    if (t === 'hours') {
      out = { days: [], from: part('from').value, to: part('to').value };
      els = QA(w, 'input[data-part="d"]:checked'); for (i = 0; i < els.length; i++) out.days.push(els[i].value);
      return (!out.days.length && !out.from && !out.to) ? '' : out;
    }
    if (t === 'multi') {
      el = Q(w, 'input[data-csv]');
      if (el) return el.value.split(/[,،\n]/).map(function (x) { return x.replace(/^\s+|\s+$/g, ''); }).filter(Boolean);
      out = []; els = QA(w, 'input[type="checkbox"]:checked'); for (i = 0; i < els.length; i++) out.push(els[i].value); return out;
    }
    el = Q(w, '[data-sq]'); return el ? el.value : '';
  }

  /* يقرأ القيم من النموذج: {values, ad, pm} */
  function collect(rootEl, spec) {
    var values = {}, i, f, w, ad = null, pm = null, e;
    if (!rootEl || !spec) return { values: values, ad: null, pm: null };
    for (i = 0; i < spec.fields.length; i++) { f = spec.fields[i]; if (f.auto !== undefined) continue; w = Q(rootEl, '.sqf[data-k="' + f.k + '"]'); if (w) values[f.k] = read(f, w); }
    e = Q(rootEl, '[data-sq="@ad"]'); if (e) ad = e.value || null;
    e = Q(rootEl, '#ppm'); pm = e ? e.value : null;
    return { values: values, ad: (spec.ad && spec.ad.auto) ? spec.ad.auto : ad, pm: pm || spec.modes[0] };
  }

  /* يحدّث الإخفاء/النجوم + عنوان السعر حسب القيم الحالية */
  function sync(rootEl, spec) {
    var S = SQF(); if (!S || !rootEl || !spec) return;
    var c = collect(rootEl, spec), ctx = S.ctx(spec, c.values, c.ad, c.pm), i, f, w, rq, pl, pow;
    for (i = 0; i < spec.fields.length; i++) {
      f = spec.fields[i]; if (f.auto !== undefined) continue;
      w = Q(rootEl, '.sqf[data-k="' + f.k + '"]'); if (!w) continue;
      w.hidden = !S.isVisible(f, ctx);
      rq = Q(w, '[data-rq]'); if (rq) rq.textContent = S.isRequired(f, ctx) ? '★' : '';
    }
    pl = Q(rootEl, '#ppl'); if (pl) pl.firstChild.nodeValue = S.priceLabel(spec.cat, spec.sub, c.ad);
    pow = Q(rootEl, '#pow'); if (pow) pow.hidden = (c.pm !== 'fixed');
    var pr = Q(rootEl, '#pprq'); if (pr) pr.textContent = S.priceRequired(c.pm) ? '★' : '';
  }

  /* كتلة السعر والكمية. spec=null يرجع نفس الشكل القديم تمامًا */
  function priceBlock(spec, st) {
    st = st || {};
    var S = SQF();
    var oldPrice = '<div id="pow"' + ((spec && st.pm && st.pm !== 'fixed') ? ' hidden' : '') + '><label>قبل الخصم (اختياري)</label><input id="po" inputmode="decimal" value="' + esc(st.old) + '"></div>';
    var qtyLegacy = '<label>الكمية المتاحة (سيبها فاضية لو المنتج بلا حد)</label><input id="psq" inputmode="numeric" value="' + esc(st.qty) + '" placeholder="مثال: 10">' +
      '<label style="display:flex;gap:8px;align-items:center;margin:4px 0 12px"><input type="checkbox" id="pk" ' + (st.inStock === false ? '' : 'checked') + '> متوفر في المخزون</label>';
    if (!spec || !S) {
      return '<div class="two"><div><label>السعر (ج.م)</label><input id="pp" inputmode="decimal" value="' + esc(st.price) + '"></div><div><label>قبل الخصم (اختياري)</label><input id="po" inputmode="decimal" value="' + esc(st.old) + '"></div></div>' + qtyLegacy;
    }
    css();
    var h = '', pm = st.pm || spec.modes[0], i, modes = S.priceModes(spec.cat, spec.sub);
    if (modes.length > 1 || modes[0].k !== 'fixed') {
      h += '<label>طريقة التسعير<span class="sq-rq">★</span></label><select id="ppm" data-sq="@pm">';
      for (i = 0; i < modes.length; i++) h += opt(modes[i].k, pm === modes[i].k, modes[i].l);
      h += '</select>';
    }
    h += '<div class="two"><div><label id="ppl">' + esc(S.priceLabel(spec.cat, spec.sub, st.ad)) + '</label><input id="pp" inputmode="decimal" value="' + esc(st.price) + '"></div>' + oldPrice + '</div>';
    if (spec.qty === 'cart') h += qtyLegacy;
    else if (spec.qty === 'avail') h += '<label>الكمية المتاحة (اختياري)</label><input id="psq" inputmode="numeric" value="' + esc(st.qty) + '" placeholder="مثال: 10">';
    else if (spec.qty === 'flag') h += '<label style="display:flex;gap:8px;align-items:center;margin:4px 0 12px"><input type="checkbox" id="pk" ' + (st.inStock === false ? '' : 'checked') + '> متاح حاليًا</label>';
    return h;
  }

  /* عرض */
  function specsHtml(list) {
    css(); if (!list || !list.length) return '';
    var h = '<div class="sq-specs"><h3>المواصفات</h3><dl>', i;
    for (i = 0; i < list.length; i++) h += '<dt>' + esc(list[i].l) + '</dt><dd>' + esc(list[i].v) + '</dd>';
    return h + '</dl></div>';
  }
  function badgesHtml(list) {
    css(); if (!list || !list.length) return '';
    var h = '<div class="sq-bd">', i;
    for (i = 0; i < list.length; i++) h += '<span>' + esc(list[i]) + '</span>';
    return h + '</div>';
  }

  root.SQUI = { version: 1, esc: esc, formHtml: formHtml, collect: collect, sync: sync, priceBlock: priceBlock, specsHtml: specsHtml, badgesHtml: badgesHtml, css: css };
  if (typeof module === 'object' && module.exports) module.exports = root.SQUI;
})(typeof window !== 'undefined' ? window : this);
