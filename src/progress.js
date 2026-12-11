// Fremskridt gemmes i browseren (localStorage) – bedste resultat pr. delsektion
const KEY = "broekcirklen-fremskridt-v1";

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

const save = (all) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* privat browsing e.l. – ignorer */
  }
};

// Gemmer kun, hvis resultatet er bedre: flere rigtige, eller lige mange rigtige og flere opgaver gennemført
export function recordBest(cat, phase, answered, correct) {
  const all = loadProgress();
  const cur = all[cat]?.[phase];
  if (!cur || correct > cur.correct || (correct === cur.correct && answered > cur.answered)) {
    all[cat] = { ...(all[cat] || {}), [phase]: { answered, correct } };
    save(all);
  }
}

export function resetProgress(cat) {
  const all = loadProgress();
  delete all[cat];
  save(all);
}
