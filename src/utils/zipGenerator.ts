import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export async function downloadZip(
  blobs: Array<{ name: string; blob: Blob }>
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('certificados-elitte');
  for (const { name, blob } of blobs) folder?.file(name, blob);
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  saveAs(zipBlob, 'certificados-elitte-extintores.zip');
}

// Native save via Electron dialog (falls back to saveAs in browser)
export async function downloadZipNative(
  blobs: Array<{ name: string; blob: Blob }>
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('certificados-elitte');
  for (const { name, blob } of blobs) folder?.file(name, blob);

  const fileName = `certificados-elitte-${new Date().toISOString().slice(0, 10)}.zip`;

  if (window.electronAPI) {
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const buf = await zipBlob.arrayBuffer();
    const data = Array.from(new Uint8Array(buf));
    await window.electronAPI.saveZIP(data, fileName);
  } else {
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, fileName);
  }
}
