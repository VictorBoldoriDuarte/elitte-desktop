import type { CSSProperties } from 'react';
import type { Student } from '../../../types/student';
import type { CourseData } from '../../../types/course';
import { INSTRUCTORS } from '../../../data/instructors';
import { DEFAULT_CONTENTS } from '../../../data/contents';
import { formatDateLong } from '../../../utils/dateFormatter';

import logoElitteUrl from '../../../assets/logos/logo-elitte-extintores.png';
import simboloBrigadaUrl from '../../../assets/logos/simbolo-brigada-elitte.png';

export { logoElitteUrl, simboloBrigadaUrl };

export const CERT_W = 1123;
export const CERT_H = 794;

export const baseCertStyle: CSSProperties = {
  width: CERT_W,
  height: CERT_H,
  position: 'relative',
  overflow: 'hidden',
  boxSizing: 'border-box',
};

export interface CertProps {
  student: Student;
  courseData: CourseData;
}

export function buildBodyText(student: Student, courseData: CourseData): string {
  const date = formatDateLong(courseData.date);
  const workload = courseData.workload;
  const hours = `${workload} hora${Number(workload) !== 1 ? 's' : ''}`;
  return `portador(a) do CPF/RG ${student.cpf}, concluiu com aproveitamento o treinamento de BRIGADA DE INCÊNDIO, nível ${student.courseType}, com carga horária de ${hours}, realizado em ${date}, ${courseData.legalText} tendo validade de ${courseData.validityMonths} meses.`;
}

export function getSelectedContents(courseData: CourseData) {
  const selected = DEFAULT_CONTENTS.filter((c) => courseData.contents.includes(c.id));
  return selected.length > 0 ? selected : DEFAULT_CONTENTS;
}

/**
 * Marca d'água centralizada com mix-blend-mode:multiply para eliminar o quadrado branco
 * de PNGs com fundo sólido. Posicionada diretamente no elemento <img>.
 */
export function BrigadeWatermark({ opacity = 0.11, size = 520 }: { opacity?: number; size?: number }) {
  return (
    <img
      src={simboloBrigadaUrl}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: size,
        height: size,
        objectFit: 'contain',
        opacity,
        mixBlendMode: 'multiply',
        zIndex: 0,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    />
  );
}

export function Signatures({
  courseData,
  student,
  compact = false,
  color = '#333',
  lineColor,
}: {
  courseData: CourseData;
  student: Student;
  compact?: boolean;
  color?: string;
  lineColor?: string;
}) {
  const selected = INSTRUCTORS.filter((i) => courseData.instructors.includes(i.id));
  const instructors = selected.length > 0 ? selected : INSTRUCTORS;
  const fs = compact ? 9 : 11;
  const lc = lineColor || color;

  return (
    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', width: '100%', gap: 10 }}>
      <div style={{ textAlign: 'center', minWidth: compact ? 170 : 210 }}>
        <div style={{ borderTop: `1.5px solid ${lc}`, paddingTop: 8 }}>
          <p style={{ fontSize: fs, color, margin: 0 }}>Ass. do(a) Aluno(a)</p>
          <p style={{ fontSize: fs - 1.5, color, margin: '3px 0 0', opacity: 0.65 }}>{student.name}</p>
        </div>
      </div>
      {instructors.map((inst) => (
        <div key={inst.id} style={{ textAlign: 'center', minWidth: compact ? 190 : 220 }}>
          <div style={{ borderTop: `1.5px solid ${lc}`, paddingTop: 8 }}>
            <p style={{ fontSize: fs, fontWeight: 'bold', color, margin: 0 }}>{inst.name}</p>
            <p style={{ fontSize: fs - 1, color, margin: '3px 0 0', opacity: 0.8 }}>{inst.role}</p>
            <p style={{ fontSize: fs - 1.5, color, opacity: 0.7, margin: '2px 0 0' }}>{inst.registration}</p>
            <p style={{ fontSize: fs - 1.5, color, opacity: 0.7, margin: '1px 0 0' }}>{inst.cpf}</p>
            <p style={{ fontSize: fs - 1.5, color, opacity: 0.7, margin: '1px 0 0' }}>{inst.srte}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
