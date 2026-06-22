import { forwardRef } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import { FrontTextConfig, DEFAULT_FRONT } from '../../types/templateConfig';
import { formatDateLong } from '../../utils/dateFormatter';

interface Props {
  student: Student;
  courseData: CourseData;
  frontDataUrl: string;
  textConfig?: FrontTextConfig;
}

const W = 1122;
const H = 794;

function validityWords(months: string) {
  const n = Number(months);
  const words: Record<number, string> = {
    1:'um',2:'dois',3:'três',4:'quatro',5:'cinco',6:'seis',
    7:'sete',8:'oito',9:'nove',10:'dez',11:'onze',12:'doze',
    24:'vinte e quatro',36:'trinta e seis',
  };
  return words[n] ?? String(n);
}

const TemplateGenericFront = forwardRef<HTMLDivElement, Props>(
  ({ student, courseData, frontDataUrl, textConfig }, ref) => {
    const cfg     = textConfig ?? DEFAULT_FRONT;
    const date    = formatDateLong(courseData.date);
    const city    = courseData.city || 'Campo Grande';
    const state   = courseData.state || 'MS';
    const workload = courseData.workload || '16';
    const validity = courseData.validityMonths || '12';

    return (
      <div
        ref={ref}
        style={{ width: W, height: H, position: 'relative', overflow: 'hidden',
                 fontFamily: '"Times New Roman", Times, Georgia, serif', boxSizing: 'border-box' }}
      >
        <img src={frontDataUrl} alt=""
          style={{ position: 'absolute', top: 0, left: 0, width: W, height: H,
                   objectFit: 'fill', display: 'block' }} />

        {/* Certificamos que */}
        <div style={{
          position: 'absolute', top: cfg.introY, left: 0, right: 0,
          textAlign: 'center',
          fontFamily: cfg.introFontFamily,
          fontSize: cfg.introFontSize,
          fontStyle: cfg.introFontStyle,
          color: cfg.introColor,
        }}>
          Certificamos que
        </div>

        {/* Nome do aluno */}
        <div style={{
          position: 'absolute', top: cfg.nameY, left: 0, right: 0,
          textAlign: 'center',
          fontFamily: cfg.nameFontFamily,
          fontSize: cfg.nameFontSize,
          fontWeight: 700,
          color: cfg.nameColor,
          letterSpacing: 1,
        }}>
          {student.name.toUpperCase()}
        </div>

        {/* Texto principal */}
        <div style={{
          position: 'absolute', top: cfg.bodyY,
          left: cfg.bodyMarginX, right: cfg.bodyMarginX,
          textAlign: 'center',
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontSize: cfg.bodyFontSize,
          fontWeight: 500,
          color: cfg.bodyColor,
          lineHeight: cfg.bodyLineHeight,
        }}>
          portador(a) do CPF/RG {student.cpf}, concluiu com aproveitamento o
          treinamento de <strong>BRIGADA DE INCÊNDIO</strong>, nível <strong>{student.courseType}</strong>,
          com carga horária de <strong>{workload}</strong> horas, realizado em <strong>{date}</strong>,
          em conformidade com a NT-17 da Lei 4.335/2013,
          tendo validade de {validity} ({validityWords(validity)}) meses.
        </div>

        {/* Cidade / Data */}
        <div style={{
          position: 'absolute', top: cfg.locationY, left: 0, right: 0,
          textAlign: 'center',
          fontFamily: cfg.locationFontFamily,
          fontSize: cfg.locationFontSize,
          fontWeight: 600,
          color: cfg.locationColor,
        }}>
          {city} - {state}, {date}.
        </div>
      </div>
    );
  }
);

TemplateGenericFront.displayName = 'TemplateGenericFront';
export default TemplateGenericFront;
