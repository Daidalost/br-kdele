import { useEffect, useMemo, useRef, useState } from "react";
import Circle, { HeroCircle, GlobalDefs } from "./Circle.jsx";
import { CATEGORIES, generateSet } from "./tasks.js";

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

function Home({ onStart, onFree }) {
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
        {Object.entries(CATEGORIES).map(([key, c]) => (
          <button key={key} className="tile" style={{ "--c": c.farve }} onClick={() => onStart(key)}>
            <span className="tile-top">
              <span className="tile-name">{c.navn}</span>
              <span className="tile-arrow">→</span>
            </span>
            <span className="tile-ex">{c.eksempel}</span>
            <span className="tile-meta">20 opgaver · 4 dele</span>
          </button>
        ))}
      </div>
      <button className="free-link" onClick={onFree}>
        <span>Frit værksted</span>
        <span className="free-sub">Kun cirklen og brikkerne</span>
        <span className="tile-arrow">→</span>
      </button>
    </div>
  );
}

function Progress({ tasks, idx, results, color }) {
  return (
    <div className="progress" style={{ "--c": color }}>
      {[0, 1, 2, 3].map((g) => (
        <div key={g} className="seg-group">
          {tasks.slice(g * 5, g * 5 + 5).map((_, k) => {
            const i = g * 5 + k;
            return (
              <span
                key={i}
                className={`seg ${i === idx ? "cur" : ""} ${results[i] === true ? "ok" : results[i] === false ? "miss" : ""}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Quiz({ cat, onHome }) {
  const c = CATEGORIES[cat];
  const [tasks, setTasks] = useState(() => generateSet(cat));
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState([]);
  const [vals, setVals] = useState({});
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | wrong | right | shown
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const fineCursor = useMemo(() => window.matchMedia?.("(pointer: fine)").matches, []);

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
    setTasks(generateSet(cat));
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
        <TopBar c={c} onHome={onHome} />
        <div className="card done-card">
          <h2>Færdig</h2>
          <p className="score">
            <strong>{score}</strong> af 20 rigtige i første forsøg
          </p>
          <div className="phase-scores">
            {c.faser.map((f, p) => (
              <div key={p} className="phase-score">
                <span className="ps-name">Del {p + 1}: {f}</span>
                <span className="ps-dots">
                  {results.slice(p * 5, p * 5 + 5).map((r, i) => (
                    <span key={i} className={`dot ${r ? "ok" : "miss"}`} />
                  ))}
                </span>
              </div>
            ))}
          </div>
          <div className="row">
            <button className="btn dark" onClick={restart}>Nye opgaver</button>
            <button className="btn ghost" onClick={onHome}>Til forsiden</button>
          </div>
        </div>
      </div>
    );
  }

  const phaseIdx = task.phase - 1;
  return (
    <div className="page">
      <TopBar c={c} onHome={onHome}>
        <Progress tasks={tasks} idx={idx} results={results} color={c.farve} />
      </TopBar>
      <div className={`quiz ${task.paper ? "paper" : ""}`}>
        <section className="card task-card" style={{ "--c": c.farve }}>
          <div className="task-head">
            <span className="phase-badge">Del {task.phase} · {c.faser[phaseIdx]}</span>
            <span className="task-nr">Opgave {idx + 1} af 20</span>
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
              <span className="paper-tag">Papirmode</span>
              <h3>Cirklen er lagt væk</h3>
              <p>Regn opgaven med blyant og papir, og skriv dit svar i felterne.</p>
            </div>
          </section>
        ) : (
          <section className="card circle-card">
            <Circle key={tasks.length + "-" + idx + "-" + task.prompt} steps={task.steps} />
          </section>
        )}
      </div>
    </div>
  );
}

function TopBar({ c, onHome, children }) {
  return (
    <div className="topbar">
      <button className="btn ghost back" onClick={onHome}>← Forside</button>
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
      <TopBar c={{ navn: "Frit værksted", farve: "#1f5fd6" }} onHome={onHome} />
      <section className="card circle-card free-card">
        <Circle />
      </section>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState({ name: "home" });
  const home = () => setScreen({ name: "home" });
  let view;
  if (screen.name === "quiz") view = <Quiz key={screen.cat + screen.t} cat={screen.cat} onHome={home} />;
  else if (screen.name === "free") view = <Free onHome={home} />;
  else view = <Home onStart={(cat) => setScreen({ name: "quiz", cat, t: Date.now() })} onFree={() => setScreen({ name: "free" })} />;
  return (
    <>
      <GlobalDefs />
      {view}
    </>
  );
}
