import { forwardRef } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import { formatDateLong } from '../../utils/dateFormatter';
import frontBg from '../../assets/certificates/modelo-oficial/front.png';

interface Props {
  student: Student;
  courseData: CourseData;
}

// Render: 1122×794 | Imagem: 1448×1086
// Escala fill: x = 1122/1448 = 0.7755 | y = 794/1086 = 0.7316
// Conversão: px_render = original_px * escala
const W = 1122;
const H = 794;

const sy = (v: number) => Math.round(v * (794 / 1086));   // escala y
const sx = (v: number) => Math.round(v * (1122 / 1448));  // escala x

function validityWords(months: string) {
  const n = Number(months);
  const words: Record<number, string> = {
    1:'um',2:'dois',3:'três',4:'quatro',5:'cinco',6:'seis',
    7:'sete',8:'oito',9:'nove',10:'dez',11:'onze',12:'doze',
    24:'vinte e quatro',36:'trinta e seis',
  };
  return words[n] ?? String(n);
}

const TemplateOficialFront = forwardRef<HTMLDivElement, Props>(({ student, courseData }, ref) => {
  const date     = formatDateLong(courseData.date);
  const city     = courseData.city || 'Campo Grande';
  const state    = courseData.state || 'MS';
  const workload = courseData.workload || '16';
  const validity = courseData.validityMonths || '12';

  // Posições do config.json mapeadas para o render:
  // student_name y=455 → sy(455)=333px   (nome proeminente)
  // body_text    y=545 → sy(545)=399px   (texto do certificado)
  // location     y=745 → sy(745)=545px   (cidade / data)
  //
  // Acrescentamos "Certificamos que" logo acima do nome (sy(410)=300px)

  const introTop = sy(372);   // "Certificamos que" — acima do nome
  const nameTop  = sy(425);   // nome do aluno
  const bodyTop  = sy(520);   // texto principal
  const locTop   = sy(742);   // cidade — data

  // largura do bloco de texto (config: x=270, width=910, centrado em 724)
  const textLeft  = sx(269);
  const textRight = sx(269);

  return (
    <div
      ref={ref}
      style={{ width: W, height: H, position: 'relative', overflow: 'hidden',
               fontFamily: '"Times New Roman", Times, Georgia, serif', boxSizing: 'border-box' }}
    >
      {/* Fundo */}
      <img src={frontBg} alt=""
        style={{ position: 'absolute', top: 0, left: 0, width: W, height: H,
                 display: 'block' }} />

      {/* "Certificamos que" */}
      <div style={{
        position: 'absolute', top: introTop, left: 0, right: 0,
        textAlign: 'center',
        fontFamily: "'IM Fell English', Georgia, serif",
        fontSize: 19, fontStyle: 'italic', color: '#2a2a2a',
      }}>
        Certificamos que
      </div>

      {/* Nome do aluno */}
      <div style={{
        position: 'absolute', top: nameTop, left: 0, right: 0,
        textAlign: 'center',
        fontFamily: "'Cinzel', Georgia, serif",
        fontSize: 34, fontWeight: 700, color: '#8B0000', letterSpacing: 1,
      }}>
        {student.name.toUpperCase()}
      </div>

      {/* Texto principal */}
      <div style={{
        position: 'absolute', top: bodyTop,
        left: textLeft, right: textRight,
        textAlign: 'center',
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontSize: 22, fontWeight: 500, color: '#111111', lineHeight: 1.55,
      }}>
        portador(a) do CPF/RG {student.cpf}, concluiu com aproveitamento o
        treinamento de <strong>BRIGADA DE INCÊNDIO</strong>, nível <strong>{student.courseType}</strong>,
        com carga horária de <strong>{workload}</strong> horas, realizado em <strong>{date}</strong>,
        em conformidade com a NT-17 da Lei 4.335/2013,
        tendo validade de {validity} ({validityWords(validity)}) meses.
      </div>

      {/* Cidade / Data */}
      <div style={{
        position: 'absolute', top: locTop, left: 0, right: 0,
        textAlign: 'center',
        fontFamily: "'Cinzel', Georgia, serif",
        fontSize: 24, fontWeight: 600, color: '#8B0000',
      }}>
        {city} - {state}, {date}.
      </div>
    </div>
  );
});

TemplateOficialFront.displayName = 'TemplateOficialFront';
export default TemplateOficialFront;
