import { useState } from 'react';
import { Student } from '../types/student';
import { CourseData } from '../types/course';
import CertificatePreview from '../components/CertificatePreview/CertificatePreview';
import { FileDown, Archive, Loader2, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  students: Student[];
  courseData: CourseData;
  registerFront: (id: string, el: HTMLElement | null) => void;
  registerBack: (id: string, el: HTMLElement | null) => void;
  onGenerateOne: (student: Student, saveToHistory: boolean) => void;
  onGenerateAll: (students: Student[]) => void;
  onGenerateBatchPDF: (students: Student[]) => void;
  generating: boolean;
  progress: number;
}

export default function PreviewPage({
  students, courseData,
  registerFront, registerBack,
  onGenerateOne, onGenerateAll, onGenerateBatchPDF,
  generating, progress,
}: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(students[0]?.id ?? null);
  const [saveDemoToHistory, setSaveDemoToHistory] = useState(false);
  const isElectron = !!window.electronAPI;

  const missingData: string[] = [];
  if (!courseData.city) missingData.push('Cidade');
  if (!courseData.date) missingData.push('Data');
  if (!courseData.workload) missingData.push('Carga horária');

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="w-12 h-12 text-elitte-gold mb-4" />
        <h2 className="text-white font-semibold text-lg mb-2">Nenhum aluno cadastrado</h2>
        <p className="text-gray-500 text-sm mb-6">Cadastre alunos antes de visualizar os certificados.</p>
        <Link
          to="/alunos"
          className="px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light text-white text-sm font-medium rounded-lg transition-colors"
        >
          Ir para Alunos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Warnings */}
      {missingData.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-yellow-400 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          Dados incompletos do curso: {missingData.join(', ')}. O certificado pode conter campos em branco.
        </div>
      )}

      {/* Progress bar */}
      {generating && progress > 0 && (
        <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-white text-sm font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-elitte-gold" />
              Gerando certificados... {progress}%
            </div>
          </div>
          <div className="w-full bg-[#111] rounded-full h-2">
            <div
              className="bg-elitte-gold h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Bulk actions */}
      <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-semibold text-sm">Geração em Lote</h3>
            <p className="text-gray-500 text-xs mt-0.5">
              {students.length} certificado(s) — frente e verso por aluno
            </p>
            {isElectron && (
              <label className="flex items-center gap-2 mt-3 text-xs text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveDemoToHistory}
                  onChange={(e) => setSaveDemoToHistory(e.target.checked)}
                  className="accent-elitte-gold"
                />
                Salvar demonstrativo no histórico (afeta apenas o botão "Gerar PDF" individual)
              </label>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onGenerateBatchPDF(students)}
              disabled={generating}
              className="flex items-center gap-2 px-5 py-2.5 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors shadow shadow-elitte-red/20"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              {generating ? `Gerando ${progress}%...` : 'Baixar todos em 1 PDF'}
            </button>
            <button
              onClick={() => onGenerateAll(students)}
              disabled={generating}
              className="flex items-center gap-2 px-5 py-2.5 bg-elitte-gold/10 hover:bg-elitte-gold/20 disabled:opacity-50 disabled:cursor-not-allowed text-elitte-gold text-sm font-medium rounded-lg transition-colors border border-elitte-gold/30"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
              Baixar ZIP (PDFs individuais)
            </button>
          </div>
        </div>
      </div>

      {/* Individual certificates */}
      <div className="space-y-4">
        {students.map((student) => {
          const isExpanded = expandedId === student.id;
          return (
            <div key={student.id} className="bg-elitte-gray rounded-xl border border-elitte-gold/20 overflow-hidden">
              {/* Accordion header */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : student.id)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/3 transition-colors"
              >
                <div className="text-left">
                  <p className="text-white font-medium text-sm">{student.name}</p>
                  <p className="text-gray-500 text-xs">{student.cpf} — {student.courseType}</p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </button>

              {/* Certificate preview */}
              {isExpanded && (
                <div className="border-t border-elitte-gold/10">
                  <CertificatePreview
                    student={student}
                    courseData={courseData}
                    onRegisterFront={registerFront}
                    onRegisterBack={registerBack}
                    onGenerateOne={(s) => onGenerateOne(s, saveDemoToHistory)}
                    generating={generating}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
