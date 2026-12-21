/* Weight rule for the Twelve Week Build. Pure functions, shared by the app and the tests. */
(function (root) {
  'use strict';
  function num(v) { var n = parseFloat(v); return isFinite(n) && n >= 0 ? n : null; }
  // sets: [{w, r}] as logged; range: {lo, hi} that applied that day; feel: 'easy' | 'right' | 'hard' | ''
  function next(ex, rec) {
    if (!rec) return { w: ex.start, why: ex.kind === 'bell' ? 'First time' : 'Starting guess: adjust after set 1', move: 'start' };
    var sets = rec.sets.filter(function (s) { return num(s.w) !== null && num(s.r) !== null; });
    if (!sets.length) return next(ex, null);
    var w = num(sets[sets.length - 1].w);
    var at = sets.filter(function (s) { return num(s.w) === w; });
    var below = at.filter(function (s) { return num(s.r) < rec.lo; }).length;
    var top = at.length >= 2 && at.every(function (s) { return num(s.r) >= rec.hi; });
    if (below) {
      if (ex.kind === 'bell') {
        var lower = ex.ladder.filter(function (x) { return x < w; }).pop();
        return below >= 2 && lower ? { w: lower, why: 'Down a bell: reps fell short', move: 'down' } : { w: w, why: 'Same bell: get every set to ' + rec.lo, move: 'same' };
      }
      var d = Math.min(w, Math.max(1, Math.round(w * (below >= 2 ? 0.10 : 0.05))));
      return { w: w - d, why: 'Down ' + d + ' lb: reps fell short', move: 'down' };
    }
    if (top && rec.feel !== 'hard') {
      if (ex.kind === 'bell') {
        var up = ex.ladder.filter(function (x) { return x > w; })[0];
        return up ? { w: up, why: 'Up a bell: you earned it', move: 'up' } : { w: w, why: 'Heaviest bell: lower for 3 seconds each rep', move: 'same' };
      }
      var nw = Math.min(ex.cap, w + ex.inc * (rec.feel === 'easy' ? 2 : 1));
      return nw > w ? { w: nw, why: 'Up ' + (nw - w) + ' lb: you earned it', move: 'up' } : { w: w, why: 'Tonal limit: lower for 3 seconds each rep', move: 'same' };
    }
    return { w: w, why: 'Same weight: beat last time\u2019s reps', move: 'same' };
  }
  root.IronEngine = { next: next, num: num };
  if (typeof module !== 'undefined') module.exports = root.IronEngine;
})(typeof window !== 'undefined' ? window : globalThis);
