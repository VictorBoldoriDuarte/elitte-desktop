import { forwardRef } from 'react';
import { CourseData } from '../../types/course';
import { BackTextConfig } from '../../types/templateConfig';
import { DEFAULT_CONTENTS, readCustomContents } from '../../data/contents';

// Re-export para compatibilidade
export type { BackTextConfig as BackConfig };

interface Props {
  courseData: CourseData;
  backDataUrl: string;
  config: BackTextConfig;
}

const W = 1122;
const H = 794;

const TemplateGenericBack = forwardRef<HTMLDivElement, Props>(({ courseData, backDataUrl, config }, ref) => {
  const workload = courseData.workload || '16';

  const allContents = [...DEFAULT_CONTENTS, ...readCustomContents()];
  const all = courseData.contents.length > 0
    ? allContents.filter((c) => courseData.contents.includes(c.id))
    : allContents;

  const mid      = Math.ceil(all.length / 2);
  const leftCol  = all.slice(0, mid);
  const rightCol = all.slice(mid);

  const wlTop = config.workloadY - Math.round(config.workloadFontSize / 2);

  const itemStyle: React.CSSProperties = {
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontSize: config.fontSize,
    fontWeight: 500,
    color: config.contentsColor,
    lineHeight: config.lineHeightRatio,
    whiteSpace: 'nowrap',
  };

  return (
    <div
      ref={ref}
      style={{ width: W, height: H, position: 'relative', overflow: 'hidden',
               fontFamily: '"Times New Roman", Times, Georgia, serif', boxSizing: 'border-box' }}
    >
      <img src={backDataUrl} alt=""
        style={{ position: 'absolute', top: 0, left: 0, width: W, height: H,
                 objectFit: 'fill', display: 'block' }} />

      <div style={{ position: 'absolute', left: config.contentsLeftX, top: config.contentsTopY,
                    display: 'flex', flexDirection: 'column' }}>
        {leftCol.map((item) => <div key={item.id} style={itemStyle}>• {item.label}</div>)}
      </div>

      <div style={{ position: 'absolute', left: config.contentsRightX, top: config.contentsTopY,
                    display: 'flex', flexDirection: 'column' }}>
        {rightCol.map((item) => <div key={item.id} style={itemStyle}>• {item.label}</div>)}
      </div>

      <div style={{
        position: 'absolute', top: wlTop, left: 0, right: 0,
        textAlign: 'center',
        fontFamily: "'Cinzel', Georgia, serif",
        fontSize: config.workloadFontSize, fontWeight: 700, color: config.workloadColor,
        letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1,
      }}>
        CARGA HORÁRIA: {workload} HORAS
      </div>
    </div>
  );
});

TemplateGenericBack.displayName = 'TemplateGenericBack';
export default TemplateGenericBack;
