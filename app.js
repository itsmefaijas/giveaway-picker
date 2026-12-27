(function () {
  'use strict';
  var P = window.Picker, $ = function (id) { return document.getElementById(id); }, last = '';
  $('seed').value = P.newSeed(window.crypto);
  function cleaned() {
    return P.clean(P.parseEntries($('entries').value), {
      unique: $('unique').checked, minMentions: Number($('minTags').value) || 0, mustInclude: $('must').value, bonusPerTag: $('bonus').checked, maxBonus: 5,
      exclude: $('exclude').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean)
    });
  }
  function summary() {
    var c = cleaned(), r = c.removed;
    $('summary').textContent = c.entries.length + ' valid entries' + (r.duplicate + r.excluded + r.mentions + r.keyword ? ' (removed ' + r.duplicate + ' duplicate, ' + r.excluded + ' excluded, ' + r.mentions + ' with too few tags, ' + r.keyword + ' without the word)' : '') + (c.entries.length ? ' · fingerprint ' + P.fingerprint(c.entries) : '');
  }
  function fill(ol, arr) { ol.textContent = ''; arr.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ol.appendChild(li); }); }
  $('draw').addEventListener('click', function () {
    var c = cleaned(); if (!c.entries.length) { $('stage').textContent = 'Add some entries first'; return; }
    var seed = $('seed').value.trim() || P.newSeed(window.crypto); $('seed').value = seed;
    var nW = Math.max(1, Number($('winners').value) || 1), nA = Math.max(0, Number($('alts').value) || 0);
    var res = $('bonus').checked ? P.drawWeighted(c.entries, c.chances, nW, nA, seed) : P.draw(c.entries, nW, nA, seed), fp = P.fingerprint(c.entries);
    var finish = function () {
      $('stage').textContent = '🎉 ' + res.winners.join(', ');
      fill($('win'), res.winners); fill($('alt'), res.alternates); $('code').textContent = seed; $('fp').textContent = fp; $('out').hidden = false;
      last = 'Giveaway winners: ' + res.winners.join(', ') + (res.alternates.length ? '\nAlternates: ' + res.alternates.join(', ') : '') + '\nEntries: ' + c.entries.length + ' · Draw code: ' + seed + ' · List fingerprint: ' + fp + ($('bonus').checked ? ' · Extra chance per tag' : '');
      lastRes = res;
      hist.unshift({ at: new Date().toISOString(), winners: res.winners, alternates: res.alternates, entries: c.entries.length, seed: seed, fp: fp });
      hist = hist.slice(0, 20); try { localStorage.setItem('giveaway-history', JSON.stringify(hist)); } catch (e) {}
      renderHist();
    };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, n = 0;
    if (reduce || c.entries.length < 2) return finish();
    var t = setInterval(function () { $('stage').textContent = c.entries[(n * 7) % c.entries.length]; if (++n > 18) { clearInterval(t); finish(); } }, 70);
  });
  var hist = [], lastRes = null;
  try { hist = JSON.parse(localStorage.getItem('giveaway-history') || '[]'); } catch (e) { hist = []; }
  function renderHist() {
    var ol = $('hist'); ol.textContent = '';
    hist.forEach(function (h) {
      var li = document.createElement('li'); li.textContent = h.winners.join(', ');
      var sm = document.createElement('small'); sm.textContent = new Date(h.at).toLocaleString('en-GB') + ' · ' + h.entries + ' entries · code ' + h.seed + ' · fingerprint ' + h.fp;
      li.appendChild(sm); ol.appendChild(li);
    });
    $('histEmpty').hidden = hist.length > 0;
  }
  $('clearHist').addEventListener('click', function () { hist = []; try { localStorage.removeItem('giveaway-history'); } catch (e) {} renderHist(); });
  $('card').addEventListener('click', function () {
    if (!lastRes) return;
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1080;
    var x = cv.getContext && cv.getContext('2d'); if (!x) return;
    var g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#2563EB'); g.addColorStop(1, '#7C3AED');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '700 72px system-ui, Arial, sans-serif'; x.fillText('Giveaway winner' + (lastRes.winners.length > 1 ? 's' : ''), 540, 260);
    x.font = '800 ' + (lastRes.winners.length > 3 ? 56 : 84) + 'px system-ui, Arial, sans-serif';
    lastRes.winners.slice(0, 6).forEach(function (w, i) { x.fillText(w, 540, 430 + i * (lastRes.winners.length > 3 ? 90 : 120), 960); });
    x.font = '400 32px system-ui, Arial, sans-serif'; x.globalAlpha = .85;
    x.fillText('Draw code ' + $('code').textContent + ' · fingerprint ' + $('fp').textContent, 540, 980, 980);
    var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'giveaway-winner.png'; a.click();
  });
  renderHist();
  $('newSeed').addEventListener('click', function () { $('seed').value = P.newSeed(window.crypto); });
  $('copy').addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(last); $('copy').textContent = 'Copied'; });
  $('imp').addEventListener('change', function () {
    var f = $('imp').files[0]; if (!f) return;
    f.text().then(function (t) { $('entries').value = window.CSV.parse(t).map(function (r) { return r[0]; }).join('\n'); summary(); });
  });
  ['entries', 'exclude', 'minTags', 'unique', 'must', 'bonus'].forEach(function (id) { $(id).addEventListener('input', summary); $(id).addEventListener('change', summary); });
  summary();
})();
