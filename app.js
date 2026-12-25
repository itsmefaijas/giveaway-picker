(function () {
  'use strict';
  var P = window.Picker, $ = function (id) { return document.getElementById(id); }, last = '';
  $('seed').value = P.newSeed(window.crypto);
  function cleaned() {
    return P.clean(P.parseEntries($('entries').value), {
      unique: $('unique').checked, minMentions: Number($('minTags').value) || 0,
      exclude: $('exclude').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean)
    });
  }
  function summary() {
    var c = cleaned(), r = c.removed;
    $('summary').textContent = c.entries.length + ' valid entries' + (r.duplicate + r.excluded + r.mentions ? ' (removed ' + r.duplicate + ' duplicate, ' + r.excluded + ' excluded, ' + r.mentions + ' with too few tags)' : '');
  }
  function fill(ol, arr) { ol.textContent = ''; arr.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ol.appendChild(li); }); }
  $('draw').addEventListener('click', function () {
    var c = cleaned(); if (!c.entries.length) { $('stage').textContent = 'Add some entries first'; return; }
    var seed = $('seed').value.trim() || P.newSeed(window.crypto); $('seed').value = seed;
    var res = P.draw(c.entries, Math.max(1, Number($('winners').value) || 1), Math.max(0, Number($('alts').value) || 0), seed);
    var finish = function () {
      $('stage').textContent = '🎉 ' + res.winners.join(', ');
      fill($('win'), res.winners); fill($('alt'), res.alternates); $('code').textContent = seed; $('out').hidden = false;
      last = 'Giveaway winners: ' + res.winners.join(', ') + (res.alternates.length ? '\nAlternates: ' + res.alternates.join(', ') : '') + '\nEntries: ' + c.entries.length + ' · Draw code: ' + seed;
    };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, n = 0;
    if (reduce || c.entries.length < 2) return finish();
    var t = setInterval(function () { $('stage').textContent = c.entries[(n * 7) % c.entries.length]; if (++n > 18) { clearInterval(t); finish(); } }, 70);
  });
  $('newSeed').addEventListener('click', function () { $('seed').value = P.newSeed(window.crypto); });
  $('copy').addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(last); $('copy').textContent = 'Copied'; });
  $('imp').addEventListener('change', function () {
    var f = $('imp').files[0]; if (!f) return;
    f.text().then(function (t) { $('entries').value = window.CSV.parse(t).map(function (r) { return r[0]; }).join('\n'); summary(); });
  });
  ['entries', 'exclude', 'minTags', 'unique'].forEach(function (id) { $(id).addEventListener('input', summary); $(id).addEventListener('change', summary); });
  summary();
})();
