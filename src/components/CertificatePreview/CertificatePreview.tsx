import { useRef, useEffect, useState } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import CertificateFront from './CertificateFront';
import CertificateBack from './CertificateBack';
import { FileBadge, FileText, Download } from 'lucide-react';

interface Props {
  student: Student;
  courseData: CourseData;
  onRegisterFront: (id: string, el: HTMLElement | null) => void;
  onRegisterBack: (id: string, el: HTMLElement | null) => void;
  onGenerateOne?: (student: Student) => void;
  generating?: boolean;
}

const SCALE = 0.55;
const CERT_W = 1122;
const CERT_H = 794;

export default function CertificatePreview({
  student,
  courseData,
  onRegisterFront,
  onRegisterBack,
  onGenerateOne,
  generating,
}: Props) {
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState<'front' | 'back'>('front');

  // Always register both refs regardless of which side is visible
  useEffect(() => {
    onRegisterFront(student.id, frontRef.current);
    return () => { onRegisterFront(student.id, null); };
  }, [student.id, onRegisterFront]);

  useEffect(() => {
    onRegisterBack(student.id, backRef.current);
    return () => { onRegisterBack(student.id, null); };
  }, [student.id, onRegisterBack]);

  return (
    <div className="bg-elitte-gray rounded-xl border border-elitte-gold/20 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-elitte-gold/10">
        <div>
          <p className="text-white font-semibold text-sm">{student.name}</p>
          <p className="text-gray-500 text-xs">{student.cpf} — {student.courseType}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-[#111] rounded-lg p-1 border border-elitte-gold/10">
            <button
              onClick={() => setSide('front')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
                side === 'front' ? 'bg-elitte-red text-white' : 'text-gray-500 hover:text-white'
              }`}
            >
              <FileBadge className="w-3.5 h-3.5" />
              Frente
            </button>
            <button
              onClick={() => setSide('back')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
                side === 'back' ? 'bg-elitte-red text-white' : 'text-gray-500 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Verso
            </button>
          </div>

          {onGenerateOne && (
            <button
              onClick={() => onGenerateOne(student)}
              disabled={generating}
              className="flex items-center gap-2 px-4 py-2 bg-elitte-red hover:bg-elitte-red-light disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors shadow shadow-elitte-red/20"
            >
              <Download className="w-3.5 h-3.5" />
              {generating ? 'Gerando...' : 'Gerar PDF'}
            </button>
          )}
        </div>
      </div>

      {/* Preview — visible side gets its ref here (for PDF capture via onclone in pdfGenerator) */}
      <div
        className="flex items-center justify-center bg-[#0a0a0a] py-6 px-4"
        style={{ minHeight: CERT_H * SCALE + 48 }}
      >
        <div style={{ position: 'relative', width: CERT_W * SCALE, height: CERT_H * SCALE, flexShrink: 0 }}>
          <div style={{ transform: `scale(${SCALE})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0, boxShadow: '0 8px 40px rgba(0,0,0,0.7)' }}>
            {side === 'front' ? (
              <CertificateFront ref={frontRef} student={student} courseData={courseData} />
            ) : (
              <CertificateBack ref={backRef} student={student} courseData={courseData} />
            )}
          </div>
        </div>
      </div>

      {/* Off-screen element for the NON-visible side — own container at top:0 so it is fully rendered */}
      <div style={{ position: 'fixed', left: -9999, top: 0, pointerEvents: 'none' }}>
        {side === 'front' ? (
          <CertificateBack ref={backRef} student={student} courseData={courseData} />
        ) : (
          <CertificateFront ref={frontRef} student={student} courseData={courseData} />
        )}
      </div>
    </div>
  );
}
