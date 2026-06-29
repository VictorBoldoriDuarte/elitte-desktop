import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTurmasCtx } from '../contexts/TurmasContext';
import { useCompaniesCtx } from '../contexts/CompaniesContext';
import { useCertificateGenerator } from '../hooks/useCertificateGenerator';
import { useGeneratedCerts } from '../hooks/useGeneratedCerts';
import { Student } from '../types/student';
import { CourseData } from '../types/course';
import { Turma } from '../types/turma';
import StudentForm from '../components/StudentForm/StudentForm';
import StudentTable from '../components/StudentTable/StudentTable';
import CourseForm from '../components/CourseForm/CourseForm';
import CertificateFront from '../components/CertificatePreview/CertificateFront';
import CertificateBack from '../components/CertificatePreview/CertificateBack';
import {
  ChevronLeft, Settings, Users, Award, Trash2,
  Download, FileText, Loader2, Building2, Search,
  Check, AlertTriangle, X, Lock, ClipboardList,
  CheckCircle2, XCircle, Copy, Pencil,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { DEFAULT_CONTENTS, readCustomContents } from '../data/contents';
import { INSTRUCTORS } from '../data/instructors';
import { Signatory } from '../types/signatory';
import { useSignatories } from '../hooks/useSignatories';

type Tab = 'alunos' | 'certificados' | 'configuracoes';

// ── Configurações tab ──────────────────────────────────────────────────────────
function ConfigTab({
  turma,
  onSave,
}: {
  turma: Turma;
  onSave: (patch: Partial<Turma>) => void;
}) {
  const { companies } = useCompaniesCtx();
  const [courseData, setCourseData] = useState<CourseData>({ ...turma.courseData });
  const [companyId, setCompanyId] = useState<number | null>(turma.companyId);
  const [companyName, setCompanyName] = useState<string | null>(turma.companyName);
  const [companySearch, setCompanySearch] = useState('');
  const [showCompanyPicker, setShowCompanyPicker] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave({ courseData, companyId, companyName });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filteredCompanies = companies.filter((c) =>
    c.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Company */}
      <div data-tour="turma-config-empresa" className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-elitte-gold" />
          Empresa
        </h3>
        <div className="flex items-center gap-3">
          <p className="text-white text-sm flex-1">
            {companyName || <span className="text-gray-500">Sem empresa vinculada</span>}
          </p>
          <button
            type="button"
            onClick={() => setShowCompanyPicker((v) => !v)}
            className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors border border-elitte-gold/10"
          >
            {showCompanyPicker ? 'Fechar' : 'Alterar'}
          </button>
        </div>

        {showCompanyPicker && (
          <div className="mt-3">
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
              <input
                type="text"
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                placeholder="Buscar empresa..."
                className="w-full pl-9 pr-3 py-2 bg-[#111] border border-elitte-gold/20 rounded-lg text-white text-xs placeholder-gray-600 focus:outline-none focus:border-elitte-gold/40"
              />
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              <button
                type="button"
                onClick={() => { setCompanyId(null); setCompanyName(null); setShowCompanyPicker(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                  companyId === null ? 'bg-elitte-red/10 text-white' : 'text-gray-500 hover:bg-white/5 hover:text-white'
                }`}
              >
                Sem empresa
              </button>
              {filteredCompanies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { setCompanyId(c.id); setCompanyName(c.name); setShowCompanyPicker(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                    companyId === c.id ? 'bg-elitte-red/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {companyId === c.id && <Check className="w-3 h-3 text-elitte-red flex-shrink-0" />}
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Course data */}
      <CourseForm courseData={courseData} onChange={(p) => setCourseData((prev) => ({ ...prev, ...p }))} />

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          {saved ? <Check className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
          {saved ? 'Salvo!' : 'Salvar Alterações'}
        </button>
      </div>
    </div>
  );
}

// ── Attendance list PDF ────────────────────────────────────────────────────────
function generateAttendanceList(turma: Turma) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const mL = 14;
  const mR = 14;
  const cW = pageW - mL - mR;

  const sysSettings = (() => {
    try { return JSON.parse(localStorage.getItem('elitte_system_settings') || '{}'); } catch { return {}; }
  })();
  const companyDisplay: string = sysSettings.companyDisplay || 'Elitte Extintores';

  const fmtDate = (iso: string) => {
    if (!iso) return '—';
    try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
  };

  const allContents = [...DEFAULT_CONTENTS, ...readCustomContents()];
  const selectedContents = turma.courseData.contents.length > 0
    ? allContents.filter((c) => turma.courseData.contents.includes(c.id))
    : allContents;

  const selectedInstructors = INSTRUCTORS.filter((i) => turma.courseData.instructors.includes(i.id));

  // ── Colors ──
  const RED: [number, number, number] = [180, 0, 0];
  const DARK: [number, number, number] = [35, 35, 35];
  const GRAY: [number, number, number] = [100, 100, 100];
  const LGRAY: [number, number, number] = [180, 180, 180];

  // ── Helper: draw page header ──
  const drawPageHeader = () => {
    // Top accent bar
    doc.setFillColor(...RED);
    doc.rect(0, 0, pageW, 4, 'F');

    // Company name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...DARK);
    doc.text(companyDisplay.toUpperCase(), mL, 15);

    // Subtitle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text('Treinamento e Capacitação em Segurança do Trabalho', mL, 20);

    // Document title - right side
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...RED);
    doc.text('LISTA DE PRESENÇA', pageW - mR, 15, { align: 'right' });

    // Date of document
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...LGRAY);
    doc.text(`Emitido em ${new Date().toLocaleDateString('pt-BR')}`, pageW - mR, 20, { align: 'right' });

    // Divider
    doc.setDrawColor(...RED);
    doc.setLineWidth(0.6);
    doc.line(mL, 23, pageW - mR, 23);
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.15);
    doc.line(mL, 23.8, pageW - mR, 23.8);
  };

  // ── Helper: draw info field ──
  const infoField = (label: string, value: string, x: number, y: number, w: number) => {
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(x, y, w, 14, 1.5, 1.5, 'F');
    doc.setDrawColor(230, 230, 230);
    doc.roundedRect(x, y, w, 14, 1.5, 1.5, 'S');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...LGRAY);
    doc.text(label.toUpperCase(), x + 3, y + 4.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...DARK);
    doc.text(value || '—', x + 3, y + 10.5);
  };

  // ── Page 1: Header ──
  drawPageHeader();

  // ── Course info cards ──
  let y = 28;
  const halfW = (cW - 4) / 2;
  const thirdW = (cW - 8) / 3;

  infoField('Empresa', turma.companyName ?? '—', mL, y, halfW);
  infoField('Data do Treinamento', fmtDate(turma.courseData.date), mL + halfW + 4, y, halfW);

  y += 18;
  infoField('Carga Horária', `${turma.courseData.workload || '—'} horas`, mL, y, thirdW);
  infoField('Local', `${turma.courseData.city || '—'} / ${turma.courseData.state || '—'}`, mL + thirdW + 4, y, thirdW);
  infoField('Validade', `${turma.courseData.validityMonths || '—'} meses`, mL + (thirdW + 4) * 2, y, thirdW);

  // ── Course Contents ──
  y += 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('CONTEÚDO PROGRAMÁTICO', mL, y);
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.3);
  doc.line(mL, y + 1.5, mL + 50, y + 1.5);

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...DARK);

  const colContentW = cW / 2;
  selectedContents.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = mL + col * colContentW;
    const iy = y + row * 5;
    doc.setFillColor(...RED);
    doc.circle(ix + 1.5, iy + 1, 0.8, 'F');
    doc.text(item.label, ix + 4.5, iy + 1.8);
  });

  y += Math.ceil(selectedContents.length / 2) * 5 + 4;

  // ── Student Table ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('PARTICIPANTES', mL, y);
  doc.setLineWidth(0.3);
  doc.line(mL, y + 1.5, mL + 30, y + 1.5);

  y += 5;

  // Table header
  const colN = 10;
  const colName = 68;
  const colCPF = 38;
  const colType = 22;
  const colSig = cW - colN - colName - colCPF - colType;

  doc.setFillColor(...RED);
  doc.roundedRect(mL, y, cW, 8, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);

  let cx = mL + 3;
  doc.text('Nº', cx, y + 5.5);
  cx += colN;
  doc.text('NOME COMPLETO', cx, y + 5.5);
  cx += colName;
  doc.text('CPF', cx, y + 5.5);
  cx += colCPF;
  doc.text('TIPO', cx, y + 5.5);
  cx += colType;
  doc.text('ASSINATURA', cx, y + 5.5);

  // Table rows
  const rowH = 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  turma.students.forEach((student, i) => {
    y += rowH;
    if (y > 260) {
      doc.addPage();
      drawPageHeader();
      y = 28;
      // Redraw table header on new page
      doc.setFillColor(...RED);
      doc.roundedRect(mL, y, cW, 8, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      cx = mL + 3;
      doc.text('Nº', cx, y + 5.5);
      cx += colN;
      doc.text('NOME COMPLETO', cx, y + 5.5);
      cx += colName;
      doc.text('CPF', cx, y + 5.5);
      cx += colCPF;
      doc.text('TIPO', cx, y + 5.5);
      cx += colType;
      doc.text('ASSINATURA', cx, y + 5.5);
      y += rowH;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    const isEven = i % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 248, isEven ? 255 : 250);
    doc.rect(mL, y - 0.5, cW, rowH, 'F');
    doc.setDrawColor(235, 235, 235);
    doc.setLineWidth(0.1);
    doc.line(mL, y + rowH - 0.5, mL + cW, y + rowH - 0.5);

    doc.setTextColor(...DARK);
    cx = mL + 3;
    doc.setTextColor(...LGRAY);
    doc.text(`${String(i + 1).padStart(2, '0')}`, cx, y + 5.5);
    cx += colN;
    doc.setTextColor(...DARK);
    const name = doc.splitTextToSize(student.name, colName - 3)[0];
    doc.text(name, cx, y + 5.5);
    cx += colName;
    doc.setTextColor(...GRAY);
    doc.text(student.cpf || '—', cx, y + 5.5);
    cx += colCPF;
    doc.setFontSize(7);
    doc.setTextColor(student.courseType === 'Reciclagem' ? 100 : 30, student.courseType === 'Reciclagem' ? 100 : 30, student.courseType === 'Reciclagem' ? 170 : 30);
    doc.text(student.courseType || '—', cx, y + 5.5);
    doc.setFontSize(8);
  });

  // Bottom border of table
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.4);
  doc.line(mL, y + rowH - 0.5, mL + cW, y + rowH - 0.5);

  // Total count
  y += rowH + 3;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...LGRAY);
  doc.text(`Total: ${turma.students.length} participante${turma.students.length !== 1 ? 's' : ''}`, mL + cW, y, { align: 'right' });

  // ── Signature section ──
  y += 12;
  if (y > 240) {
    doc.addPage();
    drawPageHeader();
    y = 35;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('RESPONSÁVEIS', mL, y);
  doc.setLineWidth(0.3);
  doc.line(mL, y + 1.5, mL + 30, y + 1.5);

  y += 10;

  if (selectedInstructors.length > 0) {
    const sigW = selectedInstructors.length === 1 ? cW : (cW - 10) / 2;
    selectedInstructors.forEach((inst, i) => {
      const sigX = mL + i * (sigW + 10);
      const lineY = y + 15;

      // Signature line
      doc.setDrawColor(...DARK);
      doc.setLineWidth(0.3);
      doc.line(sigX, lineY, sigX + sigW, lineY);

      // Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...DARK);
      doc.text(inst.name, sigX + sigW / 2, lineY + 4.5, { align: 'center' });

      // Role
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...GRAY);
      doc.text(inst.role, sigX + sigW / 2, lineY + 8.5, { align: 'center' });

      // Registration
      doc.setFontSize(6);
      doc.setTextColor(...LGRAY);
      doc.text(inst.registration, sigX + sigW / 2, lineY + 12, { align: 'center' });
      doc.text(`${inst.cpf} — ${inst.srte}`, sigX + sigW / 2, lineY + 15.5, { align: 'center' });
    });
  } else {
    // Fallback: generic signature lines
    const sigW = (cW - 20) / 2;
    [{ label: 'Instrutor(a)', x: mL }, { label: 'Responsável pela turma', x: mL + sigW + 20 }].forEach((s) => {
      doc.setDrawColor(...DARK);
      doc.setLineWidth(0.3);
      doc.line(s.x, y + 15, s.x + sigW, y + 15);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...GRAY);
      doc.text(s.label, s.x + sigW / 2, y + 19.5, { align: 'center' });
    });
  }

  // ── Page footer on all pages ──
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Bottom accent bar
    doc.setFillColor(...RED);
    doc.rect(0, 293, pageW, 4, 'F');

    // Footer text
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(...LGRAY);
    doc.text(
      `${companyDisplay} — Documento gerado eletronicamente`,
      mL, 290,
    );
    doc.text(
      `Página ${p} de ${totalPages}`,
      pageW - mR, 290,
      { align: 'right' },
    );
  }

  const safeName = (turma.companyName ?? 'turma').replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim();
  doc.save(`Lista-Presenca-${safeName}.pdf`);
}

// ── Company certificate PDF ───────────────────────────────────────────────────
function generateCompanyCertificate(turma: Turma, responsibleName: string, dbSignatories: Signatory[] = []) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const mL = 18;
  const mR = 18;
  const cW = W - mL - mR;

  const sysSettings = (() => {
    try { return JSON.parse(localStorage.getItem('elitte_system_settings') || '{}'); } catch { return {}; }
  })();
  const companyDisplay: string = sysSettings.companyDisplay || 'Elitte Extintores';

  const fmtDate = (iso: string) => {
    if (!iso) return '—';
    try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
  };

  const allContents = [...DEFAULT_CONTENTS, ...readCustomContents()];
  const selectedContents = turma.courseData.contents.length > 0
    ? allContents.filter((c) => turma.courseData.contents.includes(c.id))
    : allContents;

  const selectedInstructors = INSTRUCTORS.filter((i) => turma.courseData.instructors.includes(i.id));

  const RED: [number, number, number] = [180, 0, 0];
  const DARK: [number, number, number] = [35, 35, 35];
  const GRAY: [number, number, number] = [100, 100, 100];
  const LGRAY: [number, number, number] = [180, 180, 180];
  const GOLD: [number, number, number] = [170, 140, 60];

  // ── Decorative border ──
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1.2);
  doc.rect(8, 8, W - 16, 281, 'S');
  doc.setLineWidth(0.3);
  doc.rect(10, 10, W - 20, 277, 'S');

  // ── Top accent ──
  doc.setFillColor(...RED);
  doc.rect(10, 10, W - 20, 5, 'F');

  // ── Company header ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...DARK);
  doc.text(companyDisplay.toUpperCase(), W / 2, 28, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  doc.text('Treinamento e Capacitação em Segurança do Trabalho', W / 2, 34, { align: 'center' });

  // Gold divider
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.line(mL + 30, 38, W - mR - 30, 38);
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.2);
  doc.line(mL + 50, 39.5, W - mR - 50, 39.5);

  // ── Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...RED);
  doc.text('CERTIFICADO DE TREINAMENTO', W / 2, 50, { align: 'center' });

  // ── Declaration text ──
  let y = 60;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...DARK);

  const cityState = `${turma.courseData.city || '—'}/${turma.courseData.state || '—'}`;
  const declarationText =
    `Certificamos que os colaboradores da empresa ${(turma.companyName ?? '—').toUpperCase()}, ` +
    `participaram do treinamento de Brigada de Incêndio realizado em ${cityState}, ` +
    `na data de ${fmtDate(turma.courseData.date)}, com carga horária de ${turma.courseData.workload || '—'} horas, ` +
    `${turma.courseData.legalText || ''}`;

  const lines = doc.splitTextToSize(declarationText, cW);
  doc.text(lines, mL, y, { lineHeightFactor: 1.6 });
  y += lines.length * 5.5 + 6;

  // ── Participants table ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...RED);
  doc.text('PARTICIPANTES', mL, y);
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.3);
  doc.line(mL, y + 1.5, mL + 32, y + 1.5);
  y += 5;

  const tColN = 10;
  const tColName = cW - tColN - 40;
  const tColCPF = 40;

  // Table header
  doc.setFillColor(245, 245, 245);
  doc.rect(mL, y, cW, 7, 'F');
  doc.setDrawColor(220, 220, 220);
  doc.rect(mL, y, cW, 7, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...GRAY);
  doc.text('Nº', mL + 3, y + 4.8);
  doc.text('NOME COMPLETO', mL + tColN + 2, y + 4.8);
  doc.text('CPF', mL + tColN + tColName + 2, y + 4.8);

  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  turma.students.forEach((s, i) => {
    y += 6.5;
    if (y > 210) return;
    doc.setDrawColor(240, 240, 240);
    doc.setLineWidth(0.1);
    doc.line(mL, y + 2.5, mL + cW, y + 2.5);
    doc.setTextColor(...LGRAY);
    doc.text(`${String(i + 1).padStart(2, '0')}`, mL + 3, y + 1.5);
    doc.setTextColor(...DARK);
    doc.text(s.name, mL + tColN + 2, y + 1.5);
    doc.setTextColor(...GRAY);
    doc.text(s.cpf || '—', mL + tColN + tColName + 2, y + 1.5);
  });

  y += 10;

  // ── Course Contents ──
  if (y < 200) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...RED);
    doc.text('CONTEÚDO PROGRAMÁTICO', mL, y);
    doc.setDrawColor(...RED);
    doc.setLineWidth(0.3);
    doc.line(mL, y + 1.5, mL + 50, y + 1.5);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...DARK);

    const contentColW = cW / 2;
    selectedContents.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ix = mL + col * contentColW;
      const iy = y + row * 4.5;
      if (iy > 230) return;
      doc.setFillColor(...RED);
      doc.circle(ix + 1.5, iy + 1, 0.7, 'F');
      doc.text(item.label, ix + 4.5, iy + 1.8);
    });
    y += Math.ceil(selectedContents.length / 2) * 4.5 + 4;
  }

  // ── Validity ──
  if (y < 240) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(`Validade: ${turma.courseData.validityMonths || '12'} meses a partir da data de realização do treinamento.`, mL, y);
    y += 8;
  }

  // ── Signatures ──
  const sigY = Math.max(y + 5, 245);

  // Build from DB signatories (selected for this turma) + company responsible
  const sigList: { name: string; title: string; line1: string; line2: string }[] = [];

  // Add company responsible first
  if (responsibleName) {
    sigList.push({ name: responsibleName, title: 'RESPONSÁVEL DA EMPRESA', line1: turma.companyName ?? '', line2: '' });
  }

  // Add DB signatories matching turma's instructor IDs
  const turmaInstructorIds = turma.courseData.instructors.map(Number).filter(n => !isNaN(n));
  const matchedSigs = dbSignatories.filter(s => turmaInstructorIds.includes(s.id));

  if (matchedSigs.length > 0) {
    matchedSigs.forEach(s => {
      const isEmpresa = s.category === 'empresa' || s.category === 'diretor';
      sigList.push({
        name: isEmpresa ? companyDisplay.toUpperCase() : s.name,
        title: isEmpresa ? s.name : s.role,
        line1: isEmpresa ? s.role : (s.registration || ''),
        line2: [s.cpf ? `CPF: ${s.cpf}` : '', s.srte || ''].filter(Boolean).join(' — '),
      });
    });
  } else if (selectedInstructors.length > 0) {
    // Fallback to hardcoded INSTRUCTORS
    selectedInstructors.slice(0, 2).forEach(inst => {
      sigList.push({ name: inst.name, title: inst.role, line1: inst.registration, line2: `${inst.cpf} — ${inst.srte}` });
    });
  }

  // Ensure at least 2 signatures
  while (sigList.length < 2) {
    sigList.push({ name: '—', title: sigList.length === 0 ? 'RESPONSÁVEL TÉCNICO' : 'INSTRUTOR', line1: '', line2: '' });
  }

  const sigCount = Math.min(sigList.length, 3);
  const sigGap = 6;
  const sigBlockW = (cW - sigGap * (sigCount - 1)) / sigCount;

  sigList.slice(0, 3).forEach((sig, i) => {
    const sx = mL + i * (sigBlockW + sigGap);
    const lineY = sigY + 12;

    doc.setDrawColor(...DARK);
    doc.setLineWidth(0.3);
    doc.line(sx, lineY, sx + sigBlockW, lineY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...DARK);
    doc.text(sig.name, sx + sigBlockW / 2, lineY + 4, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...GRAY);
    doc.text(sig.title, sx + sigBlockW / 2, lineY + 7.5, { align: 'center' });

    if (sig.line1) {
      doc.setFontSize(5.5);
      doc.setTextColor(...LGRAY);
      doc.text(sig.line1, sx + sigBlockW / 2, lineY + 10.5, { align: 'center' });
    }
    if (sig.line2) {
      doc.setFontSize(5);
      doc.text(sig.line2, sx + sigBlockW / 2, lineY + 13, { align: 'center' });
    }
  });

  // ── Bottom accent ──
  doc.setFillColor(...RED);
  doc.rect(10, 282, W - 20, 5, 'F');

  // ── Footer ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.5);
  doc.setTextColor(...LGRAY);
  doc.text(`${companyDisplay} — Documento gerado eletronicamente em ${new Date().toLocaleDateString('pt-BR')}`, W / 2, 280, { align: 'center' });

  const safeName = (turma.companyName ?? 'empresa').replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim();
  doc.save(`Certificado-Empresa-${safeName}.pdf`);
}

// ── Certificados tab ───────────────────────────────────────────────────────────
function CertificadosTab({
  turma,
  registerFront,
  registerBack,
  onGenerateOne,
  onGenerateAll,
  onGenerateBatch,
  onGenerateCompanyCert,
  generating,
  progress,
}: {
  turma: Turma;
  registerFront: (id: string, el: HTMLElement | null) => void;
  registerBack: (id: string, el: HTMLElement | null) => void;
  onGenerateOne: (student: Student) => void;
  onGenerateAll: () => void;
  onGenerateBatch: () => void;
  onGenerateCompanyCert: () => void;
  generating: boolean;
  progress: number;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (turma.students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-600">
        <Award className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm">Adicione alunos na aba Alunos para gerar certificados.</p>
      </div>
    );
  }

  const CERT_W = 1122;
  const CERT_H = 794;
  const SCALE = 480 / CERT_W;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div data-tour="turma-gerar-todos" className="flex flex-wrap gap-3 items-center">
        {generating && (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            {progress > 0 ? `${progress}%` : 'Gerando...'}
          </div>
        )}
        <button
          onClick={onGenerateBatch}
          disabled={generating}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors shadow-md shadow-elitte-red/20"
        >
          <FileText className="w-4 h-4" />
          Todos em 1 PDF
        </button>
        <button
          onClick={onGenerateAll}
          disabled={generating}
          className="flex items-center gap-2 px-4 py-2 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-40 text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30"
        >
          <Download className="w-4 h-4" />
          ZIP (PDFs individuais)
        </button>
        <button
          onClick={() => generateAttendanceList(turma)}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium rounded-lg transition-colors border border-white/10 hover:border-white/20"
        >
          <ClipboardList className="w-4 h-4" />
          Lista de Presença
        </button>
        <button
          onClick={onGenerateCompanyCert}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium rounded-lg transition-colors border border-white/10 hover:border-white/20"
        >
          <Building2 className="w-4 h-4" />
          Certificado Empresa
        </button>
      </div>

      {/* Student list with preview */}
      <div className="space-y-3">
        {turma.students.map((student) => {
          const isExpanded = expanded === student.id;
          return (
            <div
              key={student.id}
              className="bg-elitte-gray rounded-xl border border-elitte-gold/10 overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-white font-semibold text-sm">{student.name}</p>
                  <p className="text-gray-500 text-xs mt-0.5">
                    {student.cpf || 'CPF não informado'} · {student.courseType}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setExpanded(isExpanded ? null : student.id)}
                    className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors"
                  >
                    {isExpanded ? 'Ocultar' : 'Preview'}
                  </button>
                  <button
                    onClick={() => onGenerateOne(student)}
                    disabled={generating}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-elitte-red/10 hover:bg-elitte-red/20 disabled:opacity-40 text-elitte-red rounded-lg transition-colors border border-elitte-red/20"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Gerar PDF
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-elitte-gold/10 p-4 bg-black/20 overflow-x-auto">
                  <div className="flex gap-3">
                    {/* Frente */}
                    <div style={{ width: CERT_W * SCALE, height: CERT_H * SCALE, overflow: 'hidden', flexShrink: 0, borderRadius: 6 }}>
                      <div style={{ transformOrigin: 'top left', transform: `scale(${SCALE})`, width: CERT_W, height: CERT_H }}>
                        <CertificateFront
                          ref={(el) => registerFront(student.id, el)}
                          student={student}
                          courseData={turma.courseData}
                        />
                      </div>
                    </div>
                    {/* Verso */}
                    <div style={{ width: CERT_W * SCALE, height: CERT_H * SCALE, overflow: 'hidden', flexShrink: 0, borderRadius: 6 }}>
                      <div style={{ transformOrigin: 'top left', transform: `scale(${SCALE})`, width: CERT_W, height: CERT_H }}>
                        <CertificateBack
                          ref={(el) => registerBack(student.id, el)}
                          student={student}
                          courseData={turma.courseData}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Hidden render for PDF generation — always mounted */}
              <div style={{ position: 'absolute', left: -9999, top: 0, opacity: 0, pointerEvents: 'none' }}
                   aria-hidden="true">
                <CertificateFront
                  ref={(el) => { if (!isExpanded) registerFront(student.id, el); }}
                  student={student}
                  courseData={turma.courseData}
                />
                <CertificateBack
                  ref={(el) => { if (!isExpanded) registerBack(student.id, el); }}
                  student={student}
                  courseData={turma.courseData}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main TurmaDetail ───────────────────────────────────────────────────────────
export default function TurmaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { turmas, addTurma, updateTurma, deleteTurma } = useTurmasCtx();
  const { companies } = useCompaniesCtx();
  const { signatories: dbSignatories } = useSignatories(true);
  const {
    registerFront, registerBack,
    generating, progress,
    generateOne, generateAll, generateBatchSinglePDF,
  } = useCertificateGenerator();

  const [tab, setTab] = useState<Tab>('alunos');
  const [editing, setEditing] = useState<Student | null>(null);

  // Tour engine tab activation
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'turma:alunos')         setTab('alunos');
      else if (detail === 'turma:certificados')  setTab('certificados');
      else if (detail === 'turma:configuracoes') setTab('configuracoes');
    };
    window.addEventListener('elitte:tour:activate-tab', handler);
    return () => window.removeEventListener('elitte:tour:activate-tab', handler);
  }, []);
  const [quickEdit, setQuickEdit] = useState<Student | null>(null);
  const [quickEditName, setQuickEditName] = useState('');
  const [quickEditCpf, setQuickEditCpf] = useState('');
  const [quickEditType, setQuickEditType] = useState<import('../types/student').CourseType>('Formação');
  const [quickEditError, setQuickEditError] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const turma = turmas.find((t) => t.id === id);
  const { generated, markGenerated } = useGeneratedCerts(id ?? '');

  useEffect(() => {
    if (!turma && turmas.length > 0) navigate('/turmas');
  }, [turma, turmas.length, navigate]);

  if (!turma) return null;

  const handleAddStudent = (
    name: string, cpf: string, courseType: import('../types/student').CourseType, companyId?: number | null
  ): string | null => {
    if (cpf && turma.students.some((s) => s.cpf === cpf && s.id !== editing?.id)) {
      return 'CPF já cadastrado nesta turma.';
    }
    if (editing) {
      const updated = turma.students.map((s) =>
        s.id === editing.id ? { ...s, name, cpf, courseType, companyId: companyId ?? null } : s
      );
      updateTurma(turma.id, { students: updated });
      setEditing(null);
    } else {
      const newStudent: Student = {
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name, cpf, courseType,
        companyId: companyId ?? turma.companyId ?? null,
      };
      updateTurma(turma.id, { students: [...turma.students, newStudent] });
    }
    return null;
  };

  const handleDeleteStudent = (studentId: string) => {
    updateTurma(turma.id, { students: turma.students.filter((s) => s.id !== studentId) });
    if (editing?.id === studentId) setEditing(null);
    if (quickEdit?.id === studentId) setQuickEdit(null);
  };

  const openQuickEdit = (student: Student) => {
    setQuickEdit(student);
    setQuickEditName(student.name);
    setQuickEditCpf(student.cpf);
    setQuickEditType(student.courseType);
    setQuickEditError('');
  };

  const saveQuickEdit = () => {
    const name = quickEditName.trim();
    if (!name) { setQuickEditError('Nome é obrigatório.'); return; }
    if (quickEditCpf && turma.students.some((s) => s.cpf === quickEditCpf && s.id !== quickEdit?.id)) {
      setQuickEditError('CPF já cadastrado nesta turma.');
      return;
    }
    const updated = turma.students.map((s) =>
      s.id === quickEdit?.id
        ? { ...s, name, cpf: quickEditCpf, courseType: quickEditType }
        : s
    );
    updateTurma(turma.id, { students: updated });
    setQuickEdit(null);
  };

  const handleDeleteTurma = () => {
    if (deletePassword !== 'Elliteadm') {
      setDeleteError('Senha incorreta.');
      return;
    }
    deleteTurma(turma.id);
    navigate('/turmas');
  };

  const openDeleteModal = () => {
    setDeletePassword('');
    setDeleteError('');
    setConfirmDelete(true);
  };

  const fmtDate = (iso: string) => {
    if (!iso) return '—';
    try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
  };

  const turmaValidity = (() => {
    const date = turma.courseData.date;
    const months = parseInt(turma.courseData.validityMonths, 10);
    if (!date || !months) return null;
    const expiry = new Date(date + 'T12:00');
    expiry.setMonth(expiry.getMonth() + months);
    const daysLeft = Math.floor((expiry.getTime() - Date.now()) / 86_400_000);
    const fmt = expiry.toLocaleDateString('pt-BR');
    if (daysLeft < 0) return { status: 'expired' as const, label: `Venceu em ${fmt}`, daysLeft };
    if (daysLeft <= 30) return { status: 'expiring' as const, label: `Vence em ${daysLeft}d (${fmt})`, daysLeft };
    return { status: 'valid' as const, label: `Válido até ${fmt}`, daysLeft };
  })();

  const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'alunos', label: 'Alunos', icon: Users },
    { key: 'certificados', label: 'Certificados', icon: Award },
    { key: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div
        data-tour="turma-header"
        className="sticky top-0 z-20 border-b border-elitte-gold/15 px-8 py-4"
        style={{ background: 'linear-gradient(180deg, rgba(204,0,0,0.10) 0%, #1A1A1A 100%)' }}
      >
        <button
          onClick={() => navigate('/turmas')}
          className="flex items-center gap-1 text-gray-600 hover:text-gray-300 text-sm mb-3 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Todas as turmas
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-white text-xl font-bold font-cinzel tracking-wide">
              {turma.companyName || 'Sem empresa'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              {turma.courseData.date && (
                <span className="text-gray-500 text-sm">{fmtDate(turma.courseData.date)}</span>
              )}
              {turma.courseData.city && (
                <span className="text-gray-500 text-sm">· {turma.courseData.city}, {turma.courseData.state}</span>
              )}
              {turma.courseData.workload && (
                <span className="text-gray-500 text-sm">· {turma.courseData.workload}h</span>
              )}
              <span className="text-gray-600 text-sm">
                · {turma.students.length} aluno{turma.students.length !== 1 ? 's' : ''}
              </span>
              {turmaValidity && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  turmaValidity.status === 'valid'
                    ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                    : turmaValidity.status === 'expiring'
                    ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                    : 'text-red-400 bg-red-400/10 border-red-400/20'
                }`}>
                  {turmaValidity.status === 'valid'
                    ? <CheckCircle2 className="w-3 h-3" />
                    : turmaValidity.status === 'expiring'
                    ? <AlertTriangle className="w-3 h-3" />
                    : <XCircle className="w-3 h-3" />}
                  {turmaValidity.label}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/turma/${turma.id}/editar`)}
              className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-elitte-gold border border-transparent hover:border-elitte-gold/20 rounded-lg text-xs transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar
            </button>
            <button
              onClick={() => {
                const nova = addTurma({
                  companyId: turma.companyId,
                  companyName: turma.companyName,
                  courseData: { ...turma.courseData },
                  students: [],
                });
                navigate(`/turma/${nova.id}`);
              }}
              className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-elitte-gold border border-transparent hover:border-elitte-gold/20 rounded-lg text-xs transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicar
            </button>
            <button
              onClick={openDeleteModal}
              className="flex items-center gap-2 px-3 py-1.5 text-gray-600 hover:text-red-400 border border-transparent hover:border-red-900/40 rounded-lg text-xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Excluir
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div data-tour="turma-tabs" className="flex gap-0 mt-4 border-b border-elitte-gold/10 -mb-px">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium border-b-2 transition-all ${
                tab === key
                  ? 'border-elitte-red text-white'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {key === 'alunos' && turma.students.length > 0 && (
                <span className="ml-1 text-[10px] bg-elitte-red/20 text-elitte-red px-1.5 py-0.5 rounded-full">
                  {turma.students.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8">
        {tab === 'alunos' && (
          <div className="max-w-5xl space-y-5">
            <div data-tour="turma-add-student">
            <StudentForm
              onSubmit={handleAddStudent}
              onCancel={editing ? () => setEditing(null) : undefined}
              editing={editing}
              companies={companies}
            />
            </div>
            {turma.students.length > 0 && (
              <>
                {/* Search bar — only visible when there are enough students */}
                {turma.students.length >= 5 && (
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Filtrar alunos desta turma..."
                      className="w-full pl-9 pr-8 py-2 bg-elitte-gray border border-elitte-gold/10 hover:border-elitte-gold/20 focus:border-elitte-gold/30 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none transition-colors"
                    />
                    {studentSearch && (
                      <button
                        onClick={() => setStudentSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
                <div data-tour="turma-student-table">
                <StudentTable
                  students={
                    studentSearch.trim()
                      ? turma.students.filter((s) =>
                          s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                          (s.cpf && s.cpf.replace(/\D/g, '').includes(studentSearch.replace(/\D/g, '')))
                        )
                      : turma.students
                  }
                  onEdit={openQuickEdit}
                  onDelete={handleDeleteStudent}
                  generatedIds={generated}
                  exportName={`alunos-${(turma.companyName ?? 'turma').replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim()}`}
                />
              </div>
              </>
            )}
          </div>
        )}

        {tab === 'certificados' && (
          <div className="max-w-5xl">
            <CertificadosTab
              turma={turma}
              registerFront={registerFront}
              registerBack={registerBack}
              onGenerateOne={(student) => { generateOne(student, turma.courseData, true); markGenerated(student.id); }}
              onGenerateAll={() => { generateAll(turma.students, turma.courseData); markGenerated(...turma.students.map(s => s.id)); }}
              onGenerateBatch={() => { generateBatchSinglePDF(turma.students, turma.courseData); markGenerated(...turma.students.map(s => s.id)); }}
              onGenerateCompanyCert={() => {
                const company = companies.find((c) => c.id === turma.companyId);
                generateCompanyCertificate(turma, company?.responsible_name ?? '', dbSignatories);
              }}
              generating={generating}
              progress={progress}
            />
          </div>
        )}

        {tab === 'configuracoes' && (
          <div className="max-w-5xl">
            <ConfigTab
              turma={turma}
              onSave={(patch) => updateTurma(turma.id, patch)}
            />
          </div>
        )}
      </div>

      {/* ── Modal de edição rápida de aluno ── */}
      {quickEdit && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setQuickEdit(null)} />
          <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <button
              onClick={() => setQuickEdit(null)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-elitte-gold/10 border border-elitte-gold/20 flex items-center justify-center flex-shrink-0">
                <Pencil className="w-4 h-4 text-elitte-gold" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Editar Aluno</h3>
                <p className="text-gray-500 text-xs mt-0.5">Corrija os dados e salve.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-gray-400 text-xs mb-1.5">Nome completo *</label>
                <input
                  type="text"
                  value={quickEditName}
                  onChange={(e) => { setQuickEditName(e.target.value); setQuickEditError(''); }}
                  autoFocus
                  className="w-full bg-[#111] border border-elitte-gold/20 focus:border-elitte-gold/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1.5">CPF</label>
                <input
                  type="text"
                  value={quickEditCpf}
                  onChange={(e) => { setQuickEditCpf(e.target.value); setQuickEditError(''); }}
                  className="w-full bg-[#111] border border-elitte-gold/20 focus:border-elitte-gold/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none transition-colors font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1.5">Tipo de curso</label>
                <select
                  value={quickEditType}
                  onChange={(e) => setQuickEditType(e.target.value as import('../types/student').CourseType)}
                  className="w-full bg-[#111] border border-elitte-gold/20 focus:border-elitte-gold/50 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none transition-colors appearance-none"
                >
                  <option value="Formação" style={{ background: '#111' }}>Formação</option>
                  <option value="Reciclagem" style={{ background: '#111' }}>Reciclagem</option>
                </select>
              </div>
              {quickEditError && (
                <p className="text-red-400 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" /> {quickEditError}
                </p>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setQuickEdit(null)}
                className="flex-1 py-2.5 rounded-xl border border-elitte-gold/20 text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={saveQuickEdit}
                className="flex-1 py-2.5 rounded-xl bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-semibold transition-colors shadow-md shadow-elitte-red/20"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal de exclusão com senha ── */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmDelete(false)} />
          <div className="relative bg-elitte-dark border border-red-900/40 rounded-2xl shadow-2xl w-full max-w-sm">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-700/20 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                </div>
                <h2 className="text-white font-bold text-sm">Excluir Turma</h2>
              </div>
              <button
                onClick={() => setConfirmDelete(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-600 hover:text-gray-300 hover:bg-white/5 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-4 space-y-4">
              <div className="bg-red-950/30 border border-red-900/30 rounded-lg px-4 py-3">
                <p className="text-red-300 text-xs font-medium">
                  Você está excluindo a turma:
                </p>
                <p className="text-white text-sm font-bold mt-1">
                  {turma.companyName || 'Sem empresa'}
                </p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {turma.students.length} aluno{turma.students.length !== 1 ? 's' : ''} serão removidos desta turma.
                </p>
              </div>

              <p className="text-gray-400 text-xs">
                Esta ação é irreversível. Digite a senha administrativa para confirmar.
              </p>

              <div>
                <label className="block text-gray-500 text-xs mb-1.5 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Senha administrativa
                </label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleDeleteTurma(); }}
                  placeholder="••••••••••"
                  autoFocus
                  className="w-full bg-[#111] border border-red-900/30 focus:border-red-700/60 rounded-lg px-4 py-2.5 text-white placeholder-gray-700 text-sm focus:outline-none transition-colors"
                />
                {deleteError && (
                  <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <X className="w-3 h-3" /> {deleteError}
                  </p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-2 px-5 pb-5">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-gray-400 text-sm rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteTurma}
                disabled={!deletePassword}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-700 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
