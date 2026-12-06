/**
 * Additional interactive client-side student calculators & practice utilities:
 * - board-percentage-calculator (Class 10/12 Overall %, Best-of-5, PCM/PCB %, JEE 75% check)
 * - attendance-calculator (75% rule target & safe-bunk planner)
 * - mcq-omr-sheet (Live A/B/C/D OMR sheet + timer + answer-key auto-grader)
 * - exam-countdown-planner (JEE / NEET / UPSC / Boards / SSC / GATE / Custom date planner)
 */

export function renderBoardPercentageCalculator(root: HTMLElement): void {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt"><span>Board / Stream focus</span>
          <select id="bp-board">
            <option value="cbse">CBSE / State Board (5 or 6 Subjects)</option>
            <option value="icse">ICSE / ISC (Best of 5 + English)</option>
            <option value="jee">Class 12 + JEE 75% PCM Eligibility Check</option>
            <option value="neet">Class 12 + NEET 50% PCB Eligibility Check</option>
          </select>
        </label>
        <label class="opt"><span>Max marks per subject</span><input id="bp-max" type="number" min="10" max="200" value="100" /></label>
      </div>
      <div class="pb-calc__grid">
        <label class="opt"><span>English</span><input class="bp-sub" data-name="English" type="number" min="0" value="88" /></label>
        <label class="opt"><span>Physics / Core 1</span><input class="bp-sub" data-name="Physics" type="number" min="0" value="84" /></label>
        <label class="opt"><span>Chemistry / Core 2</span><input class="bp-sub" data-name="Chemistry" type="number" min="0" value="86" /></label>
        <label class="opt"><span>Maths / Core 3</span><input class="bp-sub" data-name="Maths" type="number" min="0" value="91" /></label>
        <label class="opt"><span>Biology / CS / 5th Subject</span><input class="bp-sub" data-name="Bio/CS" type="number" min="0" value="94" /></label>
        <label class="opt"><span>6th Additional Subject (optional)</span><input class="bp-sub" data-name="Extra" type="number" min="0" placeholder="Leave blank if 5" /></label>
      </div>
      <div class="pb-calc__stats" id="bp-out"></div>
      <p class="pb-calc__disclaimer">CBSE division & grade calculated on 100-point normalised subject scores. Always verify JoSAA/CSAB Top-20 percentile tables if below 75%.</p>
    </div>
  `;

  const boardEl = root.querySelector<HTMLSelectElement>('#bp-board')!;
  const maxEl = root.querySelector<HTMLInputElement>('#bp-max')!;
  const subEls = Array.from(root.querySelectorAll<HTMLInputElement>('.bp-sub'));
  const out = root.querySelector<HTMLElement>('#bp-out')!;

  function gradeFor(pct: number): string {
    if (pct >= 91) return 'A1';
    if (pct >= 81) return 'A2';
    if (pct >= 71) return 'B1';
    if (pct >= 61) return 'B2';
    if (pct >= 51) return 'C1';
    if (pct >= 41) return 'C2';
    return pct >= 33 ? 'D' : 'E';
  }

  function update() {
    const maxPer = Math.max(10, Number(maxEl.value) || 100);
    const entered = subEls
      .map((el) => ({ name: el.dataset.name || '', raw: el.value.trim(), val: Number(el.value) }))
      .filter((x) => x.raw !== '' && Number.isFinite(x.val) && x.val >= 0)
      .map((x) => ({ ...x, clamped: Math.min(maxPer, x.val) }));

    if (!entered.length) {
      out.innerHTML = `<div class="stat-card"><span>Enter marks</span><strong>—</strong><small>Fill at least 5 subjects</small></div>`;
      return;
    }

    const total = entered.reduce((a, b) => a + b.clamped, 0);
    const overallPct = (total / (entered.length * maxPer)) * 100;
    const top5 = [...entered].sort((a, b) => b.clamped - a.clamped).slice(0, Math.min(5, entered.length));
    const best5Pct = (top5.reduce((a, b) => a + b.clamped, 0) / (top5.length * maxPer)) * 100;

    // PCM / PCB aggregates
    const phy = Number(subEls[1].value) || 0;
    const chem = Number(subEls[2].value) || 0;
    const math = Number(subEls[3].value) || 0;
    const bioCs = Number(subEls[4].value) || 0;
    const pcmPct = ((phy + chem + math) / (3 * maxPer)) * 100;
    const pcbPct = ((phy + chem + bioCs) / (3 * maxPer)) * 100;

    const focus = boardEl.value;
    const jeeOk = overallPct >= 75;
    const neetOk = pcbPct >= 50;
    const fourthCard =
      focus === 'neet'
        ? `<div class="stat-card"><span>PCB Aggregate (NEET)</span><strong>${pcbPct.toFixed(1)}%</strong><small>${neetOk ? 'Meets 50% Gen PCB norm' : 'Below 50% Gen norm (40% Reserved)'}</small></div>`
        : `<div class="stat-card"><span>PCM Aggregate & JEE 75%</span><strong>${pcmPct.toFixed(1)}%</strong><small>${jeeOk ? 'Overall ≥ 75% (Meets JEE 75% criterion)' : 'Overall < 75% (Check Top-20 %ile)'}</small></div>`;

    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Overall Percentage</span><strong>${overallPct.toFixed(2)}%</strong><small>${total.toFixed(0)} / ${(entered.length * maxPer).toFixed(0)} · Grade ${gradeFor(overallPct)}</small></div>
      <div class="stat-card"><span>Best of ${top5.length} %</span><strong>${best5Pct.toFixed(2)}%</strong><small>Top ${top5.length} subjects</small></div>
      <div class="stat-card"><span>Division</span><strong>${overallPct >= 60 ? 'First (1st)' : overallPct >= 45 ? 'Second' : overallPct >= 33 ? 'Third' : 'Needs Re-exam'}</strong><small>${overallPct >= 75 ? 'With Distinction' : 'Board standard'}</small></div>
      ${fourthCard}
    `;
  }

  root.addEventListener('input', update);
  update();
}

export function renderAttendanceCalculator(root: HTMLElement): void {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt"><span>Classes attended so far</span><input id="at-att" type="number" min="0" value="42" /></label>
        <label class="opt"><span>Total classes held</span><input id="at-held" type="number" min="1" value="60" /></label>
        <label class="opt"><span>Minimum required %</span>
          <select id="at-req">
            <option value="75" selected>75% (CBSE / B.Tech / MBBS / University)</option>
            <option value="80">80% (Strict Lab / Medical)</option>
            <option value="85">85%</option>
            <option value="65">65% (DU / Relaxation)</option>
          </select>
        </label>
      </div>
      <div class="pb-calc__stats" id="at-out"></div>
    </div>
  `;

  const attEl = root.querySelector<HTMLInputElement>('#at-att')!;
  const heldEl = root.querySelector<HTMLInputElement>('#at-held')!;
  const reqEl = root.querySelector<HTMLSelectElement>('#at-req')!;
  const out = root.querySelector<HTMLElement>('#at-out')!;

  function update() {
    const held = Math.max(1, Number(heldEl.value) || 1);
    const att = Math.min(held, Math.max(0, Number(attEl.value) || 0));
    const req = Number(reqEl.value) / 100;
    const pct = (att / held) * 100;

    let actionLabel = 'Status';
    let actionVal = 'On track';
    let actionHint = `Right at ${(req * 100).toFixed(0)}%`;

    if (att / held < req) {
      // (att + x) / (held + x) >= req  => x >= (req * held - att) / (1 - req)
      const needed = Math.ceil((req * held - att) / (1 - req));
      actionLabel = 'Must Attend Consecutively';
      actionVal = `${needed} class${needed === 1 ? '' : 'es'}`;
      actionHint = `Attend next ${needed} straight to reach ${(req * 100).toFixed(0)}%`;
    } else {
      // att / (held + b) >= req => b <= (att - req * held) / req
      const canBunk = Math.floor((att - req * held) / req);
      actionLabel = 'Safe Bunks Available';
      actionVal = `${canBunk} class${canBunk === 1 ? '' : 'es'}`;
      actionHint = canBunk > 0 ? `You can miss ${canBunk} classes and stay ≥ ${(req * 100).toFixed(0)}%` : `Attending next keeps buffer safe`;
    }

    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Current Attendance</span><strong>${pct.toFixed(2)}%</strong><small>${att} / ${held} classes</small></div>
      <div class="stat-card"><span>${actionLabel}</span><strong>${actionVal}</strong><small>${actionHint}</small></div>
      <div class="stat-card"><span>If +10 Attended</span><strong>${(((att + 10) / (held + 10)) * 100).toFixed(1)}%</strong><small>${att + 10} / ${held + 10} classes</small></div>
    `;
  }

  root.addEventListener('input', update);
  update();
}

export function renderMcqOmrSheet(root: HTMLElement): void {
  const SAVE_KEY = 'pb-omr-state-v1';
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt"><span>Exam template</span>
          <select id="omr-preset">
            <option value="180,4,1">NEET UG (180 Qs · +4/−1)</option>
            <option value="75,4,1">JEE Main (75 Qs · +4/−1)</option>
            <option value="100,2,0.6667">UPSC Prelims (100 Qs · +2/−0.66)</option>
            <option value="100,2,0.5">SSC / Govt (100 Qs · +2/−0.5)</option>
            <option value="50,4,1">Quick 50Q Practice (+4/−1)</option>
            <option value="30,1,0">30Q Board / Quiz (+1/0)</option>
          </select>
        </label>
        <div class="opt">
          <span>Stopwatch / Session</span>
          <div style="display:flex;gap:8px;align-items:center">
            <strong id="omr-clock" style="font-family:var(--font-mono);font-size:1.15rem;min-width:74px">00:00:00</strong>
            <button type="button" class="btn btn--ghost" id="omr-timer-btn" style="padding:0.42rem 0.8rem;font-size:0.82rem">▶ Start</button>
            <button type="button" class="btn btn--ghost" id="omr-clear-btn" style="padding:0.42rem 0.8rem;font-size:0.82rem">Clear Sheet</button>
          </div>
        </div>
      </div>

      <div class="pb-calc__stats" id="omr-stats"></div>

      <div id="omr-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;max-height:380px;overflow-y:auto;padding:8px;border:1px solid var(--border);border-radius:12px;background:var(--bg-soft)"></div>

      <details style="border:1px solid var(--border);border-radius:12px;padding:12px;background:var(--bg-elev)">
        <summary style="cursor:pointer;font-weight:700;font-family:var(--font-ui)">Check Score Against Answer Key (optional)</summary>
        <div style="margin-top:10px;display:grid;gap:8px">
          <label class="opt"><span>Paste answers in order (e.g. "ABCDABCD..." or "1A 2B 3D...")</span>
            <input id="omr-key-input" type="text" placeholder="ABCDAB..." />
          </label>
          <div id="omr-grade-out" class="pb-calc__stats"></div>
        </div>
      </details>
    </div>
  `;

  const presetEl = root.querySelector<HTMLSelectElement>('#omr-preset')!;
  const gridEl = root.querySelector<HTMLElement>('#omr-grid')!;
  const statsEl = root.querySelector<HTMLElement>('#omr-stats')!;
  const clockEl = root.querySelector<HTMLElement>('#omr-clock')!;
  const timerBtn = root.querySelector<HTMLButtonElement>('#omr-timer-btn')!;
  const clearBtn = root.querySelector<HTMLButtonElement>('#omr-clear-btn')!;
  const keyInput = root.querySelector<HTMLInputElement>('#omr-key-input')!;
  const gradeOut = root.querySelector<HTMLElement>('#omr-grade-out')!;

  let answers: Record<number, string> = {};
  let sec = 0;
  let running = false;
  let iv: number | null = null;

  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    if (saved.preset) presetEl.value = saved.preset;
    if (saved.answers) answers = saved.answers;
  } catch {}

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ preset: presetEl.value, answers }));
    } catch {}
  }

  function getConfig() {
    const [count, pos, neg] = presetEl.value.split(',').map(Number);
    return { count, pos, neg };
  }

  function renderClock() {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    clockEl.textContent = `${h}:${m}:${s}`;
  }

  timerBtn.addEventListener('click', () => {
    running = !running;
    if (running) {
      timerBtn.textContent = '⏸ Pause';
      iv = window.setInterval(() => {
        sec++;
        renderClock();
      }, 1000);
    } else {
      timerBtn.textContent = '▶ Resume';
      if (iv) clearInterval(iv);
      iv = null;
    }
  });

  function updateSummary() {
    const { count, pos, neg } = getConfig();
    let marked = 0;
    for (let i = 1; i <= count; i++) if (answers[i]) marked++;
    statsEl.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Attempted</span><strong>${marked} / ${count}</strong><small>${count - marked} unattempted</small></div>
      <div class="stat-card"><span>Max Score</span><strong>${(count * pos).toFixed(0)}</strong><small>+${pos} / −${neg.toFixed(2)}</small></div>
    `;
    gradeKey();
  }

  function parseAnswerKey(raw: string): Record<number, string> {
    const up = raw.toUpperCase();
    const pairMatches = Array.from(up.matchAll(/(\d+)\s*[:.\-\s]?\s*([ABCD])/g));
    const parsed: Record<number, string> = {};
    if (pairMatches.length >= 2) {
      for (const m of pairMatches) parsed[Number(m[1])] = m[2];
      return parsed;
    }
    const seq = up.replace(/[^ABCD]/g, '');
    for (let i = 0; i < seq.length; i++) parsed[i + 1] = seq[i];
    return parsed;
  }

  function gradeKey() {
    const raw = keyInput.value.trim();
    if (!raw) {
      gradeOut.innerHTML = '';
      return;
    }
    const { count, pos, neg } = getConfig();
    const keyMap = parseAnswerKey(raw);
    let right = 0;
    let wrong = 0;
    for (let q = 1; q <= count; q++) {
      if (!answers[q] || !keyMap[q]) continue;
      if (answers[q] === keyMap[q]) right++;
      else wrong++;
    }
    const score = right * pos - wrong * neg;
    const acc = right + wrong > 0 ? (right / (right + wrong)) * 100 : 0;
    gradeOut.innerHTML = `
      <div class="stat-card stat-card--accent"><span>OMR Net Score</span><strong>${score.toFixed(2)}</strong><small>${right} right · ${wrong} wrong</small></div>
      <div class="stat-card"><span>Accuracy</span><strong>${acc.toFixed(1)}%</strong><small>${Object.keys(keyMap).length} key entries checked</small></div>
    `;
  }

  function buildGrid() {
    const { count } = getConfig();
    const frag = document.createDocumentFragment();
    for (let q = 1; q <= count; q++) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:8px;background:var(--bg-elev);border:1px solid var(--border);font-family:var(--font-ui);font-size:0.8rem;';
      row.innerHTML = `<span style="font-weight:700;min-width:28px;color:var(--fg-muted)">${q}.</span>`;
      ['A', 'B', 'C', 'D'].forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt;
        b.dataset.q = String(q);
        b.dataset.opt = opt;
        const active = answers[q] === opt;
        b.style.cssText = `width:28px;height:28px;border-radius:999px;font-weight:700;font-size:0.75rem;border:1px solid ${active ? 'var(--accent)' : 'var(--border-strong)'};background:${active ? 'var(--accent)' : 'var(--bg-soft)'};color:${active ? 'var(--accent-fg)' : 'var(--fg)'};`;
        row.appendChild(b);
      });
      frag.appendChild(row);
    }
    gridEl.replaceChildren(frag);
    updateSummary();
  }

  gridEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-q]');
    if (!btn) return;
    const q = Number(btn.dataset.q);
    const opt = btn.dataset.opt!;
    answers[q] = answers[q] === opt ? '' : opt;
    if (!answers[q]) delete answers[q];
    save();
    const siblings = btn.parentElement?.querySelectorAll<HTMLButtonElement>('button[data-opt]') ?? [];
    siblings.forEach((s) => {
      const on = answers[q] === s.dataset.opt;
      s.style.borderColor = on ? 'var(--accent)' : 'var(--border-strong)';
      s.style.background = on ? 'var(--accent)' : 'var(--bg-soft)';
      s.style.color = on ? 'var(--accent-fg)' : 'var(--fg)';
    });
    updateSummary();
  });

  clearBtn.addEventListener('click', () => {
    answers = {};
    sec = 0;
    renderClock();
    save();
    buildGrid();
  });

  presetEl.addEventListener('change', () => {
    save();
    buildGrid();
  });
  keyInput.addEventListener('input', gradeKey);
  buildGrid();
}

export function renderExamCountdownPlanner(root: HTMLElement): void {
  const now = new Date();
  const futureDefault = new Date(now.getTime() + 90 * 86400_000).toISOString().slice(0, 10);
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt"><span>Exam target name</span><input id="ec-name" type="text" value="JEE / NEET / UPSC / Boards" /></label>
        <label class="opt"><span>Exam date</span><input id="ec-date" type="date" value="${futureDefault}" /></label>
        <label class="opt"><span>Chapters left to cover</span><input id="ec-ch" type="number" min="1" value="65" /></label>
        <label class="opt"><span>Mock tests planned</span><input id="ec-mocks" type="number" min="0" value="20" /></label>
      </div>
      <div class="pb-calc__stats" id="ec-out"></div>
    </div>
  `;

  const nameEl = root.querySelector<HTMLInputElement>('#ec-name')!;
  const dateEl = root.querySelector<HTMLInputElement>('#ec-date')!;
  const chEl = root.querySelector<HTMLInputElement>('#ec-ch')!;
  const mocksEl = root.querySelector<HTMLInputElement>('#ec-mocks')!;
  const out = root.querySelector<HTMLElement>('#ec-out')!;

  function update() {
    const target = new Date(`${dateEl.value}T00:00:00`);
    const days = Math.max(1, Math.ceil((target.getTime() - Date.now()) / 86400_000));
    const weeks = (days / 7).toFixed(1);
    const ch = Math.max(1, Number(chEl.value) || 1);
    const mocks = Math.max(0, Number(mocksEl.value) || 0);
    // Keep 20% buffer for full syllabus final revision
    const studyDays = Math.max(1, Math.round(days * 0.8));
    const revDays = Math.max(0, days - studyDays);
    const chPerWeek = ((ch / studyDays) * 7).toFixed(1);
    const daysPerMock = mocks > 0 ? Math.max(1, Math.floor(days / mocks)) : 0;

    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Days Left</span><strong>${days} days</strong><small>${weeks} weeks to ${nameEl.value || 'Exam'}</small></div>
      <div class="stat-card"><span>Syllabus Speed Needed</span><strong>${chPerWeek} ch / week</strong><small>${studyDays} study days (${revDays}d revision buffer)</small></div>
      <div class="stat-card"><span>Mock Test Cadence</span><strong>${mocks > 0 ? `1 mock every ${daysPerMock}d` : '0 mocks'}</strong><small>${mocks} total tests planned</small></div>
      <div class="stat-card"><span>PYQ + Notes Mode</span><strong>Daily ${Math.max(15, Math.round((ch * 30) / days))} Qs</strong><small>Recommended minimum pace</small></div>
    `;
  }

  root.addEventListener('input', update);
  update();
}
