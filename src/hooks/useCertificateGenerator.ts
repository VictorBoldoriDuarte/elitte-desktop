import { useRef, useState, useCallback } from 'react';
import { Student } from '../types/student';
import { CourseData } from '../types/course';
import { generateStudentBlob, captureElement } from '../utils/pdfGenerator';
import { downloadZipNative } from '../utils/zipGenerator';
import { persistCourseRecord } from '../utils/persistCourseRecord';
import { saveAs } from 'file-saver';
import { useToast } from '../components/Toast/ToastProvider';

async function blobToArray(blob: Blob): Promise<number[]> {
  const buf = await blob.arrayBuffer();
  return Array.from(new Uint8Array(buf));
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9À-ÿ ]/g, '').trim().replace(/ /g, '_');
}

export function useCertificateGenerator() {
  const frontRefs = useRef<Map<string, HTMLElement>>(new Map());
  const backRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const registerFront = useCallback((id: string, el: HTMLElement | null) => {
    if (el) frontRefs.current.set(id, el); else frontRefs.current.delete(id);
  }, []);

  const registerBack = useCallback((id: string, el: HTMLElement | null) => {
    if (el) backRefs.current.set(id, el); else backRefs.current.delete(id);
  }, []);

  // ── Generate single certificate ────────────────────────────────────────────
  const generateOne = useCallback(async (
    student: Student, courseData: CourseData, saveToHistory: boolean = false
  ) => {
    const frontEl = frontRefs.current.get(student.id);
    const backEl = backRefs.current.get(student.id);
    if (!frontEl || !backEl) {
      toast('Certificado não encontrado. Abra a pré-visualização primeiro.', 'warning');
      return;
    }
    setGenerating(true);
    try {
      const fileName = `certificado_${safeName(student.name)}.pdf`;
      const blob = await generateStudentBlob(frontEl, backEl);

      let savedPath: string | null = fileName;
      if (window.electronAPI) {
        const data = await blobToArray(blob);
        const saved = await window.electronAPI.savePDF(data, fileName);
        if (!saved) return;
        savedPath = saved;
      } else {
        saveAs(blob, fileName);
      }

      if (saveToHistory) {
        await persistCourseRecord(student, courseData, savedPath);
      }
      toast(`Certificado de ${student.name} salvo com sucesso.`, 'success');
    } catch {
      toast('Erro ao gerar o certificado. Tente novamente.', 'error');
    } finally {
      setGenerating(false);
    }
  }, [toast]);

  // ── Generate all as ZIP (PDFs individuais) ─────────────────────────────────
  const generateAll = useCallback(async (students: Student[], courseData: CourseData) => {
    if (students.length === 0) { toast('Nenhum aluno cadastrado.', 'warning'); return; }
    setGenerating(true);
    setProgress(0);
    try {
      const blobs: Array<{ name: string; blob: Blob }> = [];
      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const frontEl = frontRefs.current.get(student.id);
        const backEl = backRefs.current.get(student.id);
        if (frontEl && backEl) {
          const blob = await generateStudentBlob(frontEl, backEl);
          const fileName = `certificado_${safeName(student.name)}.pdf`;
          blobs.push({ name: fileName, blob });
          await persistCourseRecord(student, courseData, fileName);
        }
        setProgress(Math.round(((i + 1) / students.length) * 100));
      }
      await downloadZipNative(blobs);
      toast(`ZIP com ${blobs.length} certificado${blobs.length !== 1 ? 's' : ''} salvo com sucesso.`, 'success');
    } catch {
      toast('Erro ao gerar o ZIP. Tente novamente.', 'error');
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  }, [toast]);

  // ── Generate all in one PDF ────────────────────────────────────────────────
  const generateBatchSinglePDF = useCallback(async (students: Student[], courseData: CourseData) => {
    if (students.length === 0) { toast('Nenhum aluno cadastrado.', 'warning'); return; }
    setGenerating(true);
    setProgress(0);
    try {
      const { default: jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const fileName = 'todos-os-certificados-elitte.pdf';

      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const frontEl = frontRefs.current.get(student.id);
        const backEl = backRefs.current.get(student.id);
        if (frontEl && backEl) {
          if (i > 0) pdf.addPage();
          const fc = await captureElement(frontEl);
          pdf.addImage(fc.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);
          pdf.addPage();
          const bc = await captureElement(backEl);
          pdf.addImage(bc.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);
          await persistCourseRecord(student, courseData, fileName);
        }
        setProgress(Math.round(((i + 1) / students.length) * 100));
      }

      if (window.electronAPI) {
        const blob = pdf.output('blob');
        const data = await blobToArray(blob);
        const saved = await window.electronAPI.savePDF(data, fileName);
        if (saved) toast(`PDF com ${students.length} certificado${students.length !== 1 ? 's' : ''} salvo com sucesso.`, 'success');
      } else {
        pdf.save(fileName);
        toast(`PDF com ${students.length} certificado${students.length !== 1 ? 's' : ''} gerado.`, 'success');
      }
    } catch {
      toast('Erro ao gerar o PDF. Tente novamente.', 'error');
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  }, [toast]);

  return { registerFront, registerBack, generating, progress, generateOne, generateAll, generateBatchSinglePDF };
}
