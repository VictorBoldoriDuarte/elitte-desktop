import { forwardRef } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import TemplateOficialFront from '../Certificates/TemplateOficialFront';
import TemplateGenericFront from '../Certificates/TemplateGenericFront';
import { readCustomTemplates } from '../../hooks/useCustomTemplates';
import { readFrontConfig, hasSavedConfig } from '../../hooks/useTemplateConfigs';

import frontOficial  from '../../assets/certificates/modelo-oficial/front.png';
import frontBasico01 from '../../assets/certificates/modelo-basico-01/front.png';
import frontBasico02 from '../../assets/certificates/modelo-basico-02/front.png';

interface Props { student: Student; courseData: CourseData; }

const CERT_W = 1122;
const CERT_H = 794;

const STATIC_FRONTS: Record<string, string> = {
  'modelo-oficial':   frontOficial,
  'modelo-basico-01': frontBasico01,
  'modelo-basico-02': frontBasico02,
};

const CertificateFront = forwardRef<HTMLDivElement, Props>(({ student, courseData }, ref) => {
  const id  = courseData.templateId;
  const cfg = hasSavedConfig(id) ? readFrontConfig(id) : undefined;

  // modelo-oficial com config customizada → rota genérica
  if (id === 'modelo-oficial' && !cfg) {
    return <TemplateOficialFront ref={ref} student={student} courseData={courseData} />;
  }

  const staticSrc = STATIC_FRONTS[id];
  if (staticSrc) {
    return <TemplateGenericFront ref={ref} student={student} courseData={courseData}
                                 frontDataUrl={staticSrc} textConfig={cfg} />;
  }

  if (id.startsWith('custom_')) {
    const tpl = readCustomTemplates().find((t) => t.id === id);
    if (tpl) {
      return <TemplateGenericFront ref={ref} student={student} courseData={courseData}
                                   frontDataUrl={tpl.frontDataUrl} textConfig={cfg} />;
    }
  }

  return (
    <div ref={ref} style={{
      width: CERT_W, height: CERT_H, position: 'relative', overflow: 'hidden',
      backgroundColor: '#fff', boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <p style={{ color: '#aaa', fontSize: 18 }}>Nenhum template selecionado</p>
    </div>
  );
});

CertificateFront.displayName = 'CertificateFront';
export default CertificateFront;
