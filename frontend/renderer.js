const SYMPTOM_CATEGORIES = {
  "👁 Eyes": ["redness_of_eyes","watering_from_eyes","yellowing_of_eyes","blurred_and_distorted_vision","visual_disturbances","puffy_face_and_eyes","sunken_eyes","pain_behind_the_eyes"],
  "👃 Nose": ["continuous_sneezing","runny_nose","sinus_pressure","congestion","loss_of_smell","red_sore_around_nose"],
  "🫁 Respiratory": ["breathlessness","cough","phlegm","mucoid_sputum","rusty_sputum","blood_in_sputum","chest_pain","fast_heart_rate"],
  "🤢 Stomach": ["stomach_pain","acidity","indigestion","nausea","vomiting","diarrhoea","constipation","abdominal_pain","loss_of_appetite","passage_of_gases","belly_pain","stomach_bleeding","distention_of_abdomen","swelling_of_stomach","fluid_overload","fluid_overload_1","acute_liver_failure"],
  "🩺 Skin": ["itching","skin_rash","nodal_skin_eruptions","yellowish_skin","dischromic_patches","skin_peeling","silver_like_dusting","small_dents_in_nails","inflammatory_nails","blister","yellow_crust_ooze","pus_filled_pimples","blackheads","scurring","red_spots_over_body","bruising"],
  "🦴 Joints": ["joint_pain","knee_pain","hip_joint_pain","neck_pain","back_pain","muscle_pain","muscle_weakness","muscle_wasting","swelling_joints","movement_stiffness","stiff_neck","painful_walking","cramps","weakness_in_limbs","weakness_of_one_body_side"],
  "🧠 Neuro": ["headache","dizziness","loss_of_balance","unsteadiness","spinning_movements","altered_sensorium","slurred_speech","lack_of_concentration","depression","irritability","anxiety","mood_swings","restlessness"],
  "🌡 Fever": ["high_fever","mild_fever","chills","shivering","sweating","malaise","fatigue","lethargy","swelled_lymph_nodes","toxic_look_typhos"],
  "💧 Urinary": ["burning_micturition","spotting_urination","dark_urine","yellow_urine","bladder_discomfort","foul_smell_of_urine","continuous_feel_of_urine","polyuria"],
  "❤️ Heart": ["palpitations","chest_pain","swollen_legs","swollen_blood_vessels","prominent_veins_on_calf","fast_heart_rate","obesity","swollen_extremeties","cold_hands_and_feets"],
  "🍽 Appetite": ["weight_loss","weight_gain","loss_of_appetite","increased_appetite","excessive_hunger","dehydration"],
  "🦷 Mouth": ["ulcers_on_tongue","patches_in_throat","throat_irritation","drying_and_tingling_lips","phlegm"],
  "🦋 Thyroid": ["enlarged_thyroid","brittle_nails","irregular_sugar_level","abnormal_menstruation","excessive_hunger","cold_hands_and_feets"],
  "🩸 Blood": ["yellowish_skin","dark_urine","yellowing_of_eyes","acute_liver_failure","bloody_stool","blood_in_sputum","stomach_bleeding","receiving_blood_transfusion","receiving_unsterile_injections","history_of_alcohol_consumption"],
  "🧬 Other": ["coma","internal_itching","extra_marital_contacts","family_history","pain_during_bowel_movements","pain_in_anal_region","irritation_in_anus","bloody_stool","passage_of_gases","loss_of_smell","red_spots_over_body","muscle_pain","depression","irritability","altered_sensorium"]
};

let selected = new Set();
let activeCategory = null;

// ── ANIMATED CANVAS BACKGROUND ──
function initCanvas() {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    // gradient mesh
    const g1 = ctx.createRadialGradient(w*0.2, h*0.3, 0, w*0.2, h*0.3, w*0.4);
    g1.addColorStop(0, 'rgba(29,78,216,0.12)');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1; ctx.fillRect(0,0,w,h);

    const g2 = ctx.createRadialGradient(w*0.8, h*0.7, 0, w*0.8, h*0.7, w*0.35);
    g2.addColorStop(0, 'rgba(8,145,178,0.08)');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2; ctx.fillRect(0,0,w,h);

    // particles
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > w) p.dx *= -1;
      if (p.y < 0 || p.y > h) p.dy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(96,165,250,${p.alpha})`;
      ctx.fill();
    });

    // grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 80) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 80) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
    }
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
}

// ── CATEGORIES ──
function renderCategories() {
  const bar = document.getElementById('categoryBar');
  bar.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.className = 'cat-btn active';
  allBtn.textContent = '⚡ All';
  allBtn.onclick = () => { activeCategory = null; setActiveBtn(allBtn); renderSymptoms(null); };
  bar.appendChild(allBtn);

  Object.keys(SYMPTOM_CATEGORIES).forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn';
    btn.textContent = cat;
    btn.onclick = () => { activeCategory = cat; setActiveBtn(btn); renderSymptoms(cat); };
    bar.appendChild(btn);
  });
}

function setActiveBtn(active) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  active.classList.add('active');
}

// ── SYMPTOMS ──
function renderSymptoms(category) {
  const grid = document.getElementById('symptomGrid');
  const q = document.getElementById('searchInput').value.toLowerCase();
  grid.innerHTML = '';

  const cats = category ? { [category]: SYMPTOM_CATEGORIES[category] } : SYMPTOM_CATEGORIES;
  let total = 0;

  Object.entries(cats).forEach(([cat, syms]) => {
    const filtered = syms.filter(s => s.replace(/_/g, ' ').includes(q));
    if (!filtered.length) return;
    total += filtered.length;

    const sec = document.createElement('div');
    sec.className = 'symptom-section';
    const title = document.createElement('div');
    title.className = 'section-title';
    title.textContent = cat;
    sec.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = 'tags-wrap';
    filtered.forEach(sym => {
      const tag = document.createElement('div');
      tag.className = 'symptom-tag' + (selected.has(sym) ? ' active' : '');
      tag.textContent = sym.replace(/_/g, ' ');
      tag.onclick = () => toggleSymptom(sym, tag);
      wrap.appendChild(tag);
    });
    sec.appendChild(wrap);
    grid.appendChild(sec);
  });

  const sc = document.getElementById('searchCount');
  sc.textContent = q ? `${total}` : '';
}

function toggleSymptom(sym, el) {
  if (selected.has(sym)) { selected.delete(sym); el.classList.remove('active'); }
  else { selected.add(sym); el.classList.add('active'); }
  updateSelBar();
}

function updateSelBar() {
  const n = selected.size;
  document.getElementById('selectedCount').textContent = `${n} selected`;
  const dots = document.getElementById('selDots');
  dots.innerHTML = '';
  const show = Math.min(n, 8);
  for (let i = 0; i < show; i++) {
    const d = document.createElement('div');
    d.className = 'sel-dot';
    d.style.animationDelay = `${i*0.03}s`;
    dots.appendChild(d);
  }
  if (n > 8) {
    const more = document.createElement('div');
    more.style.cssText = 'font-size:0.65rem;color:var(--text3);font-family:var(--mono);line-height:6px;margin-left:2px';
    more.textContent = `+${n-8}`;
    dots.appendChild(more);
  }
}

// ── EVENTS ──
document.getElementById('searchInput').addEventListener('input', () => renderSymptoms(activeCategory));

document.getElementById('clearBtn').addEventListener('click', () => {
  selected.clear();
  updateSelBar();
  renderSymptoms(activeCategory);
  document.getElementById('resultsPanel').innerHTML = `
    <div class="results-empty">
      <div class="empty-visual">
        <div class="empty-ring r1"></div><div class="empty-ring r2"></div><div class="empty-ring r3"></div>
        <svg class="empty-icon" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/></svg>
      </div>
      <p class="empty-title">No Analysis Yet</p>
      <p class="empty-sub">Select 2+ symptoms and click <strong>Analyze</strong></p>
    </div>`;
});

document.getElementById('predictBtn').addEventListener('click', async () => {
  if (selected.size < 2) { alert('Select at least 2 symptoms.'); return; }

  const panel = document.getElementById('resultsPanel');
  panel.innerHTML = `<div class="analyzing"><div class="spin-ring"></div><p>Analyzing ${selected.size} symptoms...</p></div>`;

  try {
    const data = await window.api.predict([...selected]);
    const preds = data.predictions;
    if (!preds?.length) { panel.innerHTML = '<p style="padding:20px;color:var(--text2)">No predictions found.</p>'; return; }

    let html = `<div class="results-header"><span class="results-title">Prediction Results</span><span class="results-sym-count">${selected.size} symptoms</span></div>`;

    preds.forEach((p, i) => {
      const pct = p.probability;
      const level = pct >= 40 ? 'high' : pct >= 15 ? 'med' : 'low';
      html += `
        <div class="disease-card rank-${i+1}">
          <div class="card-top">
            <div class="card-left">
              <div class="rank-num">#${i+1}</div>
              <div class="disease-name">${p.disease}</div>
            </div>
            <span class="prob-pct pct-${level}">${pct.toFixed(1)}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill bar-${level}" style="width:0%" data-w="${Math.min(pct,100)}%"></div>
          </div>
        </div>`;
    });

    html += `<div class="disclaimer">⚠ For educational purposes only. Consult a qualified physician for diagnosis.</div>`;
    panel.innerHTML = html;

    setTimeout(() => {
      document.querySelectorAll('.bar-fill').forEach(b => b.style.width = b.dataset.w);
    }, 60);

  } catch(e) {
    panel.innerHTML = '<p style="padding:20px;color:var(--red)">Backend error. Please restart the app.</p>';
  }
});

// ── INIT ──
initCanvas();
renderCategories();
renderSymptoms(null);
updateSelBar();