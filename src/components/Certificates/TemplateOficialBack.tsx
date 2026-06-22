import { forwardRef } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import { DEFAULT_CONTENTS, readCustomContents } from '../../data/contents';
import backBg from '../../assets/certificates/modelo-oficial/back.png';

interface Props {
  student: Student;
  courseData: CourseData;
}

// Render: 1122×794 | Imagem: 1448×1086
// Fill: sx = 1122/1448, sy = 794/1086
const W = 1122;
const H = 794;

const sy = (v: number) => Math.round(v * (794 / 1086));
const sx = (v: number) => Math.round(v * (1122 / 1448));

const TemplateOficialBack = forwardRef<HTMLDivElement, Props>(({ student: _s, courseData }, ref) => {
  const workload = courseData.workload || '16';

  const allContents = [...DEFAULT_CONTENTS, ...readCustomContents()];
  const all = courseData.contents.length > 0
    ? allContents.filter((c) => courseData.contents.includes(c.id))
    : allContents;

  const mid      = Math.ceil(all.length / 2);
  const leftCol  = all.slice(0, mid);
  const rightCol = all.slice(mid);

  // Posições do config.json (original 1448×1086):
  // contents y=455, left x=265, right x=825, workload y=885 (centro), size=31, cor #8B0000
  const contentsTop   = sy(455);          // ≈ 332px
  const leftX         = sx(265);          // ≈ 205px
  const rightX        = sx(825);          // ≈ 640px
  const workloadFontH = 26;
  const workloadTop   = sy(885) - Math.round(workloadFontH / 2);  // center text at sy(885)≈647px

  const itemStyle: React.CSSProperties = {
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontSize: 24,
    fontWeight: 500,
    color: '#111111',
    lineHeight: 1.8,
    whiteSpace: 'nowrap',
  };

  return (
    <div
      ref={ref}
      style={{ width: W, height: H, position: 'relative', overflow: 'hidden',
               fontFamily: '"Times New Roman", Times, Georgia, serif', boxSizing: 'border-box' }}
    >
      {/* Fundo */}
      <img src={backBg} alt=""
        style={{ position: 'absolute', top: 0, left: 0, width: W, height: H,
                 display: 'block' }} />

      {/* Coluna esquerda */}
      <div style={{ position: 'absolute', left: leftX, top: contentsTop,
                    display: 'flex', flexDirection: 'column' }}>
        {leftCol.map((item) => (
          <div key={item.id} style={itemStyle}>• {item.label}</div>
        ))}
      </div>

      {/* Coluna direita */}
      <div style={{ position: 'absolute', left: rightX, top: contentsTop,
                    display: 'flex', flexDirection: 'column' }}>
        {rightCol.map((item) => (
          <div key={item.id} style={itemStyle}>• {item.label}</div>
        ))}
      </div>

      {/* Carga horária — top calculado sem transform para compatibilidade html2canvas */}
      <div style={{
        position: 'absolute',
        top: workloadTop,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: "'Cinzel', Georgia, serif",
        fontSize: workloadFontH,
        fontWeight: 700,
        color: '#8B0000',
        letterSpacing: 2,
        whiteSpace: 'nowrap',
        lineHeight: 1,
      }}>
        CARGA HORÁRIA: {workload} HORAS
      </div>
    </div>
  );
});

TemplateOficialBack.displayName = 'TemplateOficialBack';
export default TemplateOficialBack;
