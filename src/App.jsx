import { useEffect, useMemo, useRef, useState } from "react";
import Circle, { HeroCircle, GlobalDefs } from "./Circle.jsx";
import { CATEGORIES, generateSet, UDFORDRING, faseNavn } from "./tasks.js";
import { loadProgress, recordBest, resetProgress } from "./progress.js";

const PHASES = [1, 2, 3, 4];

function BestDots({ best }) {
  const correct = best?.correct ?? 0;
  const answered = best?.answered ?? 0;
  return (
    <span className="best-dots" aria-label={`${correct} af 5 rigtige`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`bd ${i < correct ? "ok" : i < answered ? "miss" : ""}`} />
      ))}
    </span>
  );
}

function Frac({ n, d, big }) {
  return (
    <span className={`frac ${big ? "big" : ""}`}>
      <span className="num">{n}</span>
      <span className="bar" />
      <span className="den">{d}</span>
    </span>
  );
}

function FracInput({ token, vals, setVals, onEnter, disabled, solution, autoFocus }) {
  const v = vals[token.key] || { n: "", d: "" };
  const set = (part) => (e) => {
    const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 3);
    setVals((old) => ({ ...old, [token.key]: { ...(old[token.key] || {}), [part]: val } }));
  };
  const key = (e) => e.key === "Enter" && onEnter();
  const box = (part) =>
    token[part] != null ? (
      <span className="fixed">{token[part]}</span>
    ) : (
      <input
        inputMode="numeric"
        className={`box ${solution ? "solution" : ""}`}
        value={solution ? solution[part] : v[part] || ""}
        onChange={set(part)}
        onKeyDown={key}
        disabled={disabled}
        autoFocus={autoFocus && part === (token.n != null ? "d" : "n")}
        aria-label={part === "n" ? "tæller" : "nævner"}
      />
    );
  return (
    <span className="frac input">
      <span className="num">{box("n")}</span>
      <span className="bar" />
      <span className="den">{box("d")}</span>
    </span>
  );
}

function Home({ onCategory, onFree }) {
  const progress = loadProgress();
  return (
    <div className="home">
      <header className="hero">
        <HeroCircle size={112} />
        <div>
          <h1>Brøkcirklen</h1>
          <p>Læg brikkerne, se brøkerne, og regn med dem.</p>
        </div>
      </header>
      <div className="tiles">
        {Object.entries(CATEGORIES).map(([key, c]) => {
          const p = progress[key] || {};
          const correct = PHASES.reduce((s, ph) => s + (p[ph]?.correct ?? 0), 0);
          const answered = PHASES.reduce((s, ph) => s + (p[ph]?.answered ?? 0), 0);
          return (
            <button key={key} className="tile" style={{ "--c": c.farve }} onClick={() => onCategory(key)}>
              <span className="tile-top">
                <span className="tile-name">{c.navn}</span>
                <span className="tile-arrow">→</span>
              </span>
              <span className="tile-ex">{c.eksempel}</span>
              <span className="tile-progress">
                {PHASES.map((ph) => (
                  <span key={ph} className="tp-col" title={`Del ${ph}: ${c.faser[ph - 1]}`}>
                    <span className="tp-label">{ph}</span>
                    <BestDots best={p[ph]} />
                  </span>
                ))}
              </span>
              <span className="tile-meta">
                {answered === 0 ? "Ikke startet" : `${answered} af 20 lavet · ${correct} rigtige`}
              </span>
            </button>
          );
        })}
      </div>
      <button className="free-link" onClick={onFree}>
        <span>Frit værksted</span>
        <span className="free-sub">Kun cirklen og brikkerne</span>
        <span className="tile-arrow">→</span>
      </button>
    </div>
  );
}

function Category({ cat, onStart, onHome }) {
  const c = CATEGORIES[cat];
  const [progress, setProgress] = useState(() => loadProgress()[cat] || {});
  const reset = () => {
    if (window.confirm(`Nulstil fremskridtet i ${c.navn}?`)) {
      resetProgress(cat);
      setProgress({});
    }
  };
  return (
    <div className="page narrow">
      <TopBar onBack={onHome} backLabel="Forside" />
      <header className="cat-head" style={{ "--c": c.farve }}>
        <h2>{c.navn}</h2>
        <p>{c.eksempel}</p>
      </header>
      <div className="sections">
        {PHASES.map((ph) => {
          const best = progress[ph];
          return (
            <button key={ph} className="section-btn" style={{ "--c": c.farve }} onClick={() => onStart([ph])}>
              <span className="sec-n">{ph}</span>
              <span className="sec-text">
                <span className="sec-name">{c.faser[ph - 1]}</span>
                <span className="sec-desc">{c.beskrivelser[ph - 1]}</span>
              </span>
              <span className="sec-best">
                <BestDots best={best} />
                <span className="sec-score">{best ? `${best.correct}/5` : "–"}</span>
              </span>
              <span className="tile-arrow">→</span>
            </button>
          );
        })}
      </div>
      <div className="cat-actions">
        <button className="btn dark" onClick={() => onStart(PHASES)}>
          Alle 20 opgaver
        </button>
        <span className="spacer" />
        <button className="link-btn" onClick={reset}>
          Nulstil fremskridt
        </button>
      </div>
      <button className="challenge" onClick={() => onStart([UDFORDRING])}>
        <span className="ch-tag">Udfordring</span>
        <span className="ch-name">5 svære papiropgaver</span>
        <span className="ch-desc">Nævnere, der ikke findes i brøkcirklen – fx 7-dele, 9-dele og 24-dele. Tæller ikke med i fremskridtet.</span>
        <span className="tile-arrow">→</span>
      </button>
    </div>
  );
}

function Progress({ tasks, idx, results, color }) {
  const groups = [];
  tasks.forEach((t, i) => {
    if (!groups.length || groups[groups.length - 1].phase !== t.phase) groups.push({ phase: t.phase, idx: [] });
    groups[groups.length - 1].idx.push(i);
  });
  return (
    <div className="progress" style={{ "--c": color }}>
      {groups.map((g) => (
        <div key={g.phase} className="seg-group">
          {g.idx.map((i) => (
            <span
              key={i}
              className={`seg ${i === idx ? "cur" : ""} ${results[i] === true ? "ok" : results[i] === false ? "miss" : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Quiz({ cat, phases, onBack, onStart }) {
  const c = CATEGORIES[cat];
  const [tasks, setTasks] = useState(() => generateSet(cat, phases));
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState([]);
  const [vals, setVals] = useState({});
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | wrong | right | shown
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const fineCursor = useMemo(() => window.matchMedia?.("(pointer: fine)").matches, []);

  // gem bedste resultat pr. delsektion løbende (udfordringen tæller ikke med)
  useEffect(() => {
    phases
      .filter((ph) => ph !== UDFORDRING)
      .forEach((ph) => {
        const ids = tasks.map((t, i) => (t.phase === ph ? i : -1)).filter((i) => i >= 0);
        const answered = ids.filter((i) => results[i] !== undefined).length;
        const correct = ids.filter((i) => results[i] === true).length;
        if (answered > 0) recordBest(cat, ph, answered, correct);
      });
  }, [results]); // eslint-disable-line react-hooks/exhaustive-deps

  const task = tasks[idx];
  const finished = status === "right" || status === "shown";
  const allFilled = task.tokens
    .filter((t) => t.t === "in")
    .every((t) => (t.n != null || vals[t.key]?.n) && (t.d != null || vals[t.key]?.d));

  const check = () => {
    if (finished || !allFilled) return;
    const r = task.check(vals);
    setMsg(r.msg);
    if (r.ok) {
      setStatus("right");
      setResults((old) => {
        const n = [...old];
        n[idx] = tries === 0;
        return n;
      });
    } else {
      setStatus("wrong");
      setTries((t) => t + 1);
    }
  };

  const show = () => {
    setStatus("shown");
    setMsg("Her er et rigtigt svar. Se om du kan forstå det.");
    setResults((old) => {
      const n = [...old];
      n[idx] = false;
      return n;
    });
  };

  const next = () => {
    if (idx === tasks.length - 1) {
      setDone(true);
      return;
    }
    setIdx(idx + 1);
    setVals({});
    setTries(0);
    setStatus("idle");
    setMsg("");
  };

  const restart = () => {
    setTasks(generateSet(cat, phases));
    setIdx(0);
    setResults([]);
    setVals({});
    setTries(0);
    setStatus("idle");
    setMsg("");
    setDone(false);
  };

  const nextBtn = useRef(null);
  useEffect(() => {
    if (finished) nextBtn.current?.focus();
  }, [finished]);

  if (done) {
    const score = results.filter((r) => r === true).length;
    return (
      <div className="page">
        <TopBar onBack={onBack} backLabel={c.navn} />
        <div className="card done-card">
          <h2>Færdig</h2>
          <p className="score">
            <strong>{score}</strong> af {tasks.length} rigtige i første forsøg
          </p>
          <div className="phase-scores">
            {phases.map((ph) => {
              const ids = tasks.map((t, i) => (t.phase === ph ? i : -1)).filter((i) => i >= 0);
              return (
                <div key={ph} className="phase-score">
                  <span className="ps-name">{ph === UDFORDRING ? "Udfordring" : `Del ${ph}: ${c.faser[ph - 1]}`}</span>
                  <span className="ps-dots">
                    {ids.map((i) => (
                      <span key={i} className={`dot ${results[i] ? "ok" : "miss"}`} />
                    ))}
                  </span>
                  <button className="btn ghost sm" onClick={() => onStart([ph])}>
                    Tag igen
                  </button>
                </div>
              );
            })}
          </div>
          <div className="row">
            <button className="btn dark" onClick={restart}>Nye opgaver</button>
            <button className="btn ghost" onClick={onBack}>Til {c.navn.toLowerCase()}</button>
          </div>
        </div>
      </div>
    );
  }

  const challenge = task.phase === UDFORDRING;
  return (
    <div className="page">
      <TopBar onBack={onBack} backLabel={c.navn}>
        <Progress tasks={tasks} idx={idx} results={results} color={c.farve} />
      </TopBar>
      <div className={`quiz ${task.paper ? "paper" : ""}`}>
        <section className="card task-card" style={{ "--c": c.farve }}>
          <div className="task-head">
            <span className="phase-badge">{challenge ? "Udfordring · svære nævnere" : `Del ${task.phase} · ${faseNavn(c, task.phase)}`}</span>
            <span className="task-nr">Opgave {idx + 1} af {tasks.length}</span>
          </div>
          <p className="prompt">{task.prompt}</p>
          <div className="expr" key={idx}>
            {task.tokens.map((t, i) => {
              if (t.t === "frac") return <Frac key={i} n={t.n} d={t.d} big />;
              if (t.t === "op") return <span key={i} className="op">{t.v}</span>;
              if (t.t === "text") return <span key={i} className="txt">{t.v}</span>;
              return (
                <FracInput
                  key={i}
                  token={t}
                  vals={vals}
                  setVals={setVals}
                  onEnter={check}
                  disabled={finished}
                  solution={status === "shown" ? task.solution[t.key] : null}
                  autoFocus={fineCursor && i === task.tokens.findIndex((x) => x.t === "in")}
                />
              );
            })}
          </div>

          <div className={`feedback ${status}`} aria-live="polite">
            {msg}
          </div>

          <div className="row">
            {!finished && (
              <button className="btn dark" onClick={check} disabled={!allFilled}>
                Tjek svar
              </button>
            )}
            {!finished && tries >= 2 && (
              <button className="btn ghost" onClick={show}>Vis svar</button>
            )}
            {finished && (
              <button ref={nextBtn} className="btn dark" onClick={next}>
                {idx === tasks.length - 1 ? "Se resultat" : "Næste opgave →"}
              </button>
            )}
          </div>
        </section>

        {task.paper ? (
          <section className="card paper-card">
            <div className="paper-sheet">
              <span className="paper-tag">{challenge ? "Udfordring" : "Papirmode"}</span>
              <h3>{challenge ? "Nævnere uden for brøkcirklen" : "Cirklen er lagt væk"}</h3>
              <p>
                {challenge
                  ? "Her findes brikkerne ikke. Regn med blyant og papir, og skriv dit svar i felterne."
                  : "Forestil dig brøkcirklen, og regn opgaven med blyant og papir. Skriv dit svar i felterne."}
              </p>
            </div>
          </section>
        ) : (
          <section className="card circle-card">
            <Circle key={tasks.length + "-" + idx + "-" + task.prompt} ctx={task.circle} />
          </section>
        )}
      </div>
    </div>
  );
}

function TopBar({ onBack, backLabel = "Forside", c, children }) {
  return (
    <div className="topbar">
      <button className="btn ghost back" onClick={onBack}>← {backLabel}</button>
      {c && (
        <span className="cat-title" style={{ "--c": c.farve }}>
          {c.navn}
        </span>
      )}
      <div className="topbar-rest">{children}</div>
    </div>
  );
}

function Free({ onHome }) {
  return (
    <div className="page">
      <TopBar onBack={onHome} c={{ navn: "Frit værksted", farve: "#1f5fd6" }} />
      <section className="card circle-card free-card">
        <Circle />
      </section>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState({ name: "home" });
  const home = () => setScreen({ name: "home" });
  const toCat = (cat) => setScreen({ name: "cat", cat });
  const start = (cat) => (phases) => setScreen({ name: "quiz", cat, phases, t: Date.now() });
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);
  let view;
  if (screen.name === "quiz")
    view = (
      <Quiz
        key={screen.cat + screen.t}
        cat={screen.cat}
        phases={screen.phases}
        onBack={() => toCat(screen.cat)}
        onStart={start(screen.cat)}
      />
    );
  else if (screen.name === "cat") view = <Category cat={screen.cat} onStart={start(screen.cat)} onHome={home} />;
  else if (screen.name === "free") view = <Free onHome={home} />;
  else view = <Home onCategory={toCat} onFree={() => setScreen({ name: "free" })} />;
  return (
    <>
      <GlobalDefs />
      {view}
    </>
  );
}
