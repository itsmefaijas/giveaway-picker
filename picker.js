/* Giveaway picking: clean entries, then a seeded, repeatable draw. Browser: window.Picker. Node: require('./picker.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Picker = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /** one entry per line; optional '@'; trims; drops blanks */
  function parseEntries(text) {
    return String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function key(s) { return s.replace(/^@/, '').trim().toLowerCase(); }
  /** opts: {unique: true, exclude: [names], minMentions: n (count of @tags per line)} */
  function clean(entries, opts) {
    opts = opts || {};
    var seen = {}, out = [], ex = {}, removed = { duplicate: 0, excluded: 0, mentions: 0, keyword: 0 }, chances = {};
    var must = String(opts.mustInclude || '').trim().toLowerCase();
    (opts.exclude || []).forEach(function (e) { ex[key(e)] = 1; });
    entries.forEach(function (raw) {
      var name = raw.split(/\s+/)[0], k = key(name);
      if (!k) return;
      if (ex[k]) { removed.excluded++; return; }
      var tags = (raw.slice(name.length).match(/@[\w.]+/g) || []).length;
      if (opts.minMentions && tags < opts.minMentions) { removed.mentions++; return; }
      if (must && raw.slice(name.length).toLowerCase().indexOf(must) === -1) { removed.keyword++; return; }
      if (opts.unique !== false && seen[k]) { removed.duplicate++; return; }
      seen[k] = 1; out.push(name);
      chances[name] = 1 + (opts.bonusPerTag ? Math.min(tags, Number(opts.maxBonus) || 5) : 0);
    });
    return { entries: out, removed: removed, chances: chances };
  }
  // xmur3 string hash -> seeds, sfc32 generator (public-domain algorithms)
  function xmur3(str) {
    for (var i = 0, h = 1779033703 ^ str.length; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function sfc32(a, b, c, d) {
    return function () {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      var t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0;
      return t >>> 0;
    };
  }
  function rng(seed) { var h = xmur3(String(seed)), r = sfc32(h(), h(), h(), h()); for (var i = 0; i < 15; i++) r(); return r; }
  /** unbiased integer in [0, n) by rejection */
  function below(r, n) { var lim = Math.floor(4294967296 / n) * n, x; do { x = r(); } while (x >= lim); return x % n; }
  /** Fisher–Yates partial shuffle; returns winners then alternates */
  function draw(entries, winners, alternates, seed) {
    var list = entries.slice(), r = rng(seed + '|' + entries.join('\n')), need = Math.min(list.length, winners + (alternates || 0));
    for (var i = 0; i < need; i++) { var j = i + below(r, list.length - i), t = list[i]; list[i] = list[j]; list[j] = t; }
    return { winners: list.slice(0, Math.min(winners, need)), alternates: list.slice(Math.min(winners, need), need) };
  }
  function newSeed(cryptoObj) {
    var a = new Uint32Array(2); (cryptoObj || (typeof crypto !== 'undefined' ? crypto : null)).getRandomValues(a);
    return a[0].toString(36) + a[1].toString(36);
  }

  /** Short fingerprint of a cleaned list, so people can check they have the same list. */
  function fingerprint(entries) {
    var h = xmur3(entries.join('\n')), a = h(), b = h();
    return ('00000000' + a.toString(16)).slice(-8) + ('00000000' + b.toString(16)).slice(-8);
  }
  /**
   * Draw where some entries have more chances (for example one extra chance per tagged friend).
   * chances: { name: count }. Winners are always different people.
   */
  function drawWeighted(entries, chances, winners, alternates, seed) {
    var pool = [];
    entries.forEach(function (e) { var n = Math.max(1, Math.floor((chances && chances[e]) || 1)); for (var i = 0; i < n; i++) pool.push(e); });
    var r = rng(seed + '|w|' + entries.join('\n')), picked = [], seen = {}, need = Math.min(entries.length, winners + (alternates || 0));
    while (picked.length < need && pool.length) {
      var j = below(r, pool.length), name = pool[j];
      if (!seen[name]) { seen[name] = 1; picked.push(name); }
      pool = pool.filter(function (x) { return x !== name; });
    }
    return { winners: picked.slice(0, Math.min(winners, need)), alternates: picked.slice(Math.min(winners, need)) };
  }

  return { parseEntries: parseEntries, clean: clean, draw: draw, drawWeighted: drawWeighted, fingerprint: fingerprint, rng: rng, below: below, newSeed: newSeed };
});
