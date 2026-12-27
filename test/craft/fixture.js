'use strict';
// What the three letter games leave in localStorage, in the shape they write it (one key a game, its last
// fifty runs under `history`, the oldest first). Used by the saved-data check (C15) and by the log page's.
const DAY = 86400000;
const at = (now, daysAgo) => new Date(now - daysAgo * DAY).toISOString();

function letterGames(now) {
  const t = now === undefined ? Date.parse('2026-01-10T10:00:00.000Z') : now;
  // Ten runs of Tape-lettre: the log lists eight of them and counts ten. One is from another year, and one has
  // no response time (a run without a single tap on the target).
  const tape = [[400, 980, 30, 5, 1004], [40, 1010, 31, 4, 990], [30, 1100, 32, 4, 951], [20, 1150, 33, 3, 940], [12, 1200, 33, 3, 930],
    [9, 1280, 34, 3, 912], [3, 1440, 38, 2, 846], [2, 1500, 39, 2, 820], [1, 1620, 41, 1, null], [0, 12340, 44, 0, 781]]
    .map(([ago, score, trials, reversalErrors, medianRtMs]) => ({ date: at(t, ago), lang: 'fr', age: null, level: 3, score, trials, hits: trials - reversalErrors, reversalErrors, otherErrors: 0, escapes: 1, medianRtMs, reversalErrorRate: +(reversalErrors / trials).toFixed(3) }));
  const crates = [[5, 300, 6, 4, 2], [2, 420, 8, 5, 1]]
    .map(([ago, score, rounds, maxSpan, orderErrors]) => ({ date: at(t, ago), lang: 'fr', age: null, level: 2, score, rounds, correct: rounds - orderErrors, orderErrors, wrongLetters: 1, drops: 0, maxSpan, transpositionRate: +(orderErrors / rounds).toFixed(3) }));
  const bee = [[1, 70, 7, 5, 2]]
    .map(([ago, score, rounds, maxSpan, mirrorConfusions]) => ({ date: at(t, ago), lang: 'fr', age: null, difficulty: 'easy', mode: 'solo', level: 2, score, rounds, correct: rounds - 1, strikes: 1, maxSpan, spanAttempts: rounds, mirrorConfusions, wrongTaps: 3, reversalRate: 0.667 }));
  return {
    'dyslexiaScreening.letterwhack': JSON.stringify({ history: tape }),
    'dyslexiaScreening.recallcrates': JSON.stringify({ history: crates }),
    'dyslexiaScreening.beebuzzsays': JSON.stringify({ history: bee }),
  };
}

module.exports = { letterGames };
