/**
 * Interactive client-side Competitive Exam Calculators & Student Utilities.
 * Mounted inside ToolShell when a tool has `accept: 'none'`.
 * Zero backend calls — instant deterministic & transparent formulas.
 */

import {
  renderBoardPercentageCalculator,
  renderAttendanceCalculator,
  renderMcqOmrSheet,
  renderExamCountdownPlanner,
} from './student-calculators';

export function mountCalculator(root: HTMLElement, slug: string): void {
  root.classList.remove('is-hidden');
  switch (slug) {
    case 'answer-key-calculator':
      renderAnswerKeyCalculator(root);
      break;
    case 'rank-percentile-predictor':
      renderRankPredictor(root);
      break;
    case 'exam-eligibility-calculator':
      renderEligibilityChecker(root);
      break;
    case 'cgpa-to-percentage':
      renderCgpaConverter(root);
      break;
    case 'word-character-counter':
      renderWordCounter(root);
      break;
    case 'board-percentage-calculator':
      renderBoardPercentageCalculator(root);
      break;
    case 'attendance-calculator':
      renderAttendanceCalculator(root);
      break;
    case 'mcq-omr-sheet':
      renderMcqOmrSheet(root);
      break;
    case 'exam-countdown-planner':
      renderExamCountdownPlanner(root);
      break;
    default:
      root.innerHTML = `<p class="calc-note">Calculator ready.</p>`;
  }
}

function renderAnswerKeyCalculator(root: HTMLElement) {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt">
          <span>Exam marking scheme</span>
          <select id="ak-scheme">
            <option value="4,-1,180">NEET UG (+4 / −1, 180 Qs, 720 max)</option>
            <option value="4,-1,75">JEE Main (+4 / −1, 75 Qs, 300 max)</option>
            <option value="2,-0.6667,100">UPSC CSE Prelims GS (+2 / −0.66, 100 Qs, 200 max)</option>
            <option value="2,-0.5,100">SSC CGL Tier 1 (+2 / −0.5, 100 Qs, 200 max)</option>
            <option value="3,-1,150">SSC CGL Tier 2 (+3 / −1, 150 Qs, 450 max)</option>
            <option value="1,-0.25,100">IBPS / SBI Prelims (+1 / −0.25, 100 Qs)</option>
            <option value="5,-1,50">CUET Domain (+5 / −1, 50 Qs, 250 max)</option>
            <option value="custom">Custom marking scheme</option>
          </select>
        </label>
        <label class="opt"><span>Correct answers</span><input id="ak-right" type="number" min="0" value="120" /></label>
        <label class="opt"><span>Wrong answers</span><input id="ak-wrong" type="number" min="0" value="25" /></label>
        <label class="opt"><span>Unattempted / Skipped</span><input id="ak-skip" type="number" min="0" value="35" /></label>
        <label class="opt ak-custom" style="display:none"><span>Marks per correct</span><input id="ak-pos" type="number" step="0.25" value="4" /></label>
        <label class="opt ak-custom" style="display:none"><span>Negative marks per wrong (positive number)</span><input id="ak-neg" type="number" step="0.01" value="1" /></label>
      </div>
      <div class="pb-calc__stats" id="ak-out"></div>
    </div>
  `;

  const scheme = root.querySelector<HTMLSelectElement>('#ak-scheme')!;
  const rightEl = root.querySelector<HTMLInputElement>('#ak-right')!;
  const wrongEl = root.querySelector<HTMLInputElement>('#ak-wrong')!;
  const skipEl = root.querySelector<HTMLInputElement>('#ak-skip')!;
  const posEl = root.querySelector<HTMLInputElement>('#ak-pos')!;
  const negEl = root.querySelector<HTMLInputElement>('#ak-neg')!;
  const out = root.querySelector<HTMLElement>('#ak-out')!;
  const customEls = root.querySelectorAll<HTMLElement>('.ak-custom');

  function update() {
    const isCustom = scheme.value === 'custom';
    customEls.forEach((el) => (el.style.display = isCustom ? '' : 'none'));
    let pos = Number(posEl.value) || 0;
    let neg = Number(negEl.value) || 0;
    if (!isCustom) {
      const [p, n] = scheme.value.split(',').map(Number);
      pos = p;
      neg = Math.abs(n);
    }
    const r = Math.max(0, Number(rightEl.value) || 0);
    const w = Math.max(0, Number(wrongEl.value) || 0);
    const s = Math.max(0, Number(skipEl.value) || 0);
    const attempted = r + w;
    const totalQ = attempted + s;
    const net = r * pos - w * neg;
    const maxScore = totalQ * pos;
    const acc = attempted > 0 ? (r / attempted) * 100 : 0;
    const lost = w * neg;

    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Net Score</span><strong>${net.toFixed(2)}</strong><small>out of ${maxScore.toFixed(0)}</small></div>
      <div class="stat-card"><span>Accuracy</span><strong>${acc.toFixed(1)}%</strong><small>${r} / ${attempted} attempted</small></div>
      <div class="stat-card"><span>Marks Lost to Negative</span><strong>−${lost.toFixed(2)}</strong><small>${w} wrong × ${neg.toFixed(2)}</small></div>
      <div class="stat-card"><span>Positive Raw</span><strong>+${(r * pos).toFixed(1)}</strong><small>${s} unattempted</small></div>
    `;
  }
  scheme.addEventListener('change', () => {
    if (scheme.value !== 'custom') {
      const [, , totalQ] = scheme.value.split(',').map(Number);
      if (totalQ > 0) {
        const r = Math.round(totalQ * 0.65);
        const w = Math.round(totalQ * 0.15);
        rightEl.value = String(r);
        wrongEl.value = String(w);
        skipEl.value = String(Math.max(0, totalQ - r - w));
      }
    }
    update();
  });
  [rightEl, wrongEl, skipEl, posEl, negEl].forEach((el) => el.addEventListener('input', update));
  update();
}

function renderRankPredictor(root: HTMLElement) {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt">
          <span>Exam</span>
          <select id="rp-exam">
            <option value="jee">JEE Main (B.E./B.Tech, out of 300)</option>
            <option value="neet">NEET UG (out of 720)</option>
            <option value="gate">GATE (out of 100)</option>
            <option value="cuet">CUET UG (Normalized / Subject out of 250)</option>
          </select>
        </label>
        <label class="opt">
          <span>Your Marks</span>
          <input id="rp-marks" type="number" step="0.5" value="165" />
        </label>
        <label class="opt">
          <span>Category</span>
          <select id="rp-cat">
            <option value="GEN">General (UR)</option>
            <option value="EWS">Gen-EWS</option>
            <option value="OBC">OBC-NCL</option>
            <option value="SC">SC</option>
            <option value="ST">ST</option>
          </select>
        </label>
      </div>
      <div class="pb-calc__stats" id="rp-out"></div>
      <p class="pb-calc__disclaimer">Estimates use recent NTA/IIT score-vs-percentile normalization trends (~14L JEE / ~23L NEET candidates). Actual rank varies by shift difficulty and tie-breakers.</p>
    </div>
  `;

  const examEl = root.querySelector<HTMLSelectElement>('#rp-exam')!;
  const marksEl = root.querySelector<HTMLInputElement>('#rp-marks')!;
  const catEl = root.querySelector<HTMLSelectElement>('#rp-cat')!;
  const out = root.querySelector<HTMLElement>('#rp-out')!;

  function interpolate(val: number, pts: [number, number][]): number {
    if (val >= pts[0][0]) return pts[0][1];
    if (val <= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      if (val <= x1 && val >= x2) {
        const t = (val - x2) / (x1 - x2);
        return y2 + t * (y1 - y2);
      }
    }
    return pts[pts.length - 1][1];
  }

  function update() {
    const ex = examEl.value;
    const cat = catEl.value;
    let m = Number(marksEl.value) || 0;

    if (ex === 'jee') {
      m = Math.max(-75, Math.min(300, m));
      const pct = interpolate(m, [
        [285, 99.99], [250, 99.9], [220, 99.6], [190, 99.1], [165, 98.2],
        [140, 96.8], [115, 94.5], [95, 91.5], [75, 86.0], [55, 76.0], [30, 55.0], [0, 20.0],
      ]);
      const total = 1_420_000;
      const rank = Math.max(1, Math.round(((100 - pct) / 100) * total));
      const cutoff = cat === 'GEN' ? 93.2 : cat === 'EWS' ? 81.3 : cat === 'OBC' ? 79.7 : cat === 'SC' ? 60.1 : 46.7;
      const qual = pct >= cutoff ? 'Likely Eligible for JEE Advanced' : 'Below typical JEE Adv cutoff';
      out.innerHTML = `
        <div class="stat-card stat-card--accent"><span>Est. Percentile</span><strong>${pct.toFixed(2)}%ile</strong><small>Score ${m}/300</small></div>
        <div class="stat-card"><span>Est. AIR Range</span><strong>${Math.max(1, Math.round(rank * 0.85)).toLocaleString('en-IN')} – ${Math.round(rank * 1.15).toLocaleString('en-IN')}</strong><small>Based on ~14.2L test takers</small></div>
        <div class="stat-card"><span>JEE Adv Status (${cat})</span><strong>${pct >= cutoff ? 'Qualifying' : 'Borderline/Below'}</strong><small>${qual} (~${cutoff}%ile)</small></div>
      `;
    } else if (ex === 'neet') {
      m = Math.max(-180, Math.min(720, m));
      const rank = Math.round(
        interpolate(m, [
          [715, 50], [700, 1200], [680, 6500], [650, 24000], [620, 52000],
          [580, 98000], [540, 155000], [480, 250000], [400, 420000], [300, 720000], [165, 1150000], [50, 2100000],
        ]),
      );
      const pct = Math.max(1, Math.min(99.99, (1 - rank / 2_350_000) * 100));
      const qualMark = cat === 'GEN' || cat === 'EWS' ? 164 : 129;
      out.innerHTML = `
        <div class="stat-card stat-card--accent"><span>Est. NEET AIR</span><strong>${Math.max(1, Math.round(rank * 0.88)).toLocaleString('en-IN')} – ${Math.round(rank * 1.12).toLocaleString('en-IN')}</strong><small>Score ${m}/720</small></div>
        <div class="stat-card"><span>Est. Percentile</span><strong>${pct.toFixed(2)}%ile</strong><small>~23.5L candidates</small></div>
        <div class="stat-card"><span>MBBS Govt Outlook</span><strong>${m >= 630 ? 'Competitive (AIQ/State)' : m >= 580 ? 'State Quota Watch' : m >= qualMark ? 'Qualified (BDS/Private)' : 'Below Cutoff'}</strong><small>Qualifying mark ~${qualMark}</small></div>
      `;
    } else if (ex === 'gate') {
      m = Math.max(-33, Math.min(100, m));
      const score = Math.min(1000, Math.max(0, Math.round(350 + (m / 85) * 650)));
      const qual = cat === 'GEN' ? 28 : cat === 'OBC' || cat === 'EWS' ? 25.2 : 18.7;
      out.innerHTML = `
        <div class="stat-card stat-card--accent"><span>Est. GATE Score</span><strong>${score} / 1000</strong><small>Raw ${m}/100</small></div>
        <div class="stat-card"><span>Qualifying Status (${cat})</span><strong>${m >= qual ? 'Likely Qualified' : 'Below Typical Cutoff'}</strong><small>Typical cutoff ~${qual}</small></div>
        <div class="stat-card"><span>PSU / IIT Outlook</span><strong>${score >= 750 ? 'Top IITs & PSUs' : score >= 600 ? 'IIT / NIT M.Tech' : score >= 450 ? 'NIT / IIIT Rounds' : 'Check state counselling'}</strong><small>Varies by paper (CS/EC/ME/EE)</small></div>
      `;
    } else {
      m = Math.max(-50, Math.min(250, m));
      const pct = Math.max(0, Math.min(100, (m / 250) * 100));
      out.innerHTML = `
        <div class="stat-card stat-card--accent"><span>Subject Score %</span><strong>${pct.toFixed(1)}%</strong><small>${m}/250 marks</small></div>
        <div class="stat-card"><span>DU North Campus Band</span><strong>${m >= 225 ? 'Strong Top-College Band' : m >= 195 ? 'Mid/South Campus Band' : 'Check course cutoffs'}</strong><small>Add all 3–4 CUET domains for total</small></div>
      `;
    }
  }
  [examEl, marksEl, catEl].forEach((el) => el.addEventListener('input', update));
  update();
}

function renderEligibilityChecker(root: HTMLElement) {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt"><span>Date of Birth</span><input id="el-dob" type="date" value="2003-06-15" /></label>
        <label class="opt">
          <span>Category</span>
          <select id="el-cat">
            <option value="GEN">General / EWS (0 yr relaxation)</option>
            <option value="OBC">OBC-NCL (+3 yrs relaxation)</option>
            <option value="SCST">SC / ST (+5 yrs relaxation)</option>
            <option value="PWD">PwBD (+10 yrs relaxation)</option>
          </select>
        </label>
        <label class="opt"><span>Target Exam Year</span><input id="el-year" type="number" min="2026" max="2035" value="2027" /></label>
      </div>
      <div class="pb-calc__table-wrap" id="el-out"></div>
    </div>
  `;

  const dobEl = root.querySelector<HTMLInputElement>('#el-dob')!;
  const catEl = root.querySelector<HTMLSelectElement>('#el-cat')!;
  const yearEl = root.querySelector<HTMLInputElement>('#el-year')!;
  const out = root.querySelector<HTMLElement>('#el-out')!;

  function ageOn(dob: Date, ref: Date): number {
    let age = ref.getFullYear() - dob.getFullYear();
    const m = ref.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && ref.getDate() < dob.getDate())) age--;
    return age;
  }

  function update() {
    const dob = new Date(dobEl.value);
    const yr = Number(yearEl.value) || 2027;
    if (Number.isNaN(dob.getTime())) return;
    const cat = catEl.value;
    const relax = cat === 'OBC' ? 3 : cat === 'SCST' ? 5 : cat === 'PWD' ? 10 : 0;

    const exams = [
      { name: 'UPSC CSE (IAS/IPS)', ref: new Date(yr, 7, 1), min: 21, max: 32 + relax, attempts: cat === 'GEN' ? '6' : cat === 'OBC' ? '9' : 'Unlimited' },
      { name: 'SSC CGL (Group B/C)', ref: new Date(yr, 7, 1), min: 18, max: 30 + relax, attempts: 'Unlimited up to max age' },
      { name: 'IBPS / SBI PO', ref: new Date(yr, 7, 1), min: 20, max: 30 + relax, attempts: cat === 'GEN' ? '4 (SBI)' : '7–Unlimited' },
      { name: 'NEET UG', ref: new Date(yr, 11, 31), min: 17, max: 99, attempts: 'No upper age / attempt limit' },
      { name: 'JEE Main', ref: new Date(yr, 0, 1), min: 15, max: 99, attempts: '3 consecutive years from Class 12' },
      { name: 'UPSC NDA', ref: new Date(yr, 6, 1), min: 16, max: 19, attempts: 'Unmarried; strict 16.5–19.5 window' },
    ];

    const rows = exams.map((e) => {
      const a = ageOn(dob, e.ref);
      const ok = a >= e.min && a <= e.max;
      return `<tr>
        <td><strong>${e.name}</strong></td>
        <td>${a} yrs</td>
        <td>${e.min}–${e.max >= 99 ? 'No limit' : `${e.max} yrs`}</td>
        <td>${e.attempts}</td>
        <td><span class="el-badge ${ok ? 'el-badge--ok' : 'el-badge--no'}">${ok ? 'Eligible' : a < e.min ? 'Too young' : 'Over age'}</span></td>
      </tr>`;
    }).join('');

    out.innerHTML = `
      <table class="layout-table" style="margin-top:12px">
        <thead><tr><th>Exam (${yr})</th><th>Your Age</th><th>Allowed Age</th><th>Attempts</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }
  [dobEl, catEl, yearEl].forEach((el) => el.addEventListener('input', update));
  update();
}

function renderCgpaConverter(root: HTMLElement) {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt">
          <span>Board / University Formula</span>
          <select id="cg-board">
            <option value="cbse">CBSE / Standard 9.5× (CGPA × 9.5)</option>
            <option value="vtu">VTU ((CGPA − 0.75) × 10)</option>
            <option value="aktu">AKTU / Direct 10× (CGPA × 10)</option>
            <option value="mumbai">Mumbai University (7.1 × CGPA + 11)</option>
            <option value="du">Delhi University (CGPA × 9.5 / 10)</option>
          </select>
        </label>
        <label class="opt"><span>Enter CGPA / SGPA (out of 10)</span><input id="cg-val" type="number" step="0.01" min="0" max="10" value="8.6" /></label>
      </div>
      <div class="pb-calc__stats" id="cg-out"></div>
    </div>
  `;
  const boardEl = root.querySelector<HTMLSelectElement>('#cg-board')!;
  const valEl = root.querySelector<HTMLInputElement>('#cg-val')!;
  const out = root.querySelector<HTMLElement>('#cg-out')!;

  function update() {
    const g = Math.max(0, Math.min(10, Number(valEl.value) || 0));
    const b = boardEl.value;
    let pct = g * 9.5;
    let formula = 'CGPA × 9.5';
    if (b === 'vtu') {
      pct = Math.max(0, (g - 0.75) * 10);
      formula = '(CGPA − 0.75) × 10';
    } else if (b === 'aktu') {
      pct = g * 10;
      formula = 'CGPA × 10';
    } else if (b === 'mumbai') {
      pct = Math.min(100, 7.1 * g + 11);
      formula = '7.1 × CGPA + 11';
    } else if (b === 'du') {
      pct = g * 9.5;
      formula = 'CGPA × 9.5 (9.5 for older CBCS, 10 for NEP)';
    }
    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Equivalent Percentage</span><strong>${pct.toFixed(2)}%</strong><small>${formula}</small></div>
      <div class="stat-card"><span>Division</span><strong>${pct >= 75 ? 'Distinction' : pct >= 60 ? 'First Class' : pct >= 50 ? 'Second Class' : 'Pass'}</strong><small>Standard Indian classification</small></div>
    `;
  }
  [boardEl, valEl].forEach((el) => el.addEventListener('input', update));
  update();
}

function renderWordCounter(root: HTMLElement) {
  root.innerHTML = `
    <div class="pb-calc">
      <div class="pb-calc__grid">
        <label class="opt">
          <span>Exam / Form Limit Preset</span>
          <select id="wc-limit">
            <option value="0">No limit (Free count)</option>
            <option value="150">UPSC Mains (150 words)</option>
            <option value="250">UPSC Mains (250 words)</option>
            <option value="500">IIM / CAT SOP Box (500 characters)</option>
            <option value="1000">UPSC Essay / DAF (1000 words)</option>
            <option value="2000">Scholarship Essay (2000 characters)</option>
          </select>
        </label>
      </div>
      <textarea id="wc-text" rows="6" placeholder="Paste or type your UPSC answer, SOP, or application text here..." style="width:100%;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--fg);font:inherit"></textarea>
      <div class="pb-calc__stats" id="wc-out"></div>
    </div>
  `;
  const limitEl = root.querySelector<HTMLSelectElement>('#wc-limit')!;
  const textEl = root.querySelector<HTMLTextAreaElement>('#wc-text')!;
  const out = root.querySelector<HTMLElement>('#wc-out')!;

  function update() {
    const txt = textEl.value;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const chars = txt.length;
    const charsNoSpace = txt.replace(/\s/g, '').length;
    const sentences = txt.trim() ? txt.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const limit = Number(limitEl.value);
    const note = limit > 0 ? (limit === 500 || limit === 2000 ? `${chars}/${limit} chars` : `${words}/${limit} words`) : `${Math.max(1, Math.ceil(words / 200))} min read`;

    out.innerHTML = `
      <div class="stat-card stat-card--accent"><span>Words</span><strong>${words}</strong><small>${note}</small></div>
      <div class="stat-card"><span>Characters</span><strong>${chars}</strong><small>${charsNoSpace} without spaces</small></div>
      <div class="stat-card"><span>Sentences</span><strong>${sentences}</strong><small>Avg ${sentences ? (words / sentences).toFixed(1) : 0} words/sentence</small></div>
    `;
  }
  [limitEl, textEl].forEach((el) => el.addEventListener('input', update));
  update();
}
