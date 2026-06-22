import { useState, useRef, useCallback } from 'react';
import { X, Download, Loader2, Check } from 'lucide-react';
import { TEMPLATES } from '../../types/certificate';
import { Student, CourseType } from '../../types/student';
import { CourseData, DEFAULT_LEGAL_TEXT } from '../../types/course';
import CertificateFront from '../CertificatePreview/CertificateFront';
import CertificateBack from '../CertificatePreview/CertificateBack';
import { readCustomTemplates } from '../../hooks/useCustomTemplates';
import { generateStudentBlob } from '../../utils/pdfGenerator';
import { saveAs } from 'file-saver';

export interface ReprintData {
  courseType: string;
  courseDate: string;
  workload: string | number;
  city: string;
  state: string;
  validityMonths: string | number;
  companyName?: string;
  contents?: string[];
  instructors?: string[];
  legalText?: string;
}

interface Props {
  data: ReprintData;
  studentName: string;
  studentCpf: string;
  onClose: () => void;
}

async function blobToArray(blob: Blob): Promise<number[]> {
  const buf = await blob.arrayBuffer();
  return Array.from(new Uint8Array(buf));
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim().replace(/ /g, '_');
}

const CERT_W = 1122;
const CERT_H = 794;
const PREVIEW_W = 510;
const SCALE = PREVIEW_W / CERT_W;

export default function ReprintModal({ data, studentName, studentCpf, onClose }: Props) {
  const customTemplates = readCustomTemplates();
  const allTemplates = [
    ...TEMPLATES.map((t) => ({ id: t.id, name: t.name })),
    ...customTemplates.map((t) => ({ id: t.id, name: t.name })),
  ];

  const [templateId, setTemplateId] = useState('modelo-oficial');
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);

  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);

  const student: Student = {
    id: `reprint_${studentCpf || studentName}`,
    name: studentName,
    cpf: studentCpf,
    courseType: data.courseType as CourseType,
  };

  const courseData: CourseData = {
    date: data.courseDate,
    city: data.city,
    state: data.state,
    workload: String(data.workload ?? ''),
    validityMonths: String(data.validityMonths ?? '12'),
    contents: data.contents ?? [],
    instructors: data.instructors ?? [],
    legalText: data.legalText ?? DEFAULT_LEGAL_TEXT,
    templateId,
  };

  const handleGenerate = useCallback(async () => {
    const frontEl = frontRef.current;
    const backEl = backRef.current;
    if (!frontEl || !backEl) {
      alert('Aguarde o certificado carregar.');
      return;
    }
    setGenerating(true);
    try {
      const fileName = `certificado_${safeName(studentName)}.pdf`;
      const blob = await generateStudentBlob(frontEl, backEl);
      if (window.electronAPI) {
        const arr = await blobToArray(blob);
        await window.electronAPI.savePDF(arr, fileName);
      } else {
        saveAs(blob, fileName);
      }
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } finally {
      setGenerating(false);
    }
  }, [studentName]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-elitte-dark border border-elitte-gold/20 rounded-2xl shadow-2xl w-full max-w-[1120px] max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-elitte-gold/10 flex-shrink-0">
          <div>
            <h2 className="text-white font-bold text-base">Reimprimir Certificado</h2>
            <p className="text-gray-500 text-xs mt-0.5">
              {studentName}
              {studentCpf && ` · ${studentCpf}`}
              {data.courseType && ` · ${data.courseType}`}
              {data.courseDate && ` · ${fmtDate(data.courseDate)}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-200 hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content — scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Template selector */}
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
              Selecione o Modelo
            </p>
            <div className="flex flex-wrap gap-2">
              {allTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    templateId === tpl.id
                      ? 'bg-elitte-red/20 border-elitte-red/40 text-white'
                      : 'bg-white/5 border-elitte-gold/10 text-gray-400 hover:border-elitte-gold/30 hover:text-gray-200'
                  }`}
                >
                  {templateId === tpl.id && '✓ '}
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>

          {/* Certificate preview — side by side */}
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
              Pré-visualização
            </p>
            <div className="overflow-x-auto rounded-xl border border-elitte-gold/10 bg-black/30 p-3">
              <div className="flex gap-3" style={{ minWidth: (PREVIEW_W + 12) * 2 }}>
                {/* Frente */}
                <div className="relative flex-shrink-0 rounded-lg overflow-hidden"
                  style={{ width: PREVIEW_W, height: CERT_H * SCALE }}>
                  <div style={{ transformOrigin: 'top left', transform: `scale(${SCALE})`, width: CERT_W, height: CERT_H }}>
                    <CertificateFront ref={frontRef} student={student} courseData={courseData} />
                  </div>
                  <span className="absolute bottom-1.5 left-2 text-[10px] text-white/40 bg-black/40 px-1.5 py-0.5 rounded pointer-events-none">
                    Frente
                  </span>
                </div>

                {/* Verso */}
                <div className="relative flex-shrink-0 rounded-lg overflow-hidden"
                  style={{ width: PREVIEW_W, height: CERT_H * SCALE }}>
                  <div style={{ transformOrigin: 'top left', transform: `scale(${SCALE})`, width: CERT_W, height: CERT_H }}>
                    <CertificateBack ref={backRef} student={student} courseData={courseData} />
                  </div>
                  <span className="absolute bottom-1.5 left-2 text-[10px] text-white/40 bg-black/40 px-1.5 py-0.5 rounded pointer-events-none">
                    Verso
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-elitte-gold/10 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-sm text-gray-400 hover:text-gray-200 hover:bg-white/5 rounded-lg transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-elitte-red/20"
          >
            {generating
              ? <><Loader2 className="w-4 h-4 animate-spin" />Gerando...</>
              : done
                ? <><Check className="w-4 h-4" />Salvo!</>
                : <><Download className="w-4 h-4" />Gerar PDF</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

function fmtDate(iso: string): string {
  if (!iso) return '';
  try { return new Date(iso + 'T12:00').toLocaleDateString('pt-BR'); } catch { return iso; }
}
