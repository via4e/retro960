const SKEY = 'digger960.scores';
const SETKEY = 'digger960.settings';
const MAX = 5;

export function loadScores() {
  try {
    const arr = JSON.parse(localStorage.getItem(SKEY) || '[]');
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((e) => e && Number.isFinite(e.score))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function saveScore(score, level) {
  const arr = loadScores();
  if (score > 0) {
    arr.push({ score: Math.floor(score), level, date: Date.now() });
  }
  arr.sort((a, b) => b.score - a.score);
  const top = arr.slice(0, MAX);
  try {
    localStorage.setItem(SKEY, JSON.stringify(top));
  } catch {
    /* ignore */
  }
  return top;
}

export function highScore(scores) {
  return scores.length ? scores[0].score : 0;
}

export function loadSettings() {
  try {
    const o = JSON.parse(localStorage.getItem(SETKEY) || '{}');
    return { music: o.music !== false, sfx: o.sfx !== false };
  } catch {
    return { music: true, sfx: true };
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(SETKEY, JSON.stringify({ music: !!s.music, sfx: !!s.sfx }));
  } catch {
    /* ignore */
  }
}
