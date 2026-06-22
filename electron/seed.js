/**
 * Seed data for development/testing.
 * Called from the main process via IPC — never runs in the renderer.
 */

// ── CPF generator ────────────────────────────────────────────────────────────
function makeCpf(b) {
  let s1 = b.reduce((a, d, i) => a + d * (10 - i), 0);
  const d1 = s1 % 11 < 2 ? 0 : 11 - (s1 % 11);
  let s2 = b.reduce((a, d, i) => a + d * (11 - i), 0) + d1 * 2;
  const d2 = s2 % 11 < 2 ? 0 : 11 - (s2 % 11);
  const a = [...b, d1, d2];
  return `${a[0]}${a[1]}${a[2]}.${a[3]}${a[4]}${a[5]}.${a[6]}${a[7]}${a[8]}-${a[9]}${a[10]}`;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function isoNow() { return new Date().toISOString(); }

function dateStr(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Static data ───────────────────────────────────────────────────────────────

const COMPANIES = [
  { name: 'Construtora ABC Ltda',      city: 'Campo Grande', state: 'MS', phone: '(67) 3321-5500' },
  { name: 'Shopping Popular MS',        city: 'Campo Grande', state: 'MS', phone: '(67) 3382-1000' },
  { name: 'Hotel Central Corumbá',      city: 'Corumbá',      state: 'MS', phone: '(67) 3234-7800' },
  { name: 'Metalúrgica Sul Ltda',       city: 'Dourados',     state: 'MS', phone: '(67) 3401-2200' },
  { name: 'Supermercado Bom Preço',     city: 'Três Lagoas',  state: 'MS', phone: '(67) 3521-4400' },
  { name: 'Escola Est. João XXIII',     city: 'Campo Grande', state: 'MS', phone: '(67) 3315-9900' },
  { name: 'Hospital São Lucas',         city: 'Campo Grande', state: 'MS', phone: '(67) 3345-6600' },
  { name: 'Posto Rota 66',              city: 'Aquidauana',   state: 'MS', phone: '(67) 3241-3300' },
];

// 24 students. First 20 will appear in localStorage turmas too (source: 'both').
// Last 4 are DB-only (source: 'db').
const STUDENTS_DATA = [
  { name: 'Ana Carolina Silva',        cpf: makeCpf([1,2,3,4,5,6,7,8,9]) },
  { name: 'Pedro Henrique Santos',     cpf: makeCpf([9,8,7,6,5,4,3,2,1]) },
  { name: 'Fernanda Lima Oliveira',    cpf: makeCpf([1,1,1,4,4,4,7,7,7]) },
  { name: 'Rafael Gomes Costa',        cpf: makeCpf([5,2,9,9,8,2,2,4,7]) },
  { name: 'Juliana Martins Souza',     cpf: makeCpf([4,0,7,3,0,2,1,7,0]) },
  { name: 'Carlos Eduardo Ferreira',   cpf: makeCpf([3,7,9,5,3,2,0,2,8]) },
  { name: 'Mariana Ribeiro Alves',     cpf: makeCpf([6,7,2,4,9,5,3,1,6]) },
  { name: 'Lucas Pereira Nascimento',  cpf: makeCpf([8,5,3,2,9,0,7,1,7]) },
  { name: 'Patrícia Araújo Moreira',   cpf: makeCpf([1,6,8,9,9,5,3,5,0]) },
  { name: 'Bruno Silva Cardoso',       cpf: makeCpf([7,8,9,3,4,5,2,6,7]) },
  { name: 'Aline Rodrigues Torres',    cpf: makeCpf([4,8,2,7,3,6,1,5,8]) },
  { name: 'Diego Carvalho Melo',       cpf: makeCpf([9,3,5,0,8,2,7,4,6]) },
  { name: 'Vanessa Lima Campos',       cpf: makeCpf([2,7,1,8,4,3,0,9,5]) },
  { name: 'Felipe Monteiro Rocha',     cpf: makeCpf([6,2,4,1,9,7,8,0,3]) },
  { name: 'Tatiana Freitas Barros',    cpf: makeCpf([7,4,3,2,8,1,9,5,6]) },
  { name: 'Marcos Vieira Andrade',     cpf: makeCpf([0,9,2,3,7,4,8,1,5]) },
  { name: 'Priscila Castro Nunes',     cpf: makeCpf([5,2,6,9,8,4,3,0,7]) },
  { name: 'Eduardo Barbosa Ramos',     cpf: makeCpf([1,4,9,2,8,7,0,6,3]) },
  { name: 'Camila Teixeira Pinto',     cpf: makeCpf([7,6,3,0,4,1,2,8,5]) },
  { name: 'Rodrigo Nascimento Cruz',   cpf: makeCpf([3,8,4,7,2,6,5,0,9]) },
  // DB-only (won't appear in localStorage turmas)
  { name: 'Isabella Mendes Gomes',     cpf: makeCpf([5,7,2,6,4,8,3,0,1]) },
  { name: 'Thiago Correia Lima',       cpf: makeCpf([8,0,2,3,7,4,6,1,9]) },
  { name: 'Amanda Dias Ferreira',      cpf: makeCpf([4,1,3,9,5,7,2,8,6]) },
  { name: 'Gustavo Lopes Martins',     cpf: makeCpf([9,6,1,4,0,8,5,3,7]) },
];

const CONTENTS_POOL = [
  'Prevenção e combate a incêndios',
  'Uso de extintores portáteis',
  'Evacuação e abandono de área',
  'Primeiros socorros básicos',
  'Identificação de riscos de incêndio',
  'Comunicação de emergências',
  'Brigada de incêndio NT-17',
  'CIPA e segurança do trabalho',
  'Manejo de mangueiras e hidrantes',
  'Noções de NR-23',
];

const TEMPLATES = ['modelo-oficial', 'modelo-basico-01', 'modelo-basico-02'];

/**
 * Course record schedule: month → list of {studentIndex, companyIndex, day, type, wl}
 * type: 'F' = Formação, 'R' = Reciclagem
 * wl: workload in hours
 */
const RECORD_SCHEDULE = [
  // ── 2025-06 (older, expired with 12mo validity) ───────────────────────────
  { y:2025, m:6,  d:10, si:20, ci:0, type:'F', wl:16 },
  { y:2025, m:6,  d:15, si:21, ci:3, type:'F', wl:24 },

  // ── 2025-07 ───────────────────────────────────────────────────────────────
  { y:2025, m:7,  d:5,  si:0,  ci:0, type:'F', wl:16 },
  { y:2025, m:7,  d:8,  si:1,  ci:1, type:'F', wl:16 },
  { y:2025, m:7,  d:12, si:2,  ci:2, type:'F', wl:24 },
  { y:2025, m:7,  d:19, si:3,  ci:3, type:'F', wl:16 },
  { y:2025, m:7,  d:25, si:22, ci:4, type:'F', wl:16 },

  // ── 2025-08 ───────────────────────────────────────────────────────────────
  { y:2025, m:8,  d:4,  si:4,  ci:4, type:'F', wl:16 },
  { y:2025, m:8,  d:7,  si:5,  ci:5, type:'F', wl:24 },
  { y:2025, m:8,  d:11, si:6,  ci:6, type:'F', wl:16 },
  { y:2025, m:8,  d:18, si:7,  ci:7, type:'F', wl:16 },
  { y:2025, m:8,  d:22, si:8,  ci:0, type:'F', wl:24 },
  { y:2025, m:8,  d:29, si:23, ci:1, type:'F', wl:16 },

  // ── 2025-09 ───────────────────────────────────────────────────────────────
  { y:2025, m:9,  d:3,  si:9,  ci:2, type:'F', wl:16 },
  { y:2025, m:9,  d:9,  si:10, ci:3, type:'F', wl:24 },
  { y:2025, m:9,  d:15, si:11, ci:0, type:'F', wl:16 },
  { y:2025, m:9,  d:20, si:12, ci:4, type:'F', wl:16 },
  { y:2025, m:9,  d:26, si:13, ci:5, type:'F', wl:24 },
  { y:2025, m:9,  d:30, si:0,  ci:1, type:'R', wl:8  }, // Reciclagem

  // ── 2025-10 ───────────────────────────────────────────────────────────────
  { y:2025, m:10, d:6,  si:14, ci:6, type:'F', wl:16 },
  { y:2025, m:10, d:10, si:15, ci:7, type:'F', wl:16 },
  { y:2025, m:10, d:14, si:1,  ci:0, type:'R', wl:8  },
  { y:2025, m:10, d:17, si:16, ci:2, type:'F', wl:24 },
  { y:2025, m:10, d:21, si:17, ci:3, type:'F', wl:16 },
  { y:2025, m:10, d:24, si:2,  ci:4, type:'R', wl:8  },
  { y:2025, m:10, d:28, si:18, ci:5, type:'F', wl:16 },
  { y:2025, m:10, d:31, si:3,  ci:1, type:'R', wl:8  },

  // ── 2025-11 ───────────────────────────────────────────────────────────────
  { y:2025, m:11, d:4,  si:19, ci:6, type:'F', wl:16 },
  { y:2025, m:11, d:7,  si:4,  ci:7, type:'R', wl:8  },
  { y:2025, m:11, d:11, si:5,  ci:0, type:'R', wl:8  },
  { y:2025, m:11, d:13, si:20, ci:2, type:'F', wl:24 },
  { y:2025, m:11, d:18, si:6,  ci:3, type:'R', wl:8  },
  { y:2025, m:11, d:20, si:21, ci:4, type:'F', wl:16 },
  { y:2025, m:11, d:25, si:7,  ci:5, type:'R', wl:8  },
  { y:2025, m:11, d:27, si:22, ci:6, type:'F', wl:16 },
  { y:2025, m:11, d:29, si:8,  ci:0, type:'R', wl:8  },

  // ── 2025-12 ───────────────────────────────────────────────────────────────
  { y:2025, m:12, d:2,  si:23, ci:1, type:'F', wl:24 },
  { y:2025, m:12, d:5,  si:9,  ci:2, type:'R', wl:8  },
  { y:2025, m:12, d:8,  si:10, ci:3, type:'R', wl:8  },
  { y:2025, m:12, d:10, si:11, ci:4, type:'R', wl:8  },
  { y:2025, m:12, d:12, si:0,  ci:5, type:'R', wl:8  },
  { y:2025, m:12, d:15, si:12, ci:6, type:'F', wl:16 },
  { y:2025, m:12, d:17, si:1,  ci:7, type:'R', wl:8  },
  { y:2025, m:12, d:19, si:13, ci:0, type:'R', wl:8  },
  { y:2025, m:12, d:22, si:2,  ci:1, type:'R', wl:8  },
  { y:2025, m:12, d:26, si:14, ci:2, type:'F', wl:16 },

  // ── 2026-01 ───────────────────────────────────────────────────────────────
  { y:2026, m:1,  d:7,  si:15, ci:3, type:'R', wl:8  },
  { y:2026, m:1,  d:10, si:3,  ci:0, type:'R', wl:8  },
  { y:2026, m:1,  d:13, si:16, ci:4, type:'F', wl:16 },
  { y:2026, m:1,  d:16, si:4,  ci:5, type:'R', wl:8  },
  { y:2026, m:1,  d:20, si:17, ci:6, type:'F', wl:24 },
  { y:2026, m:1,  d:22, si:5,  ci:7, type:'R', wl:8  },
  { y:2026, m:1,  d:27, si:18, ci:0, type:'F', wl:16 },
  { y:2026, m:1,  d:30, si:6,  ci:1, type:'R', wl:8  },

  // ── 2026-02 ───────────────────────────────────────────────────────────────
  { y:2026, m:2,  d:3,  si:19, ci:2, type:'F', wl:16 },
  { y:2026, m:2,  d:6,  si:7,  ci:3, type:'R', wl:8  },
  { y:2026, m:2,  d:10, si:0,  ci:4, type:'R', wl:8  },
  { y:2026, m:2,  d:13, si:8,  ci:5, type:'R', wl:8  },
  { y:2026, m:2,  d:17, si:20, ci:6, type:'F', wl:16 },
  { y:2026, m:2,  d:20, si:9,  ci:7, type:'R', wl:8  },
  { y:2026, m:2,  d:24, si:21, ci:0, type:'F', wl:24 },
  { y:2026, m:2,  d:27, si:10, ci:1, type:'R', wl:8  },
  { y:2026, m:2,  d:28, si:1,  ci:2, type:'R', wl:8  },

  // ── 2026-03 ───────────────────────────────────────────────────────────────
  { y:2026, m:3,  d:4,  si:22, ci:3, type:'F', wl:16 },
  { y:2026, m:3,  d:7,  si:11, ci:4, type:'R', wl:8  },
  { y:2026, m:3,  d:11, si:2,  ci:5, type:'R', wl:8  },
  { y:2026, m:3,  d:14, si:12, ci:6, type:'R', wl:8  },
  { y:2026, m:3,  d:18, si:23, ci:7, type:'F', wl:24 },
  { y:2026, m:3,  d:21, si:13, ci:0, type:'R', wl:8  },
  { y:2026, m:3,  d:25, si:3,  ci:1, type:'R', wl:8  },
  { y:2026, m:3,  d:28, si:14, ci:2, type:'R', wl:8  },
  { y:2026, m:3,  d:31, si:4,  ci:3, type:'R', wl:8  },

  // ── 2026-04 ───────────────────────────────────────────────────────────────
  { y:2026, m:4,  d:3,  si:15, ci:4, type:'R', wl:8  },
  { y:2026, m:4,  d:7,  si:5,  ci:5, type:'R', wl:8  },
  { y:2026, m:4,  d:10, si:16, ci:6, type:'F', wl:16 },
  { y:2026, m:4,  d:14, si:6,  ci:7, type:'R', wl:8  },
  { y:2026, m:4,  d:17, si:17, ci:0, type:'F', wl:16 },
  { y:2026, m:4,  d:22, si:7,  ci:1, type:'R', wl:8  },
  { y:2026, m:4,  d:25, si:18, ci:2, type:'F', wl:24 },
  { y:2026, m:4,  d:28, si:8,  ci:3, type:'R', wl:8  },

  // ── 2026-05 ───────────────────────────────────────────────────────────────
  { y:2026, m:5,  d:5,  si:19, ci:4, type:'F', wl:16 },
  { y:2026, m:5,  d:8,  si:9,  ci:5, type:'R', wl:8  },
  { y:2026, m:5,  d:12, si:0,  ci:6, type:'R', wl:8  },
  { y:2026, m:5,  d:15, si:10, ci:7, type:'R', wl:8  },
  { y:2026, m:5,  d:19, si:20, ci:0, type:'F', wl:16 },
  { y:2026, m:5,  d:22, si:11, ci:1, type:'R', wl:8  },
  { y:2026, m:5,  d:27, si:1,  ci:2, type:'R', wl:8  },

  // ── 2026-06 (atual) ───────────────────────────────────────────────────────
  { y:2026, m:6,  d:3,  si:21, ci:3, type:'F', wl:16 },
  { y:2026, m:6,  d:5,  si:12, ci:4, type:'R', wl:8  },
  { y:2026, m:6,  d:9,  si:2,  ci:5, type:'R', wl:8  },
  { y:2026, m:6,  d:12, si:13, ci:6, type:'F', wl:24 },
  { y:2026, m:6,  d:16, si:3,  ci:7, type:'R', wl:8  },
];

// ── Main seed function ────────────────────────────────────────────────────────

function seedDatabase(db) {
  const now = isoNow();

  // ── Companies ────────────────────────────────────────────────────────────
  const insertCompany = db.prepare(`
    INSERT INTO companies (name, city, state, phone, created_at)
    VALUES (@name, @city, @state, @phone, @created_at)
  `);
  const companyIds = [];
  for (const c of COMPANIES) {
    const info = insertCompany.run({ ...c, created_at: now });
    companyIds.push(info.lastInsertRowid);
  }

  // ── Students ─────────────────────────────────────────────────────────────
  const insertStudent = db.prepare(`
    INSERT OR IGNORE INTO students (full_name, cpf, created_at, updated_at)
    VALUES (@full_name, @cpf, @created_at, @updated_at)
  `);
  const studentIds = [];
  for (const s of STUDENTS_DATA) {
    const info = insertStudent.run({ full_name: s.name, cpf: s.cpf, created_at: now, updated_at: now });
    if (info.lastInsertRowid) {
      studentIds.push(info.lastInsertRowid);
    } else {
      // Already existed — look up by CPF
      const row = db.prepare('SELECT id FROM students WHERE cpf = ?').get(s.cpf);
      studentIds.push(row ? row.id : null);
    }
  }

  // ── Course records ────────────────────────────────────────────────────────
  const insertRecord = db.prepare(`
    INSERT INTO course_records
      (student_id, company_id, course_type, workload, course_date, city, state,
       validity_months, certificate_file, template_id, created_at)
    VALUES
      (@student_id, @company_id, @course_type, @workload, @course_date, @city, @state,
       @validity_months, @certificate_file, @template_id, @created_at)
  `);
  const insertContent = db.prepare(
    'INSERT INTO course_contents (course_record_id, content_name) VALUES (?, ?)'
  );

  let recordCount = 0;
  const insertAll = db.transaction(() => {
    for (const rec of RECORD_SCHEDULE) {
      const sid = studentIds[rec.si];
      const cid = companyIds[rec.ci];
      if (!sid || !cid) continue;

      const courseDate = dateStr(rec.y, rec.m, rec.d);
      const city = COMPANIES[rec.ci].city;
      const state = COMPANIES[rec.ci].state;

      // 75% chance the cert was generated (has a file path)
      const hasCert = (rec.si % 4 !== 0);
      const certFile = hasCert
        ? `certificates/${courseDate}_${STUDENTS_DATA[rec.si].cpf.replace(/\D/g,'')}.pdf`
        : null;

      const info = insertRecord.run({
        student_id: sid,
        company_id: cid,
        course_type: rec.type === 'F' ? 'Formação' : 'Reciclagem',
        workload: rec.wl,
        course_date: courseDate,
        city,
        state,
        validity_months: 12,
        certificate_file: certFile,
        template_id: TEMPLATES[rec.si % 3],
        created_at: isoNow(),
      });

      // Add 2-4 course contents
      const contents = CONTENTS_POOL
        .slice(rec.si % 5, (rec.si % 5) + 3 + (rec.wl >= 16 ? 1 : 0));
      for (const c of contents) {
        insertContent.run(info.lastInsertRowid, c);
      }

      recordCount++;
    }
  });
  insertAll();

  return {
    companies: companyIds.length,
    students: STUDENTS_DATA.length,
    records: recordCount,
    companyIds,
    studentCpfs: STUDENTS_DATA.slice(0, 20).map((s) => ({ name: s.name, cpf: s.cpf })),
  };
}

// ── localStorage turma data ───────────────────────────────────────────────────
// Returns the array to be stored in elitte_turmas.
// Uses companyIds returned from seedDatabase so the turmas link to real DB companies.

function buildTurmasData(companyIds, studentCpfs) {
  // studentCpfs[0..19] are the cross-source students
  const cpf = (i) => studentCpfs[i % 20].cpf;
  const sname = (i) => studentCpfs[i % 20].name;

  function makeStudent(i, type) {
    return {
      id: `s_${Date.now()}_${i}_${Math.random().toString(36).slice(2,7)}`,
      name: sname(i),
      cpf: cpf(i),
      courseType: type,
    };
  }

  const now = new Date().toISOString();

  const LEGAL = 'em conformidade com a NT-17 da Lei 4.335/2013 e demais normas regulamentadoras aplicáveis.';
  const CONTENTS_FORMACAO = [
    'Prevenção e combate a incêndios',
    'Uso de extintores portáteis',
    'Evacuação e abandono de área',
    'Primeiros socorros básicos',
  ];
  const CONTENTS_RECICLAGEM = [
    'Uso de extintores portáteis',
    'Revisão de procedimentos de evacuação',
    'Atualização NR-23',
  ];

  function makeId(n) { return `turma_${1700000000000 + n * 86400000}`; }
  function updAt(daysAgo) {
    const d = new Date(Date.now() - daysAgo * 86400000);
    return d.toISOString();
  }

  const turmas = [
    // ── VALID ────────────────────────────────────────────────────────────────
    {
      id: makeId(1),
      companyId: companyIds[0], companyName: 'Construtora ABC Ltda',
      courseData: {
        date: '2026-05-10', city: 'Campo Grande', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: [
        makeStudent(0, 'Formação'),  makeStudent(1, 'Formação'),
        makeStudent(2, 'Formação'),  makeStudent(3, 'Reciclagem'),
        makeStudent(4, 'Formação'),  makeStudent(5, 'Formação'),
        makeStudent(6, 'Formação'),  makeStudent(7, 'Reciclagem'),
        makeStudent(8, 'Formação'),  makeStudent(9, 'Formação'),
        makeStudent(10,'Reciclagem'), makeStudent(11,'Formação'),
        makeStudent(12,'Formação'),  makeStudent(13,'Reciclagem'),
        makeStudent(14,'Formação'),  makeStudent(15,'Formação'),
        makeStudent(16,'Reciclagem'), makeStudent(17,'Formação'),
      ],
      createdAt: updAt(38), updatedAt: updAt(38),
    },
    {
      id: makeId(2),
      companyId: companyIds[1], companyName: 'Shopping Popular MS',
      courseData: {
        date: '2026-04-22', city: 'Campo Grande', state: 'MS',
        workload: '24', validityMonths: '12', templateId: 'modelo-basico-01',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 22 }, (_, i) => makeStudent(i + 2, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(56), updatedAt: updAt(56),
    },
    {
      id: makeId(3),
      companyId: companyIds[6], companyName: 'Hospital São Lucas',
      courseData: {
        date: '2026-03-15', city: 'Campo Grande', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 19 }, (_, i) => makeStudent(i + 1, i % 4 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(94), updatedAt: updAt(94),
    },
    {
      id: makeId(4),
      companyId: companyIds[5], companyName: 'Escola Est. João XXIII',
      courseData: {
        date: '2026-02-08', city: 'Campo Grande', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-basico-02',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 16 }, (_, i) => makeStudent(i + 3, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(129), updatedAt: updAt(129),
    },
    {
      id: makeId(5),
      companyId: companyIds[2], companyName: 'Hotel Central Corumbá',
      courseData: {
        date: '2026-01-20', city: 'Corumbá', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_RECICLAGEM, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 11 }, (_, i) => makeStudent(i + 5, i % 2 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(148), updatedAt: updAt(148),
    },
    {
      id: makeId(6),
      companyId: companyIds[7], companyName: 'Posto Rota 66',
      courseData: {
        date: '2025-12-05', city: 'Aquidauana', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-basico-01',
        contents: CONTENTS_RECICLAGEM, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 9 }, (_, i) => makeStudent(i + 7, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(194), updatedAt: updAt(194),
    },
    {
      id: makeId(7),
      companyId: companyIds[3], companyName: 'Metalúrgica Sul Ltda',
      courseData: {
        date: '2025-11-18', city: 'Dourados', state: 'MS',
        workload: '24', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 13 }, (_, i) => makeStudent(i, i % 4 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(211), updatedAt: updAt(211),
    },
    {
      id: makeId(8),
      companyId: companyIds[4], companyName: 'Supermercado Bom Preço',
      courseData: {
        date: '2025-10-03', city: 'Três Lagoas', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-basico-02',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 20 }, (_, i) => makeStudent(i, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(257), updatedAt: updAt(257),
    },
    {
      id: makeId(9),
      companyId: companyIds[0], companyName: 'Construtora ABC Ltda',
      courseData: {
        date: '2025-09-14', city: 'Campo Grande', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_RECICLAGEM, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 11 }, (_, i) => makeStudent(i + 9, i % 2 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(276), updatedAt: updAt(276),
    },
    {
      id: makeId(10),
      companyId: companyIds[1], companyName: 'Shopping Popular MS',
      courseData: {
        date: '2025-08-27', city: 'Campo Grande', state: 'MS',
        workload: '24', validityMonths: '12', templateId: 'modelo-basico-01',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 15 }, (_, i) => makeStudent(i + 4, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(294), updatedAt: updAt(294),
    },

    // ── EXPIRING (vence entre 2026-06-17 e 2026-07-17) ──────────────────────
    {
      id: makeId(11),
      companyId: companyIds[3], companyName: 'Metalúrgica Sul Ltda',
      courseData: {
        date: '2025-06-20', city: 'Dourados', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 11 }, (_, i) => makeStudent(i + 6, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(362), updatedAt: updAt(362),
    },
    {
      id: makeId(12),
      companyId: companyIds[4], companyName: 'Supermercado Bom Preço',
      courseData: {
        date: '2025-07-01', city: 'Três Lagoas', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-basico-02',
        contents: CONTENTS_RECICLAGEM, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 9 }, (_, i) => makeStudent(i + 11, 'Reciclagem')),
      createdAt: updAt(351), updatedAt: updAt(351),
    },
    {
      id: makeId(13),
      companyId: companyIds[2], companyName: 'Hotel Central Corumbá',
      courseData: {
        date: '2025-07-12', city: 'Corumbá', state: 'MS',
        workload: '24', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 7 }, (_, i) => makeStudent(i + 13, i % 2 === 0 ? 'Formação' : 'Reciclagem')),
      createdAt: updAt(340), updatedAt: updAt(340),
    },

    // ── EXPIRED ───────────────────────────────────────────────────────────────
    {
      id: makeId(14),
      companyId: companyIds[7], companyName: 'Posto Rota 66',
      courseData: {
        date: '2025-05-10', city: 'Aquidauana', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-basico-01',
        contents: CONTENTS_RECICLAGEM, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 6 }, (_, i) => makeStudent(i + 14, 'Reciclagem')),
      createdAt: updAt(403), updatedAt: updAt(403),
    },
    {
      id: makeId(15),
      companyId: null, companyName: 'Escola Municipal Padre Anchieta',
      courseData: {
        date: '2025-03-22', city: 'Campo Grande', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_FORMACAO, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 14 }, (_, i) => makeStudent(i + 2, i % 3 === 0 ? 'Reciclagem' : 'Formação')),
      createdAt: updAt(452), updatedAt: updAt(452),
    },
    {
      id: makeId(16),
      companyId: null, companyName: 'Indústria Química Leste',
      courseData: {
        date: '2024-11-30', city: 'Campo Grande', state: 'MS',
        workload: '24', validityMonths: '12', templateId: 'modelo-basico-02',
        contents: CONTENTS_FORMACAO, instructors: ['João Carlos Mendes'], legalText: LEGAL,
      },
      students: Array.from({ length: 8 }, (_, i) => makeStudent(i + 8, 'Formação')),
      createdAt: updAt(565), updatedAt: updAt(565),
    },
    {
      id: makeId(17),
      companyId: null, companyName: 'Construtora Novo Horizonte',
      courseData: {
        date: '2025-01-15', city: 'Corumbá', state: 'MS',
        workload: '16', validityMonths: '12', templateId: 'modelo-oficial',
        contents: CONTENTS_RECICLAGEM, instructors: ['Marcos Souza'], legalText: LEGAL,
      },
      students: Array.from({ length: 5 }, (_, i) => makeStudent(i + 15, 'Reciclagem')),
      createdAt: updAt(518), updatedAt: updAt(518),
    },

    // ── SEM VALIDADE (sem data) ───────────────────────────────────────────────
    {
      id: makeId(18),
      companyId: null, companyName: null,
      courseData: {
        date: '', city: 'Campo Grande', state: 'MS',
        workload: '', validityMonths: '', templateId: 'modelo-basico-01',
        contents: [], instructors: [], legalText: LEGAL,
      },
      students: Array.from({ length: 4 }, (_, i) => makeStudent(i + 16, 'Formação')),
      createdAt: updAt(5), updatedAt: updAt(5),
    },
  ];

  return turmas;
}

const SYSTEM_SETTINGS = {
  instructorName: 'João Carlos Mendes',
  companyDisplay: 'Elitte Extintores',
  defaultCity: 'Campo Grande',
  defaultState: 'MS',
  defaultWorkload: '16',
};

module.exports = { seedDatabase, buildTurmasData, SYSTEM_SETTINGS, STUDENTS_DATA };
