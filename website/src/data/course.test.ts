import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCourseData, validateCourseDiagrams, validateCourseReferences } from '../../scripts/build-data';
import type { CourseData } from './types';

const courseRoot = resolve(process.cwd(), '..');
const diagramsDir = resolve(process.cwd(), 'public/diagrams');

function diagramBlocks(body: string) {
  return Array.from(body.matchAll(/```diagram\r?\n([\s\S]*?)```/g)).map((match) => {
    const fields: Record<string, string> = {};
    for (const line of match[1].split(/\r?\n/)) {
      const field = line.match(/^\s*([a-z]+)\s*:\s*(.+?)\s*$/);
      if (field) fields[field[1]] = field[2];
    }
    return fields;
  });
}

describe('课程静态数据', () => {
  let course: CourseData;

  beforeAll(async () => {
    course = await buildCourseData(courseRoot);
  });

  it('保留全部知识点与例题并生成 PPT 展示框架', () => {
    expect(course.modules).toHaveLength(10);
    expect(course.modules.flatMap((module) => module.topics)).toHaveLength(36);
    expect(course.knowledgePoints).toHaveLength(87);
    expect(course.examples).toHaveLength(44);
  });

  it('检查真实数据引用并拒绝悬空例题', () => {
    expect(() => validateCourseReferences(course)).not.toThrow();
    const invalid = structuredClone(course);
    invalid.knowledgePoints[0].exampleIds = ['MISSING-EXAMPLE'];
    expect(() => validateCourseReferences(invalid)).toThrow('MISSING-EXAMPLE');
  });

  it('拒绝重复例题ID', () => {
    const invalid = structuredClone(course);
    invalid.examples[1].id = invalid.examples[0].id;
    expect(() => validateCourseReferences(invalid)).toThrow('例题ID重复');
  });

  it('后半部分按 PPT 的 C5—C10 顺序搭建展示框架', () => {
    expect(course.modules.map((module) => module.id)).toEqual(['M1', 'M2', 'M3', 'C5', 'C6', 'C07', 'C08', 'C09', 'C10', 'M6']);

    const topicsByModule = Object.fromEntries(course.modules.map((module) => [module.id, module.topics.map((topic) => topic.id)]));
    expect(topicsByModule.M2).toEqual(['M2-T1', 'M2-T4', 'M2-T2', 'M2-T3']);
    expect(topicsByModule.M3).toEqual(['M3-T1', 'M3-T2', 'M3-T3', 'M3-T4', 'M3-T6']);
    expect(topicsByModule.C5).toEqual(['C5-T1', 'C5-T2', 'C5-T3', 'C5-T4', 'C5-T5', 'C5-T6']);
    expect(topicsByModule.C6).toEqual(['C6-T1', 'C6-T2']);
    expect(topicsByModule.C07).toEqual(['C07-T1', 'C07-T2', 'C07-T3', 'C07-T4']);
    expect(topicsByModule.C08).toEqual(['C08-T1', 'C08-T2']);
    expect(topicsByModule.C09).toEqual(['C09-T1', 'C09-T2', 'C09-T3']);
    expect(topicsByModule.C10).toEqual(['C10-T1', 'C10-T2', 'C10-T3']);
    expect(topicsByModule.M6).toEqual(['M6-T2', 'M6-T3', 'M6-T5']);

    const pointsByTopic = Object.fromEntries(course.modules.flatMap((module) => module.topics).map((topic) => [topic.id, topic.knowledgePointIds]));
    expect(pointsByTopic['M1-T1']).toEqual(['M1-01', 'M1-03', 'M1-02']);
    expect(pointsByTopic['M2-T4']).toEqual(['M2-10', 'M2-09', 'M2-11', 'M2-12']);
    expect(pointsByTopic['C5-T5']).toEqual(['M4-10', 'M4-11', 'M3-11']);
    expect(pointsByTopic['C07-T3']).toEqual(['M5-06', 'M5-20']);
    expect(pointsByTopic['C10-T1']).toEqual(['M5-17', 'M5-18', 'M5-19', 'M6-01', 'M6-03']);
    expect(pointsByTopic['M6-T1']).toBeUndefined();
    expect(pointsByTopic['M3-T5']).toBeUndefined();
  });

  it('移除后半学期重点标识且不改动既有知识点ID与来源', () => {
    expect(JSON.stringify(course)).not.toContain('后半学期重点');
    expect(JSON.stringify(course)).not.toContain('focusLabel');
    const movedPoint = course.knowledgePoints.find((item) => item.id === 'M3-11');
    expect(movedPoint?.moduleId).toBe('C5');
    expect(movedPoint?.topicId).toBe('C5-T5');
    expect(movedPoint?.pptSources[0]?.pages).toContain('78—97');
    const ids = course.knowledgePoints.map((item) => item.id);
    expect(new Set(ids).size).toBe(87);
    expect(ids).toContain('M5-20');
  });

  it('为逻辑电路、指令集架构与汇编语言知识点提供 57 份习题卡', () => {
    expect(course.exercises).toHaveLength(57);
    const targetModules = new Set(['M3', 'C5', 'C07']);
    const targetPoints = course.knowledgePoints.filter((point) => targetModules.has(point.moduleId));
    const referencedIds = Array.from(new Set(targetPoints.flatMap((point) => point.exerciseIds))).sort();
    expect(referencedIds).toHaveLength(57);
    expect(referencedIds).toEqual(course.exercises.map((exercise) => exercise.id).sort());

    const chapters = ['第7章', '第8章', '第9章', '第10章', '第11章', '第13章'];
    for (const exercise of course.exercises) {
      expect(exercise.number).toMatch(/^\d+\.\d+$/);
      expect(exercise.title.length).toBeGreaterThan(0);
      expect(chapters).toContain(exercise.textbook.chapter);
      expect(exercise.body).toContain('## 课本原题');
      expect(exercise.body).toContain('AI 助教');
      expect(exercise.body).toContain('原页未附答案');
      expect(exercise.answerStatus).toContain('原页未附答案');
      expect(exercise.knowledgePointIds.length).toBeGreaterThan(0);
      for (const pointId of exercise.knowledgePointIds) {
        const point = course.knowledgePoints.find((item) => item.id === pointId);
        expect(point).toBeDefined();
        expect(point?.exerciseIds).toContain(exercise.id);
      }
    }

    const hello = course.exercises.find((exercise) => exercise.id === 'EX-11-08');
    expect(hello?.number).toBe('11.8');
    expect(hello?.textbook.printed_pages).toBe('199-200');
    expect(hello?.textbook.pdf_pages).toBe('209-210');
    expect(hello?.pptNotes).toBe('C07 p62（书面）');
    expect(hello?.knowledgePointIds).toEqual(expect.arrayContaining(['M5-04', 'M5-05']));

    const withFigure = course.exercises.find((exercise) => exercise.id === 'EX-07-02');
    expect(withFigure?.body).toContain('/exercise-assets/fig-7-28.png');
    expect(withFigure?.knowledgePointIds).toContain('M3-03');
  });

  it('拒绝目标模块引用缺失习题、重复习题ID与习题关联不对称', () => {
    const missing = structuredClone(course);
    const targetPoint = missing.knowledgePoints.find((point) => point.moduleId === 'M3');
    expect(targetPoint).toBeDefined();
    targetPoint!.exerciseIds = ['MISSING-EXERCISE'];
    expect(() => validateCourseReferences(missing)).toThrow('MISSING-EXERCISE');

    const duplicate = structuredClone(course);
    duplicate.exercises[1].id = duplicate.exercises[0].id;
    expect(() => validateCourseReferences(duplicate)).toThrow('习题ID重复');

    const asymmetric = structuredClone(course);
    const owner = asymmetric.knowledgePoints.find((point) => point.exerciseIds.includes('EX-07-01'));
    expect(owner).toBeDefined();
    owner!.exerciseIds = owner!.exerciseIds.filter((id) => id !== 'EX-07-01');
    expect(() => validateCourseReferences(asymmetric)).toThrow('关联不对称');
  });

  it('逻辑电路知识点与电路习题均附网页自绘示意图且标注非教材原图', () => {
    const owners = [
      ...Array.from({ length: 10 }, (_, index) => `M3-${String(index + 1).padStart(2, '0')}`),
      'EX-07-02', 'EX-07-03', 'EX-07-09', 'EX-07-10', 'EX-07-13',
    ];
    const ids: string[] = [];
    for (const ownerId of owners) {
      const doc = course.knowledgePoints.find((point) => point.id === ownerId) ?? course.exercises.find((exercise) => exercise.id === ownerId);
      expect(doc, ownerId).toBeDefined();
      const blocks = diagramBlocks(doc!.body);
      expect(blocks.length, ownerId).toBeGreaterThan(0);
      for (const fields of blocks) {
        expect(fields.id, ownerId).toMatch(/^[a-z0-9][a-z0-9-]*$/);
        expect(fields.alt?.length, fields.id).toBeGreaterThan(0);
        expect(fields.caption?.length, fields.id).toBeGreaterThan(0);
        expect(fields.source, fields.id).toContain('由网页自绘');
        expect(fields.source, fields.id).toContain('非教材原图');
        expect(existsSync(join(diagramsDir, `${fields.id}.svg`)), fields.id).toBe(true);
        ids.push(fields.id);
      }
    }
    expect(ids).toHaveLength(27);
    expect(new Set(ids).size).toBe(27);
    expect(() => validateCourseDiagrams(course, diagramsDir)).not.toThrow();
  });

  it('浮点、指令格式与汇编语言知识点附新增网页自绘示意图且文件齐全', () => {
    const owners = ['M2-10', 'M4-02', 'M5-04', 'M5-05', 'M5-06', 'M5-07', 'M5-20'];
    const ids: string[] = [];
    for (const ownerId of owners) {
      const point = course.knowledgePoints.find((item) => item.id === ownerId);
      expect(point, ownerId).toBeDefined();
      const blocks = diagramBlocks(point!.body);
      expect(blocks.length, ownerId).toBeGreaterThan(0);
      for (const fields of blocks) {
        expect(fields.id, ownerId).toMatch(/^[a-z0-9][a-z0-9-]*$/);
        expect(fields.alt?.length, fields.id).toBeGreaterThan(0);
        expect(fields.caption?.length, fields.id).toBeGreaterThan(0);
        expect(fields.source, fields.id).toContain('由网页自绘');
        expect(fields.source, fields.id).toContain('非教材原图');
        expect(existsSync(join(diagramsDir, `${fields.id}.svg`)), fields.id).toBe(true);
        ids.push(fields.id);
      }
    }
    expect(ids).toHaveLength(13);
    expect(new Set(ids).size).toBe(13);
  });

  it('拒绝缺失 SVG、非法图ID与空图题的示意图块', () => {
    expect(() => validateCourseDiagrams(course, resolve(process.cwd(), 'public/diagrams-missing'))).toThrow('m2-10-ieee754-format.svg');

    const badId = structuredClone(course);
    const badIdPoint = badId.knowledgePoints.find((point) => point.id === 'M3-01')!;
    badIdPoint.body = badIdPoint.body.replace('id: m3-01-cmos-inverter', 'id: Bad_ID');
    expect(() => validateCourseDiagrams(badId, diagramsDir)).toThrow('合法 id');

    const emptyCaption = structuredClone(course);
    const captionPoint = emptyCaption.knowledgePoints.find((point) => point.id === 'M3-01')!;
    captionPoint.body = captionPoint.body.replace(/^caption:.+$/m, 'caption: ');
    expect(() => validateCourseDiagrams(emptyCaption, diagramsDir)).toThrow('缺少 caption');
  });

  it('保留M2真实正文、关联例题和来源定位', () => {
    const point = course.knowledgePoints.find((item) => item.id === 'M2-04');
    const example = course.examples.find((item) => item.id === 'M2-E01');

    expect(point?.title).toBe('二进制补码');
    expect(point?.topicId).toBe('M2-T1');
    expect(point?.body).toContain('\\operatorname{B2T}');
    expect(point?.exampleIds).toEqual(['M2-E01']);
    expect(point?.textbook.pdf_pages).toBe('89—91');
    expect(example?.body).toContain('1010');
  });
});
