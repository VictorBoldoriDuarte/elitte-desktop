// Run with: npx electron seed-test.js
const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'data', 'elitte_certificados.db'));
db.pragma('foreign_keys = ON');

const now = new Date().toISOString();

// ── EMPRESAS ──
const empresas = [
  { name: 'Atacadão Distribuidora', cnpj: '75.315.333/0001-09', responsible_name: 'Carlos Alberto Silva', phone: '(67) 3321-4455', email: 'contato@atacadao.com', city: 'Campo Grande', state: 'MS', client_type: 'Empresa', address: 'Av. Bandeirantes, 1200 - Vila Aurora' },
  { name: 'Escola Municipal Padre Anchieta', cnpj: '12.456.789/0001-00', responsible_name: 'Maria José Santos', phone: '(67) 3344-5566', email: 'direcao@anchieta.edu.br', city: 'Campo Grande', state: 'MS', client_type: 'Escola', address: 'Rua 14 de Julho, 890 - Centro' },
  { name: 'Condomínio Residencial Park Sul', cnpj: '33.221.110/0001-55', responsible_name: 'Roberto Mendes', phone: '(67) 3388-9900', email: 'sindico@parksul.com', city: 'Campo Grande', state: 'MS', client_type: 'Condomínio', address: 'Rua das Palmeiras, 500 - Jardim dos Estados' },
  { name: 'Indústria Metalúrgica Aço Forte', cnpj: '55.667.788/0001-22', responsible_name: 'Fernando Oliveira', phone: '(67) 3355-1122', email: 'seguranca@acoforte.ind.br', city: 'Três Lagoas', state: 'MS', client_type: 'Indústria', address: 'Rodovia BR-158, KM 42 - Distrito Industrial' },
  { name: 'Supermercado Bom Preço', cnpj: '44.556.677/0001-33', responsible_name: 'Ana Paula Costa', phone: '(67) 3322-7788', email: 'gerencia@bompreco.com.br', city: 'Dourados', state: 'MS', client_type: 'Comércio', address: 'Av. Marcelino Pires, 2340' },
];

const insertEmpresa = db.prepare(`INSERT OR IGNORE INTO companies
  (name, cnpj, responsible_name, phone, email, city, state, client_type, address, created_at)
  VALUES (@name, @cnpj, @responsible_name, @phone, @email, @city, @state, @client_type, @address, @now)`);

const companyIds = [];
for (const e of empresas) {
  try {
    const info = insertEmpresa.run({ ...e, now });
    companyIds.push(info.lastInsertRowid || db.prepare('SELECT id FROM companies WHERE name = ?').get(e.name).id);
  } catch {
    const existing = db.prepare('SELECT id FROM companies WHERE name = ?').get(e.name);
    if (existing) companyIds.push(existing.id);
  }
}
console.log(`✅ ${companyIds.length} empresas`);

// ── EXTINTORES ──
const tipos = ['Pó químico ABC', 'CO₂', 'Água pressurizada', 'Espuma mecânica', 'Pó químico BC'];
const caps = ['4 kg', '6 kg', '8 kg', '12 kg', '10 L'];
const locais = ['Recepção', 'Corredor principal', 'Almoxarifado', 'Cozinha', 'Escritório', 'Portaria', 'Estacionamento', 'Sala de máquinas', 'Auditório', 'Refeitório'];
const statusOpts = ['normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'usado', 'necessita_manutencao'];
const fabricantes = ['Kidde', 'Extinbras', 'Bucka', 'Resil', 'Metalcasty'];

const insertExt = db.prepare(`INSERT OR IGNORE INTO fire_extinguishers
  (company_id, internal_number, serial_number, extinguisher_type, capacity, location,
   last_recharge_date, expiration_date, next_inspection_date, operational_status,
   fire_class, manufacturer, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

const insertHist = db.prepare(`INSERT INTO fire_extinguisher_history
  (extinguisher_id, action, description, old_status, new_status, created_at)
  VALUES (?, ?, ?, ?, ?, ?)`);

let extCount = 0;
for (let ci = 0; ci < companyIds.length; ci++) {
  const cid = companyIds[ci];
  const numExt = 4 + Math.floor(Math.random() * 6);
  for (let i = 1; i <= numExt; i++) {
    const num = String(i).padStart(3, '0');
    const serial = 'EXT' + String(cid).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 900000 + 100000));
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const cap = caps[Math.floor(Math.random() * caps.length)];
    const local = locais[Math.floor(Math.random() * locais.length)];
    const status = statusOpts[Math.floor(Math.random() * statusOpts.length)];
    const fab = fabricantes[Math.floor(Math.random() * fabricantes.length)];

    // Datas variadas para todos os status
    const daysOffset = Math.floor(Math.random() * 400) - 60;
    const expDate = new Date(); expDate.setDate(expDate.getDate() + daysOffset);
    const rechargeDate = new Date(); rechargeDate.setFullYear(rechargeDate.getFullYear() - 1);
    const nextInsp = new Date(); nextInsp.setMonth(nextInsp.getMonth() + 6);
    const fireClass = tipo.includes('ABC') ? 'ABC' : tipo.includes('BC') ? 'BC' : tipo.includes('CO') ? 'BC' : 'A';

    try {
      const info = insertExt.run(cid, num, serial, tipo, cap, local,
        rechargeDate.toISOString().slice(0, 10), expDate.toISOString().slice(0, 10),
        nextInsp.toISOString().slice(0, 10), status, fireClass, fab, now, now);
      if (info.lastInsertRowid) {
        insertHist.run(info.lastInsertRowid, 'cadastro', 'Dados de teste', null, status, now);
        extCount++;
      }
    } catch {}
  }
}
console.log(`✅ ${extCount} extintores`);

// ── ASSINANTES ──
const eliza = db.prepare("SELECT id FROM signatories WHERE name LIKE '%ELIZA%'").get();
if (eliza) {
  db.prepare('UPDATE signatories SET category = ? WHERE id = ?').run('empresa', eliza.id);
  console.log(`✅ Eliza → categoria "empresa" (id: ${eliza.id})`);
}

const countSig = db.prepare('SELECT COUNT(*) as c FROM signatories').get().c;
if (countSig < 4) {
  const insertSig = db.prepare(`INSERT INTO signatories
    (name, role, category, registration, cpf, srte, active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`);
  insertSig.run('CARLOS EDUARDO LIMA', 'INSTRUTOR DE BRIGADA', 'instrutor', 'REG. CBMS - 31/021055/2026', '123.456.789-00', 'SRTÊ 0011400/MS', now, now);
  console.log('✅ Assinante adicional inserido');
}

// ── RESUMO ──
const stats = {
  empresas: db.prepare('SELECT COUNT(*) as c FROM companies').get().c,
  extintores: db.prepare('SELECT COUNT(*) as c FROM fire_extinguishers').get().c,
  assinantes: db.prepare('SELECT COUNT(*) as c FROM signatories').get().c,
};

db.close();
console.log(`\n🎯 Banco populado com sucesso!`);
console.log(`   ${stats.empresas} empresas | ${stats.extintores} extintores | ${stats.assinantes} assinantes`);
process.exit(0);
