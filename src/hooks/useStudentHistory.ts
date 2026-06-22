import { useState, useCallback } from 'react';
import { DbCourseRecord } from '../types/electron';
import { CourseType } from '../types/student';

export interface StudentHistoryResult {
  history: DbCourseRecord[];
  suggestion: CourseType;
  hasFormation: boolean;
}

export function useStudentHistory() {
  const [result, setResult] = useState<StudentHistoryResult | null>(null);
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(async (cpf: string) => {
    const digits = cpf.replace(/\D/g, '');
    if (!window.electronAPI || digits.length !== 11) {
      setResult(null);
      return;
    }
    setLoading(true);
    try {
      const history = await window.electronAPI.db.getStudentHistory(cpf);
      if (history.length === 0) {
        setResult(null);
        return;
      }
      const suggestion = await window.electronAPI.db.suggestCourseType(cpf);
      const formationDone = await window.electronAPI.db.hasFormation(cpf);
      setResult({ history, suggestion, hasFormation: formationDone });
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => setResult(null), []);

  return { result, loading, lookup, clear };
}
