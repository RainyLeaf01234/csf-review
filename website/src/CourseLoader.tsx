import { useEffect, useState } from 'react';
import { App } from './App';
import type { CourseData } from './data/types';

export function CourseLoader() {
  const [data, setData] = useState<CourseData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/course.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<CourseData>;
      })
      .then((course) => {
        if (active) setData(course);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, []);

  if (error) return <p className="load-message" role="alert">课程数据读取失败。请先运行数据生成命令，再刷新页面。</p>;
  if (!data) return <p className="load-message" role="status">正在读取课程知识数据…</p>;
  return <App data={data} />;
}
