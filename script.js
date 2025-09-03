/* ============================
   EduVerse single-file app
   ============================ */

/* ---------- Data / syllabus ----------

   This is the central place to edit chapters and notes.
   Structure:
     syllabus = {
       subjectKey: {
         label: "Physics",
         class11: [ "Chapter A", "Chapter B", ... ],
         class12: [ "Chapter X", ... ]
       },
       ...
     }

   notes = {
     subjectKey: {
       '11': {
         0: { title: "...", content: "HTML or plain text" },
         1: { ... }
       },
       '12': { ... }
     }
   }

   To add full notes for a chapter:
     - add the chapter title into the right array
     - add a matching notes[subjectKey]['11' or '12'][index] object
*/

const syllabus = {
  physics: {
    label: "Physics",
    class11: [
      "Physical World & Measurement",
      "Kinematics (Motion in One Dimension)",
      "Kinematics (Motion in Two Dimensions & Vectors)",
      "Laws of Motion",
      "Work, Energy & Power",
      "System of Particles & Rotational Motion",
      "Gravitation",
      "Mechanical Properties of Solids & Fluids",
      "Thermal Properties of Matter",
      "Thermodynamics & Kinetic Theory",
      "Oscillations & Waves"
    ],
    class12: [
      "Electrostatics",
      "Current Electricity",
      "Magnetic Effects of Current & Magnetism",
      "Electromagnetic Induction & AC",
      "Electromagnetic Waves",
      "Optics",
      "Dual Nature of Radiation & Matter",
      "Atoms & Nuclei",
      "Electronic Devices (Semiconductors)",
      "Communication Systems"
    ]
  },

  chemistry: {
    label: "Chemistry",
    class11: [
      "Some Basic Concepts of Chemistry",
      "Structure of Atom",
      "Classification of Elements & Periodicity",
      "Chemical Bonding & Molecular Structure",
      "States of Matter",
      "Thermodynamics (Intro)",
      "Equilibrium",
      "Redox Reactions",
      "Hydrogen & s-block",
      "p-Block Elements (Intro)",
      "Organic Chemistry - Basics"
    ],
    class12: [
      "Solid State",
      "Solutions",
      "Electrochemistry",
      "Chemical Kinetics",
      "Surface Chemistry",
      "d-Block & Transition Elements",
      "p-Block Elements (Advanced)",
      "Organic Chemistry: Haloalkanes, Alcohols, Aldehydes",
      "Biomolecules & Polymers",
      "Chemistry in Everyday Life"
    ]
  },

  biology: {
    label: "Biology",
    class11: [
      "The Living World",
      "Biological Classification",
      "Plant Kingdom",
      "Animal Kingdom",
      "Morphology of Flowering Plants",
      "Anatomy of Flowering Plants",
      "Cell: Structure & Function",
      "Biomolecules",
      "Cell Cycle & Cell Division",
      "Plant Physiology: Transport & Photosynthesis",
      "Human Physiology: Digestion & Respiration"
    ],
    class12: [
      "Reproduction in Organisms",
      "Human Reproduction",
      "Principles of Inheritance & Variation",
      "Molecular Basis of Inheritance",
      "Evolution",
      "Human Health & Disease",
      "Biotechnology Principles & Processes",
      "Ecosystem & Biodiversity",
      "Environmental Issues"
    ]
  },

  computer: {
    label: "Computer Applications",
    class11: [
      "Computer Fundamentals & History",
      "Operating Systems Basics",
      "Programming Basics (Python Intro)",
      "Data Representation",
      "Flow of Control & Functions",
      "Data Structures: Lists & Dictionaries",
      "File Handling",
      "Societal Impacts of IT"
    ],
    class12: [
      "Advanced Python: Modules & OOP",
      "Data Structures: Stack, Queue",
      "Databases: Concepts & SQL",
      "Networking basics",
      "Interface Python with DB",
      "Open Source & Ethics"
    ]
  },

  mathematics: {
    label: "Mathematics",
    class11: [
      "Sets, Relations & Functions",
      "Trigonometric Functions",
      "Principle of Mathematical Induction",
      "Complex Numbers & Quadratic Equations",
      "Linear Inequalities",
      "Permutations & Combinations",
      "Binomial Theorem",
      "Sequences & Series",
      "Straight Lines & Conic Sections",
      "Limits & Derivatives",
      "Statistics & Probability"
    ],
    class12: [
      "Relations & Inverse Trigonometric Functions",
      "Matrices",
      "Determinants",
      "Continuity & Differentiability",
      "Application of Derivatives",
      "Integrals & Applications",
      "Differential Equations",
      "Vector Algebra & 3D Geometry",
      "Linear Programming",
      "Probability (Advanced)"
    ]
  }
};

/* Minimal sample notes: fill this object to show the content when a chapter card is clicked.
   Only a small sample provided; you can replace content strings with full notes/HTML.
*/
const notes = {
  physics: {
    '11': {
      0: { title: "Physical World & Measurement", content:
        `<p><strong>What is Physics?</strong> Physics is the study of nature, interactions and laws that govern the physical world.</p>
         <p><strong>Measurements:</strong> SI units, precision, accuracy, significant figures. Practice unit conversion problems.</p>`},
      1: { title: "Kinematics (Motion in One Dimension)", content: `<p>Displacement, velocity, acceleration, equations of motion (constant acceleration).</p>` }
      // add more indices as needed
    },
    '12': {
      0: { title: "Electrostatics", content: `<p>Charge, Coulomb's law, electric field, potential, capacitance (basics).</p>` }
    }
  },
  chemistry: { '11': {}, '12': {} },
  biology: { '11': {}, '12': {} },
  computer: { '11': {}, '12': {} },
  mathematics: { '11': {}, '12': {} }
};

/* ---------- Utilities & DOM ---------- */
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const app = $('#app');
const subjectButtonsEl = $('#subjectButtons');
const globalSearch = $('#globalSearch');
const themeSelect = $('#themeSelect');

/* ---------- Theme handling (default, light, dark, pink) ---------- */
const THEME_KEY = 'eduverse:theme';
(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'default';
  document.documentElement.setAttribute('data-theme', saved);
  if (themeSelect) themeSelect.value = saved;
  themeSelect?.addEventListener('change', (e) => {
    const val = e.target.value || 'default';
    document.documentElement.setAttribute('data-theme', val);
    localStorage.setItem(THEME_KEY, val);
  });
})();

/* ---------- Routing helpers (hash-based) ---------- */
/* Supported hash formats:
   #/                         => home
   #/subjects                 => subjects list (same as home subjects section)
   #/subject/{subjectKey}     => subject view (shows class 11 & 12 cards)
   #/subject/{subjectKey}/{classLevel}/{chapterIndex} => open notes for that chapter
   #/quiz, #/doubts, #/contact => other simple views
*/
function parseHash() {
  const h = location.hash.replace(/^#/, '') || '/';
  const parts = h.split('/').filter(Boolean);
  return parts; // e.g. ['subject','physics','11','2']
}
function navigate(hash) {
  location.hash = hash;
}

/* ---------- Renderers ---------- */
function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div class="text">
        <h1>Welcome to EduVerse</h1>
        <p class="muted">A modern, fast study hub for CBSE Class 11 & 12. Click any subject above or scroll to the Subjects section.</p>
        <div class="cta">
          <button class="btn" data-action="go-subjects">Explore Subjects</button>
          <button class="btn" data-action="go-quiz">Try a Quick Quiz</button>
        </div>
      </div>
      <div class="visual">
        <!-- simple decorative block -->
        <div style="width:200px;height:140px;border-radius:12px;background:linear-gradient(90deg,var(--accent),var(--accent-2));"></div>
      </div>
    </section>
    <section class="section-title">
      <h2>Popular Subjects</h2>
      <div class="section-sub">Choose a subject to open its chapters</div>
    </section>
    <section id="homeSubjects" class="chapters-preview">
      <div class="chapter-grid">
        ${Object.keys(syllabus).map(k => {
          const s = syllabus[k];
          return `<div class="chapter-card" role="button" data-subject="${k}" style="display:flex;flex-direction:column;justify-content:center;">
                    <h3>${s.label}</h3>
                    <small>${s.class11.length} (Class 11) • ${s.class12.length} (Class 12)</small>
                  </div>`;
        }).join('')}
      </div>
    </section>
  `;

  // wire up buttons within home
  app.querySelectorAll('[data-action="go-subjects"]').forEach(b => b.addEventListener('click', () => navigate('#/subjects')));
  app.querySelectorAll('[data-action="go-quiz"]').forEach(b => b.addEventListener('click', () => navigate('#/quiz')));
  // clicking preview cards
  app.querySelectorAll('.chapter-card[data-subject]').forEach(el => {
    el.addEventListener('click', () => {
      const subj = el.getAttribute('data-subject');
      navigate(`#/subject/${subj}`);
      // scroll into view
      setTimeout(()=> $$('html,body')[0]?.scrollIntoView?.(), 100);
    });
  });
}

/* Render the subject page with class 11 and class 12 chapter grids */
function renderSubject(subjectKey) {
  const info = syllabus[subjectKey];
  if (!info) { renderNotFound(); return; }

  app.innerHTML = `
    <section class="section-title">
      <h2>${info.label}</h2>
      <div class="section-sub">Select a chapter to open notes</div>
    </section>

    <section>
      <div class="section-title">
        <h3>Class 11</h3>
        <div class="section-sub">${info.class11.length} chapters</div>
      </div>
      <div class="chapter-grid" id="grid-11">
        ${info.class11.map((ch, idx) => `
          <button class="chapter-card" data-subject="${subjectKey}" data-class="11" data-index="${idx}" aria-label="${ch}">
            <h3>${ch}</h3>
            <small>Chapter ${idx+1}</small>
          </button>
        `).join('')}
      </div>
    </section>

    <section style="margin-top:22px;">
      <div class="section-title">
        <h3>Class 12</h3>
        <div class="section-sub"> ${info.class12.length} chapters</div>
      </div>
      <div class="chapter-grid" id="grid-12">
        ${info.class12.map((ch, idx) => `
          <button class="chapter-card" data-subject="${subjectKey}" data-class="12" data-index="${idx}" aria-label="${ch}">
            <h3>${ch}</h3>
            <small>Chapter ${idx+1}</small>
          </button>
        `).join('')}
      </div>
    </section>

    <div style="margin-top:18px;">
      <button class="btn" id="backHome">Back to Home</button>
    </div>
  `;

  // wire chapter click
  $$('.chapter-card').forEach(card => {
    card.addEventListener('click', () => {
      const subj = card.dataset.subject;
      const cls = card.dataset.class;
      const idx = card.dataset.index;
      navigate(`#/subject/${subj}/${cls}/${idx}`);
    });
  });

  $('#backHome').addEventListener('click', () => navigate('#/'));
}

/* Render notes view for a chapter */
function renderChapterNotes(subjectKey, classLevel, chapterIndex) {
  const info = syllabus[subjectKey];
  if (!info) { renderNotFound(); return; }
  const list = classLevel === '11' ? info.class11 : info.class12;
  const title = list[chapterIndex] || 'Chapter';
  const noteObj = (notes[subjectKey] && notes[subjectKey][classLevel] && notes[subjectKey][classLevel][chapterIndex]) || null;

  app.innerHTML = `
    <div class="notes-view">
      <div class="notes-header">
        <div>
          <div style="font-size:14px;color:var(--muted)">Subject: ${info.label} • Class ${classLevel}</div>
          <h2 style="margin:6px 0">${title}</h2>
          <div class="row" style="gap:8px;">
            <div class="kv">Chapter ${Number(chapterIndex)+1}</div>
            <div style="color:var(--muted)">• Click Back to return to chapters</div>
          </div>
        </div>
        <div class="row">
          <button class="btn" id="openInNew">Open in New Window</button>
          <button class="btn" id="backToSubject">Back</button>
        </div>
      </div>

      <div class="notes-body">
        ${ noteObj ? (noteObj.content) :
        `<p><em>No notes added yet for this chapter.</em></p>
         <p style="color:var(--muted)">You can add notes by editing the <code>notes</code> object in <strong>script.js</strong> — search for the chapter index under the subject and class.</p>` }
      </div>
    </div>
  `;

  // actions
  $('#backToSubject').addEventListener('click', () => navigate(`#/subject/${subjectKey}`));
  $('#openInNew').addEventListener('click', () => {
    // open a new window and write a simple page with the note content
    const win = window.open('', '_blank');
    const noteHtml = noteObj ? noteObj.content : `<p>No notes available yet.</p>`;
    win.document.write(`
      <html><head><title>${info.label} — ${title}</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <style>body{font-family:system-ui,Segoe UI,Roboto,Arial;padding:18px;line-height:1.6}</style>
      </head><body>
        <h1>${info.label} — ${title}</h1>
        ${noteHtml}
      </body></html>
    `);
    win.document.close();
  });
}

/* simple not found */
function renderNotFound() {
  app.innerHTML = `<div style="padding:28px;border-radius:12px;background:var(--panel);box-shadow:var(--shadow)"><h2>Page not found</h2><p class="muted">The page you're looking for does not exist.</p><div style="margin-top:12px"><button class="btn" onclick="navigate('#/')">Back Home</button></div></div>`;
}

/* Quiz and Doubts placeholder */
function renderQuiz() {
  app.innerHTML = `<section class="section-title"><h2>Quick Quiz</h2><div class="section-sub">Sample interactive quiz</div></section>
  <section style="margin-top:12px">
    <div style="background:var(--panel);padding:16px;border-radius:12px">
      <p style="color:var(--muted)">Sample MCQ: <strong>SI unit of force is?</strong></p>
      <div class="row" style="margin-top:12px">
        <button class="btn" onclick="alert('Correct! Newton is correct')">Newton</button>
        <button class="btn" onclick="alert('Wrong!')">Joule</button>
        <button class="btn" onclick="alert('Wrong!')">Watt</button>
      </div>
    </div>
  </section>`;
}
function renderDoubts() {
  app.innerHTML = `
    <section class="section-title"><h2>Doubt Portal</h2><div class="section-sub">Ask a question — teacher will reply (mock).</div></section>
    <section style="margin-top:12px">
      <form id="doubtForm" style="background:var(--panel);padding:16px;border-radius:12px;display:flex;flex-direction:column;gap:10px;">
        <input placeholder="Your name" required />
        <input placeholder="Your email" type="email" required />
        <textarea placeholder="Write your doubt here..." rows="6" required></textarea>
        <div class="row"><button class="btn" type="submit">Submit Doubt</button><button class="btn" type="button" onclick="navigate('#/')">Back Home</button></div>
      </form>
    </section>
  `;
  $('#doubtForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Doubt submitted. (This is a demo — no backend attached.)');
    e.target.reset();
  });
}
function renderContact() {
  app.innerHTML = `<section class="section-title"><h2>Contact</h2><div class="section-sub">Support & social links</div></section>
    <section style="margin-top:12px">
      <div style="background:var(--panel);padding:16px;border-radius:12px">
        <p>Email: support@eduverse.example</p>
        <p>Phone: +91 98765 43210</p>
        <p style="color:var(--muted)">Follow: Instagram • Twitter • YouTube</p>
      </div>
    </section>`;
}

/* ---------- Event: global search ---------- */
globalSearch?.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) return;
  // quick search: find subject or chapter match and navigate to first match
  for (const subjectKey of Object.keys(syllabus)) {
    const s = syllabus[subjectKey];
    if (s.label.toLowerCase().includes(q)) {
      navigate(`#/subject/${subjectKey}`);
      return;
    }
    for (let i=0;i<s.class11.length;i++){
      if (s.class11[i].toLowerCase().includes(q)) { navigate(`#/subject/${subjectKey}/11/${i}`); return; }
    }
    for (let i=0;i<s.class12.length;i++){
      if (s.class12[i].toLowerCase().includes(q)) { navigate(`#/subject/${subjectKey}/12/${i}`); return; }
    }
  }
});

/* ---------- Wire subject buttons (top row) ---------- */
function wireSubjectButtons() {
  $$('#subjectButtons button').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.subject;
      navigate(`#/subject/${key}`);
    });
  });
}

/* ---------- Router: render according to hash ---------- */
function router() {
  const parts = parseHash();
  if (parts.length === 0) { renderHome(); return; }
  if (parts[0] === 'subjects') { renderHome(); return; }
  if (parts[0] === 'subject' && parts[1]) {
    if (parts.length === 2) { renderSubject(parts[1]); return; }
    if (parts.length === 4) {
      renderChapterNotes(parts[1], parts[2], parts[3]); return;
    }
  }
  if (parts[0] === 'quiz') { renderQuiz(); return; }
  if (parts[0] === 'doubts') { renderDoubts(); return; }
  if (parts[0] === 'contact') { renderContact(); return; }
  // default
  renderHome();
}

/* ---------- Initialize ---------- */
window.addEventListener('hashchange', router);
window.addEventListener('popstate', router);

document.addEventListener('DOMContentLoaded', () => {
  wireSubjectButtons();
  router(); // initial render

  // deep link: if starting hash points to a subject, ensure subjectButtons reflect it (optional)
  // tidy: highlight active link (small UX)
  const updateNavActive = () => {
    const h = location.hash || '#/';
    $$('.main-nav .nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === h ));
  };
  window.addEventListener('hashchange', updateNavActive);
  updateNavActive();
});
