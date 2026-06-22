import { useState, useEffect } from 'react';
import { CourseData, INITIAL_COURSE_DATA } from '../types/course';

const STORAGE_KEY = 'elitte_course_data';

export function useCourseData() {
  const [courseData, setCourseData] = useState<CourseData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CourseData) : INITIAL_COURSE_DATA;
    } catch {
      return INITIAL_COURSE_DATA;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courseData));
  }, [courseData]);

  const updateCourseData = (partial: Partial<CourseData>) => {
    setCourseData((prev) => ({ ...prev, ...partial }));
  };

  const resetCourseData = () => {
    setCourseData(INITIAL_COURSE_DATA);
  };

  return { courseData, updateCourseData, resetCourseData };
}
