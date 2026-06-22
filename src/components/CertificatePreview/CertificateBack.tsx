import { forwardRef } from 'react';
import { Student } from '../../types/student';
import { CourseData } from '../../types/course';
import TemplateOficialBack from '../Certificates/TemplateOficialBack';
import TemplateGenericBack from '../Certificates/TemplateGenericBack';
import { readCustomTemplates } from '../../hooks/useCustomTemplates';
import { readBackConfig } from '../../hooks/useTemplateConfigs';

import backBasico01 from '../../assets/certificates/modelo-basico-01/back.png';
import backBasico02 from '../../assets/certificates/modelo-basico-02/back.png';

interface Props { student: Student; courseData: CourseData; }

const CERT_W = 1122;
const CERT_H = 794;

const STATIC_BACK_SRCS: Record<string, string> = {
  'modelo-basico-01': backBasico01,
  'modelo-basico-02': backBasico02,
};

const CertificateBack = forwardRef<HTMLDivElement, Props>(({ student: _s, courseData }, ref) => {
  const id = courseData.templateId;

  if (id === 'modelo-oficial') {
    return <TemplateOficialBack ref={ref} student={_s} courseData={courseData} />;
  }

  const staticSrc = STATIC_BACK_SRCS[id];
  if (staticSrc) {
    const config = readBackConfig(id);
    return <TemplateGenericBack ref={ref} courseData={courseData} backDataUrl={staticSrc} config={config} />;
  }

  if (id.startsWith('custom_')) {
    const tpl = readCustomTemplates().find((t) => t.id === id);
    if (tpl) {
      const config = readBackConfig(id);
      return <TemplateGenericBack ref={ref} courseData={courseData} backDataUrl={tpl.backDataUrl} config={config} />;
    }
  }

  return (
    <div ref={ref} style={{
      width: CERT_W, height: CERT_H, position: 'relative', overflow: 'hidden',
      backgroundColor: '#ffffff', boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <p style={{ color: '#aaa', fontSize: 18 }}>Nenhum template selecionado</p>
    </div>
  );
});

CertificateBack.displayName = 'CertificateBack';
export default CertificateBack;
