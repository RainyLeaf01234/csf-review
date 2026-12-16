import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CourseLoader } from './CourseLoader';
import type { CourseData } from './data/types';

const data: CourseData = { modules: [], knowledgePoints: [], examples: [], exercises: [] };

afterEach(() => vi.unstubAllGlobals());

describe('CourseLoader', () => {
  it('读取静态JSON后显示首页', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    render(<MemoryRouter><CourseLoader /></MemoryRouter>);

    expect(screen.getByRole('status')).toHaveTextContent('正在读取课程知识数据');
    expect(await screen.findByRole('heading', { name: '把零散知识，重新连成系统。' })).toBeInTheDocument();
  });

  it('读取失败时给出明确错误', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    render(<MemoryRouter><CourseLoader /></MemoryRouter>);

    expect(await screen.findByRole('alert')).toHaveTextContent('课程数据读取失败');
  });
});
