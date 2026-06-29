import { jsPDF } from 'jspdf';
import { FireExtinguisher } from '../types/extinguisher';
import { Company } from '../types/company';
import { Signatory } from '../types/signatory';
import { calculateExtStatus, statusColor } from './extinguisherStatus';
import elitteLogo from '../assets/elitte-logo.png';

const RED: [number, number, number] = [180, 0, 0];
const DARK: [number, number, number] = [35, 35, 35];
const GRAY: [number, number, number] = [100, 100, 100];
const LGRAY: [number, number, number] = [180, 180, 180];
const GOLD: [number, number, number] = [170, 140, 60];

function getSysSettings() {
  try { return JSON.parse(localStorage.getItem('elitte_system_settings') || '{}'); } catch { return {}; }
}

function fmtDate(iso: string | null) {
  if (!iso) return '—';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}

function loadImageAsBase64(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve('');
    img.src = src;
  });
}

let cachedLogo: string | null = null;

const LEGAL_FOOTER ='Este documento foi gerado com base nos dados cadastrados no sistema e tem finalidade de controle, rastreabilidade e apresentação técnica dos extintores registrados. A validade legal, quando aplicável, deve observar legislação estadual, normas técnicas, Inmetro e exigências do Corpo de Bombeiros competente.';

function drawPageHeader(doc: jsPDF, companyDisplay: string) {
  const W = 210;
  const mL = 14;
  const mR = 14;
  doc.setFillColor(...RED);
  doc.rect(0, 0, W, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...DARK);
  doc.text(companyDisplay.toUpperCase(), mL, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text('Controle de Extintores — Segurança Contra Incêndio', mL, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...LGRAY);
  doc.text(`Emitido em ${new Date().toLocaleDateString('pt-BR')}`, W - mR, 20, { align: 'right' });
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.6);
  doc.line(mL, 23, W - mR, 23);
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.15);
  doc.line(mL, 23.8, W - mR, 23.8);
}

function drawPageFooter(doc: jsPDF, companyDisplay: string, pageNum: number, totalPages: number) {
  const W = 210;
  const mL = 14;
  const mR = 14;
  doc.setFillColor(...RED);
  doc.rect(0, 293, W, 4, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(...LGRAY);
  doc.text(`${companyDisplay} — Documento gerado eletronicamente`, mL, 290);
  doc.text(`Página ${pageNum} de ${totalPages}`, W - mR, 290, { align: 'right' });
}

export function generateExtReport(extinguishers: FireExtinguisher[], company: Company | null) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const mL = 14;
  const mR = 14;
  const cW = W - mL - mR;
  const settings = getSysSettings();
  const companyDisplay = settings.companyDisplay || 'Elitte Extintores';

  drawPageHeader(doc, companyDisplay);

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...RED);
  doc.text('RELATÓRIO DE EXTINTORES', W - mR, 15, { align: 'right' });

  let y = 28;

  // Company info
  if (company) {
    const halfW = (cW - 4) / 2;
    const infoField = (label: string, value: string, x: number, iy: number, w: number) => {
      doc.setFillColor(248, 248, 248);
      doc.roundedRect(x, iy, w, 14, 1.5, 1.5, 'F');
      doc.setDrawColor(230, 230, 230);
      doc.roundedRect(x, iy, w, 14, 1.5, 1.5, 'S');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(...LGRAY);
      doc.text(label.toUpperCase(), x + 3, iy + 4.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...DARK);
      doc.text(value || '—', x + 3, iy + 10.5);
    };

    infoField('Empresa / Cliente', company.name, mL, y, halfW);
    infoField('CNPJ / CPF', company.cnpj ?? '—', mL + halfW + 4, y, halfW);
    y += 18;
    const thirdW = (cW - 8) / 3;
    infoField('Tipo de Cliente', company.client_type ?? '—', mL, y, thirdW);
    infoField('Cidade / UF', `${company.city ?? '—'} / ${company.state ?? '—'}`, mL + thirdW + 4, y, thirdW);
    infoField('Responsável', company.responsible_name ?? '—', mL + (thirdW + 4) * 2, y, thirdW);
    y += 22;
  }

  // Summary counts
  let valid = 0, expiring = 0, urgent = 0, expired = 0, maint = 0;
  for (const e of extinguishers) {
    const s = calculateExtStatus(e);
    if (s.status === 'valido') valid++;
    else if (s.status === 'a_vencer') expiring++;
    else if (s.status === 'recarga_urgente') urgent++;
    else if (s.status === 'vencido') expired++;
    else maint++;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('RESUMO', mL, y);
  doc.setLineWidth(0.3);
  doc.setDrawColor(...RED);
  doc.line(mL, y + 1.5, mL + 20, y + 1.5);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...DARK);
  const summaryItems = [
    `Total: ${extinguishers.length}`,
    `Válidos: ${valid}`,
    `A vencer: ${expiring}`,
    `Urgente: ${urgent}`,
    `Vencidos: ${expired}`,
    `Manutenção: ${maint}`,
  ];
  doc.text(summaryItems.join('   |   '), mL, y);
  y += 8;

  // Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('EXTINTORES', mL, y);
  doc.line(mL, y + 1.5, mL + 26, y + 1.5);
  y += 5;

  // Table header
  const cols = [10, 30, 28, 18, 30, 22, 22, 22];
  const headers = ['Nº', 'Série', 'Tipo', 'Cap.', 'Local', 'Recarga', 'Validade', 'Status'];

  doc.setFillColor(...RED);
  doc.roundedRect(mL, y, cW, 7, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(255, 255, 255);
  let cx = mL + 2;
  headers.forEach((h, i) => { doc.text(h, cx, y + 4.8); cx += cols[i]; });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);

  extinguishers.forEach((ext, i) => {
    y += 7;
    if (y > 268) {
      doc.addPage();
      drawPageHeader(doc, companyDisplay);
      y = 28;
      doc.setFillColor(...RED);
      doc.roundedRect(mL, y, cW, 7, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      cx = mL + 2;
      headers.forEach((h, j) => { doc.text(h, cx, y + 4.8); cx += cols[j]; });
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
    }

    const isEven = i % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 248, isEven ? 255 : 250);
    doc.rect(mL, y - 0.5, cW, 7, 'F');
    doc.setDrawColor(240, 240, 240);
    doc.setLineWidth(0.1);
    doc.line(mL, y + 6.5, mL + cW, y + 6.5);

    const s = calculateExtStatus(ext);
    cx = mL + 2;
    doc.setTextColor(...DARK);
    doc.text(ext.internal_number, cx, y + 4.5); cx += cols[0];
    doc.text(ext.serial_number.substring(0, 18), cx, y + 4.5); cx += cols[1];
    doc.text(ext.extinguisher_type.substring(0, 16), cx, y + 4.5); cx += cols[2];
    doc.text(ext.capacity ?? '—', cx, y + 4.5); cx += cols[3];
    doc.text((ext.location ?? '—').substring(0, 18), cx, y + 4.5); cx += cols[4];
    doc.setTextColor(...GRAY);
    doc.text(fmtDate(ext.last_recharge_date), cx, y + 4.5); cx += cols[5];
    doc.text(fmtDate(ext.expiration_date), cx, y + 4.5); cx += cols[6];

    if (s.severity === 'success') doc.setTextColor(34, 197, 94);
    else if (s.severity === 'warning') doc.setTextColor(234, 179, 8);
    else if (s.severity === 'orange') doc.setTextColor(249, 115, 22);
    else doc.setTextColor(239, 68, 68);
    doc.setFont('helvetica', 'bold');
    doc.text(s.label.substring(0, 14), cx, y + 4.5);
    doc.setFont('helvetica', 'normal');
  });

  y += 12;

  // Legal footer text
  if (y > 260) { doc.addPage(); drawPageHeader(doc, companyDisplay); y = 30; }
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6);
  doc.setTextColor(...LGRAY);
  const legalLines = doc.splitTextToSize('Observação: ' + LEGAL_FOOTER, cW);
  doc.text(legalLines, mL, Math.min(y, 275));

  // Page footers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageFooter(doc, companyDisplay, p, totalPages);
  }

  const safeName = (company?.name ?? 'geral').replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim();
  doc.save(`Relatorio-Extintores-${safeName}.pdf`);
}

export async function generateExtCertificate(extinguishers: FireExtinguisher[], company: Company, signatories: Signatory[] = [], previewOnly = false): Promise<string | void> {
  // Load logo
  if (!cachedLogo) cachedLogo = await loadImageAsBase64(elitteLogo);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, H = 297, mL = 18, mR = 18, cW = W - mL - mR;
  const settings = getSysSettings();
  const companyDisplay = settings.companyDisplay || 'Elitte Extintores';
  const today = new Date().toLocaleDateString('pt-BR');
  const certNum = `EXT-${Date.now().toString(36).toUpperCase()}`;
  const clientLabel = (company.client_type ?? 'empresa').toLowerCase();
  const article = ['escola','indústria','instituição'].includes(clientLabel) ? 'a' : 'o';

  // ── Triple decorative border ──
  doc.setDrawColor(200, 175, 90);
  doc.setLineWidth(2);
  doc.rect(5, 5, W - 10, H - 10, 'S');
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.rect(8, 8, W - 16, H - 16, 'S');
  doc.setLineWidth(0.2);
  doc.rect(10, 10, W - 20, H - 20, 'S');

  // Corner diamonds
  const diamond = (cx: number, cy: number) => {
    doc.setFillColor(...GOLD);
    doc.triangle(cx, cy - 3, cx + 3, cy, cx, cy + 3, 'F');
    doc.triangle(cx, cy - 3, cx - 3, cy, cx, cy + 3, 'F');
  };
  diamond(10, 10); diamond(W - 10, 10); diamond(10, H - 10); diamond(W - 10, H - 10);

  // ── Watermark ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(60);
  doc.setTextColor(245, 243, 238);
  doc.text('CERTIFICADO', W / 2, H / 2 - 10, { align: 'center', angle: 35 });

  // ── Top red band with gradient effect ──
  doc.setFillColor(140, 0, 0);
  doc.rect(10, 10, W - 20, 3.5, 'F');
  doc.setFillColor(...RED);
  doc.rect(10, 13.5, W - 20, 3.5, 'F');

  // ── Logo + Company header ──
  const logoSize = 28;
  if (cachedLogo) {
    try { doc.addImage(cachedLogo, 'PNG', mL, 20, logoSize, logoSize); } catch {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text(companyDisplay.toUpperCase(), W / 2, 30, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text('Prevenção e Combate a Incêndio · Controle e Certificação de Extintores', W / 2, 36, { align: 'center' });

  const logoOffset = 40;

  // Decorative line under header
  const lineY1 = logoOffset + 12;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.line(mL + 20, lineY1, W - mR - 20, lineY1);
  doc.setFillColor(...RED);
  doc.circle(W / 2, lineY1, 1.5, 'F');
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.3);
  doc.line(mL + 35, lineY1 + 1.5, W - mR - 35, lineY1 + 1.5);

  // ── Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...RED);
  doc.text('CERTIFICADO DE CONFORMIDADE', W / 2, lineY1 + 12, { align: 'center' });
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text('EXTINTORES DE INCÊNDIO', W / 2, lineY1 + 18, { align: 'center' });

  // Cert number
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...LGRAY);
  doc.text(`Nº ${certNum}  ·  ${today}`, W / 2, lineY1 + 23, { align: 'center' });

  // ── Client card ──
  let y = lineY1 + 28;
  doc.setFillColor(250, 249, 247);
  doc.roundedRect(mL, y, cW, 20, 2.5, 2.5, 'F');
  doc.setDrawColor(210, 200, 170);
  doc.setLineWidth(0.3);
  doc.roundedRect(mL, y, cW, 20, 2.5, 2.5, 'S');
  // Gold left accent
  doc.setFillColor(...GOLD);
  doc.rect(mL, y + 3, 1.5, 14, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  doc.text(company.name.toUpperCase(), mL + 7, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  const infoParts = [
    company.client_type ? `${company.client_type}` : null,
    company.cnpj ? `CNPJ/CPF: ${company.cnpj}` : null,
    company.city ? `${company.city}/${company.state}` : null,
  ].filter(Boolean).join('   ·   ');
  doc.text(infoParts || '—', mL + 7, y + 13);
  if (company.responsible_name || company.address) {
    doc.setFontSize(6.5);
    doc.setTextColor(140, 140, 140);
    const sub = [company.responsible_name ? `Resp.: ${company.responsible_name}` : null, company.address].filter(Boolean).join('   ·   ');
    doc.text(sub || '', mL + 7, y + 17.5);
  }

  // ── Declaration ──
  y += 27;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  const decl =
    `Certificamos que ${article} ${clientLabel} ${company.name.toUpperCase()}` +
    `${company.cnpj ? `, inscrit${article === 'a' ? 'a' : 'o'} sob CNPJ/CPF ${company.cnpj}` : ''}` +
    `, possui os extintores de incêndio relacionados neste documento devidamente cadastrados, inspecionados e, ` +
    `conforme as datas registradas, dentro do prazo de validade, estando aptos para controle interno de segurança ` +
    `contra incêndio, em observância à NR-23, ABNT NBR 12962 e normas técnicas aplicáveis.`;
  const dLines = doc.splitTextToSize(decl, cW);
  doc.text(dLines, mL, y, { lineHeightFactor: 1.65 });
  y += dLines.length * 5.8 + 5;

  // ── Table ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...GOLD);
  doc.text('EXTINTORES CERTIFICADOS', mL + 2, y);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.line(mL, y + 2, mL + 52, y + 2);
  y += 5;

  const cols = [10, 28, 28, 13, 28, 22, 22, 23];
  const heads = ['Nº', 'Nº de Série', 'Tipo', 'Cap.', 'Localização', 'Recarga', 'Validade', 'Situação'];

  // Header with red gradient
  doc.setFillColor(140, 0, 0);
  doc.rect(mL, y, cW, 3.5, 'F');
  doc.setFillColor(180, 0, 0);
  doc.rect(mL, y + 3.5, cW, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(255, 255, 255);
  let cx = mL + 2;
  heads.forEach((h, i) => { doc.text(h, cx, y + 5.5); cx += cols[i]; });

  // Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  extinguishers.forEach((ext, i) => {
    y += 7.5;
    if (y > 215) return;
    const even = i % 2 === 0;
    doc.setFillColor(even ? 255 : 250, even ? 255 : 249, even ? 255 : 247);
    doc.rect(mL, y - 0.5, cW, 7.5, 'F');
    // Left border accent
    doc.setFillColor(34, 160, 80);
    doc.rect(mL, y - 0.5, 1, 7.5, 'F');
    // Bottom line
    doc.setDrawColor(230, 228, 222);
    doc.setLineWidth(0.08);
    doc.line(mL + 1, y + 7, mL + cW, y + 7);

    cx = mL + 3;
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.text(ext.internal_number, cx, y + 5); cx += cols[0];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 100, 100);
    doc.text(ext.serial_number.substring(0, 16), cx, y + 5); cx += cols[1];
    doc.setFontSize(7);
    doc.setTextColor(50, 50, 50);
    doc.text(ext.extinguisher_type.substring(0, 16), cx, y + 5); cx += cols[2];
    doc.text(ext.capacity ?? '—', cx, y + 5); cx += cols[3];
    doc.setTextColor(100, 100, 100);
    doc.text((ext.location ?? '—').substring(0, 16), cx, y + 5); cx += cols[4];
    doc.setFontSize(6.5);
    doc.text(fmtDate(ext.last_recharge_date), cx, y + 5); cx += cols[5];
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(7);
    doc.text(fmtDate(ext.expiration_date), cx, y + 5); cx += cols[6];
    // Status text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(22, 140, 65);
    doc.text('CONFORME', cx + 1, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
  });

  // Table bottom border
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.line(mL, y + 7.5, mL + cW, y + 7.5);

  // Total box
  y += 12;
  doc.setFillColor(250, 249, 247);
  doc.roundedRect(mL, Math.min(y - 2, 226), cW, 10, 1.5, 1.5, 'F');
  doc.setDrawColor(210, 200, 170);
  doc.setLineWidth(0.2);
  doc.roundedRect(mL, Math.min(y - 2, 226), cW, 10, 1.5, 1.5, 'S');
  doc.setFontSize(8);
  doc.setTextColor(50, 50, 50);
  doc.setFont('helvetica', 'bold');
  const totalText = `${extinguishers.length} extintor${extinguishers.length !== 1 ? 'es' : ''}`;
  doc.text(totalText, mL + 5, Math.min(y + 3.5, 231.5));
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('— Todos dentro da validade e em conformidade.', mL + 5 + doc.getTextWidth(totalText) + 2, Math.min(y + 3.5, 231.5));

  // References
  y = Math.min(y + 12, 238);
  doc.setFontSize(6);
  doc.setTextColor(...LGRAY);
  doc.text('Ref.: NR-23 (Proteção Contra Incêndios) · ABNT NBR 12962 · Portaria INMETRO/ME nº 58/2022', mL, y);

  // ── Signatures ──
  const sigY = Math.max(y + 10, 250);
  const sigList: { name: string; title: string; line1: string; line2: string }[] = [];

  if (signatories.length > 0) {
    signatories.forEach(s => {
      const isE = s.category === 'empresa' || s.category === 'diretor';
      sigList.push({
        name: isE ? companyDisplay.toUpperCase() : s.name,
        title: isE ? s.name : s.role,
        line1: isE ? s.role : (s.registration || ''),
        line2: isE
          ? [s.registration, s.cpf ? `CPF: ${s.cpf}` : ''].filter(Boolean).join(' — ')
          : [s.cpf ? `CPF: ${s.cpf}` : '', s.srte || ''].filter(Boolean).join(' — '),
      });
    });
  }
  const hasRep = signatories.some(s => s.category === 'empresa' || s.category === 'diretor');
  if (company.responsible_name && !hasRep) {
    sigList.push({ name: company.responsible_name, title: 'RESPONSÁVEL DA EMPRESA', line1: company.name, line2: '' });
  }
  if (sigList.length === 0) {
    sigList.push({ name: '—', title: 'RESPONSÁVEL TÉCNICO', line1: '', line2: '' });
    sigList.push({ name: company.responsible_name || '—', title: 'RESPONSÁVEL DA EMPRESA', line1: '', line2: '' });
  }

  const sCount = Math.min(sigList.length, 3);
  const sGap = 6;
  const sBw = (cW - sGap * (sCount - 1)) / sCount;

  sigList.slice(0, 3).forEach((sig, i) => {
    const sx = mL + i * (sBw + sGap);
    // Gold accent line
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.5);
    doc.line(sx + 5, sigY, sx + sBw - 5, sigY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(40, 40, 40);
    doc.text(sig.name, sx + sBw / 2, sigY + 4.5, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(100, 100, 100);
    doc.text(sig.title, sx + sBw / 2, sigY + 8, { align: 'center' });

    if (sig.line1) { doc.setFontSize(5); doc.setTextColor(160, 160, 160); doc.text(sig.line1, sx + sBw / 2, sigY + 11, { align: 'center' }); }
    if (sig.line2) { doc.setFontSize(4.5); doc.text(sig.line2, sx + sBw / 2, sigY + 13.5, { align: 'center' }); }
  });

  // ── Legal ──
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(4.5);
  doc.setTextColor(175, 175, 175);
  const lgl = doc.splitTextToSize('Obs.: ' + LEGAL_FOOTER, cW);
  doc.text(lgl, mL, 271);

  // ── Bottom band ──
  doc.setFillColor(140, 0, 0);
  doc.rect(10, H - 14, W - 20, 2, 'F');
  doc.setFillColor(...RED);
  doc.rect(10, H - 12, W - 20, 2, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5);
  doc.setTextColor(180, 180, 180);
  doc.text(`${companyDisplay} · ${certNum} · Emitido em ${today}`, W / 2, H - 16, { align: 'center' });

  if (previewOnly) {
    const blob = doc.output('blob');
    return URL.createObjectURL(blob);
  }

  const safeName = company.name.replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim();
  doc.save(`Certificado-Extintores-${safeName}.pdf`);
}
