// Run with: npx electron generate-preview.js
// Generates a preview certificate PDF and opens it

const Database = require('better-sqlite3');
const path = require('path');
const { execSync } = require('child_process');

const db = new Database(path.join(__dirname, 'data', 'elitte_certificados.db'));
db.pragma('foreign_keys = ON');

// Get first company with extinguishers
const company = db.prepare(`
  SELECT c.* FROM companies c
  INNER JOIN fire_extinguishers e ON e.company_id = c.id
  GROUP BY c.id
  ORDER BY COUNT(e.id) DESC
  LIMIT 1
`).get();

if (!company) {
  console.log('Nenhuma empresa com extintores encontrada.');
  process.exit(1);
}

const extinguishers = db.prepare('SELECT * FROM fire_extinguishers WHERE company_id = ?').all(company.id);
const signatories = db.prepare('SELECT * FROM signatories WHERE active = 1').all();

console.log(`Empresa: ${company.name}`);
console.log(`Extintores: ${extinguishers.length}`);
console.log(`Assinantes: ${signatories.length}`);
signatories.forEach(s => console.log(`  - ${s.name} (${s.category})`));

// Write data to temp file for the renderer to pick up
const fs = require('fs');
const previewData = { company, extinguishers, signatories };
const tempPath = path.join(__dirname, 'data', 'preview-data.json');
fs.writeFileSync(tempPath, JSON.stringify(previewData, null, 2));
console.log(`\nDados salvos em: ${tempPath}`);
console.log('Abra o app, vá em Extintores, filtre pela empresa e gere o certificado para ver o preview.');

db.close();
process.exit(0);
