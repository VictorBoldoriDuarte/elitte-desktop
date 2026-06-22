import { useState, useEffect, useCallback } from 'react';
import { Student, CourseType } from '../types/student';
import { validateCPF, formatCPF } from '../utils/cpfValidator';

const STORAGE_KEY = 'elitte_students';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function toTitleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function useStudents() {
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Student[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const addStudent = useCallback(
    (name: string, cpf: string, courseType: CourseType, companyId?: number | null): string | null => {
      const trimmedName = name.trim();
      if (!trimmedName) return 'Nome é obrigatório.';
      const rawCpf = cpf.replace(/\D/g, '');
      if (rawCpf.length !== 11) return 'CPF deve conter 11 dígitos.';
      if (!validateCPF(cpf)) return 'CPF inválido.';
      if (students.some((s) => s.cpf.replace(/\D/g, '') === rawCpf))
        return 'CPF já cadastrado nesta turma.';
      setStudents((prev) => [...prev, { id: generateId(), name: trimmedName, cpf, courseType, companyId: companyId ?? null }]);
      window.electronAPI?.db.createOrUpdateStudent({ full_name: trimmedName, cpf });
      return null;
    },
    [students]
  );

  const updateStudent = useCallback(
    (id: string, name: string, cpf: string, courseType: CourseType, companyId?: number | null): string | null => {
      const trimmedName = name.trim();
      if (!trimmedName) return 'Nome é obrigatório.';
      const rawCpf = cpf.replace(/\D/g, '');
      if (rawCpf.length !== 11) return 'CPF deve conter 11 dígitos.';
      if (!validateCPF(cpf)) return 'CPF inválido.';
      if (students.some((s) => s.id !== id && s.cpf.replace(/\D/g, '') === rawCpf))
        return 'CPF já cadastrado nesta turma.';
      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, name: trimmedName, cpf, courseType, companyId: companyId ?? null } : s))
      );
      window.electronAPI?.db.createOrUpdateStudent({ full_name: trimmedName, cpf });
      return null;
    },
    [students]
  );

  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const clearStudents = useCallback(() => setStudents([]), []);

  // ── Export / Import JSON ────────────────────────────────────────────────────
  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(students, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alunos-elitte.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [students]);

  const importJSON = useCallback((file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string) as Student[];
          if (!Array.isArray(data)) { resolve('Arquivo inválido.'); return; }
          setStudents(data);
          resolve(null);
        } catch { resolve('Erro ao ler arquivo JSON.'); }
      };
      reader.readAsText(file);
    });
  }, []);

  // ── Import Excel/CSV via Electron native dialog ─────────────────────────────
  const importExcelElectron = useCallback(async (): Promise<string | null> => {
    if (!window.electronAPI) return 'Disponível apenas no app desktop.';
    const result = await window.electronAPI.importFile();
    if (!result) return null;
    return _parseSpreadsheet(result.data, result.name, students, setStudents);
  }, [students]);

  // ── Import Excel/CSV via <input type="file"> ────────────────────────────────
  const importExcelFile = useCallback(
    (file: File): Promise<string | null> =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const data = Array.from(new Uint8Array(e.target?.result as ArrayBuffer));
          resolve(_parseSpreadsheet(data, file.name, students, setStudents));
        };
        reader.readAsArrayBuffer(file);
      }),
    [students]
  );

  return {
    students,
    addStudent,
    updateStudent,
    removeStudent,
    clearStudents,
    exportJSON,
    importJSON,
    importExcelElectron,
    importExcelFile,
  };
}

// ── Spreadsheet parser (xlsx) ─────────────────────────────────────────────────
function _parseSpreadsheet(
  data: number[],
  fileName: string,
  existing: Student[],
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>
): string | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const XLSX = require('xlsx');
    const wb = XLSX.read(new Uint8Array(data), { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { defval: '' }) as Record<string, unknown>[];

    const newStudents: Student[] = [];
    const errors: string[] = [];
    const seen = new Set(existing.map((s) => s.cpf.replace(/\D/g, '')));

    rows.forEach((row, i) => {
      const rowNum = i + 2;
      const name = String(row['nome'] ?? row['Nome'] ?? row['NOME'] ?? row['name'] ?? '').trim();
      const cpfRaw = String(row['cpf'] ?? row['CPF'] ?? row['Cpf'] ?? '').trim();
      const tipoRaw = String(row['tipo'] ?? row['Tipo'] ?? row['TIPO'] ?? 'Formação').trim();

      if (!name) { errors.push(`Linha ${rowNum}: nome vazio — ignorada.`); return; }

      const digits = cpfRaw.replace(/\D/g, '');
      if (digits.length !== 11 || !validateCPF(digits)) {
        errors.push(`Linha ${rowNum} (${name}): CPF inválido — ignorada.`);
        return;
      }
      if (seen.has(digits)) {
        errors.push(`Linha ${rowNum} (${name}): CPF duplicado — ignorada.`);
        return;
      }

      seen.add(digits);
      newStudents.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${i}`,
        name: toTitleCase(name),
        cpf: formatCPF(digits),
        courseType: /recicl/i.test(tipoRaw) ? 'Reciclagem' : 'Formação',
      });
    });

    if (newStudents.length > 0) setStudents((prev) => [...prev, ...newStudents]);
    if (errors.length > 0) return errors.join('\n');
    if (newStudents.length === 0)
      return `Nenhum aluno importado de "${fileName}". Colunas esperadas: nome, cpf, tipo.`;
    return null;
  } catch (err) {
    return `Erro ao processar "${fileName}": ${err}`;
  }
}
