import { useState, useCallback } from 'react';

const key = (turmaId: string) => `elitte_gen_${turmaId}`;

function loadSet(turmaId: string): Set<string> {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(key(turmaId)) || '[]'));
  } catch {
    return new Set<string>();
  }
}

export function useGeneratedCerts(turmaId: string) {
  const [generated, setGenerated] = useState<Set<string>>(() => loadSet(turmaId));

  const markGenerated = useCallback((...studentIds: string[]) => {
    setGenerated((prev) => {
      const next = new Set(prev);
      studentIds.forEach((id) => next.add(id));
      localStorage.setItem(key(turmaId), JSON.stringify([...next]));
      return next;
    });
  }, [turmaId]);

  const isGenerated = useCallback(
    (studentId: string) => generated.has(studentId),
    [generated]
  );

  return { generated, markGenerated, isGenerated };
}
