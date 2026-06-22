import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const CERT_WIDTH_PX = 1122;
const CERT_HEIGHT_PX = 794;

export async function captureElement(element: HTMLElement): Promise<HTMLCanvasElement> {
  await document.fonts.ready; // garante que Cinzel/Cormorant Garamond/IM Fell English já carregaram
  return html2canvas(element, {
    scale: 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: CERT_WIDTH_PX,
    height: CERT_HEIGHT_PX,
    logging: false,
    onclone: (_doc: Document, cloned: HTMLElement) => {
      // Strip every ancestor CSS transform (parent scale(0.55) would shrink the capture)
      let node: HTMLElement | null = cloned.parentElement;
      while (node) {
        if (node.style?.transform) node.style.transform = 'none';
        node = node.parentElement as HTMLElement | null;
      }
      // Anchor the cloned element at the viewport origin so html2canvas captures it cleanly
      cloned.style.position = 'fixed';
      cloned.style.top = '0';
      cloned.style.left = '0';
      cloned.style.transform = 'none';
    },
  });
}

export async function generateSinglePDF(
  frontEl: HTMLElement,
  backEl: HTMLElement,
  fileName: string
): Promise<void> {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const frontCanvas = await captureElement(frontEl);
  pdf.addImage(frontCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);

  pdf.addPage();
  const backCanvas = await captureElement(backEl);
  pdf.addImage(backCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);

  pdf.save(fileName);
}

export async function generateAllPDF(
  pairs: Array<{ front: HTMLElement; back: HTMLElement }>,
  fileName: string
): Promise<Blob> {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  for (let i = 0; i < pairs.length; i++) {
    const { front, back } = pairs[i];

    if (i > 0) pdf.addPage();
    const frontCanvas = await captureElement(front);
    pdf.addImage(frontCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);

    pdf.addPage();
    const backCanvas = await captureElement(back);
    pdf.addImage(backCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);
  }

  return pdf.output('blob');
}

export async function generateStudentBlob(
  frontEl: HTMLElement,
  backEl: HTMLElement
): Promise<Blob> {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const frontCanvas = await captureElement(frontEl);
  pdf.addImage(frontCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);

  pdf.addPage();
  const backCanvas = await captureElement(backEl);
  pdf.addImage(backCanvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 210);

  return pdf.output('blob');
}
