import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import type { CourseData, CourseModule, Example, Exercise, KnowledgePoint, Topic } from '../src/data/types';
import { PRESENTATION_MODULES } from './ppt-order.ts';

interface Frontmatter {
  id: string;
  module_id?: string;
  topic_id?: string;
  title: string;
  kind: string;
  number?: string | number;
  textbook?: KnowledgePoint['textbook'];
  ppt_sources?: KnowledgePoint['pptSources'];
  ppt_notes?: string;
  example_ids?: string[];
  exercise_ids?: string[];
  related_ids?: string[];
  knowledge_point_ids?: string[];
  sources?: Example['sources'];
  answer_provenance?: string;
  generation_status?: string;
  source_status?: string;
  verification_status?: string;
  answer_status?: string;
}

async function markdownFilesIfExists(directory: string): Promise<string[]> {
  try {
    return await markdownFiles(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function markdownFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : [];
  }));
  return files.flat();
}

function parseDocument(text: string) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) throw new Error('缺少YAML front matter');
  const data = parse(match[1]) as Frontmatter;
  const body = text.slice(match[0].length).replace(/^\s*# .+(?:\r?\n)+/, '').trim();
  return { data, body };
}

function byId(a: { id: string }, b: { id: string }) {
  return a.id.localeCompare(b.id, 'en', { numeric: true });
}

const EXERCISE_REQUIRED_MODULES = new Set(['M3', 'C5', 'C07']);

export function validateCourseReferences(course: CourseData) {
  const pointById = new Map(course.knowledgePoints.map((point) => [point.id, point]));
  const exampleIds = new Set(course.examples.map((example) => example.id));
  if (exampleIds.size !== course.examples.length) throw new Error('例题ID重复');
  const exerciseById = new Map(course.exercises.map((exercise) => [exercise.id, exercise]));
  if (exerciseById.size !== course.exercises.length) throw new Error('习题ID重复');

  const topicModules = new Map(course.modules.flatMap((module) => module.topics.map((topic) => [topic.id, module.id])));
  for (const point of course.knowledgePoints) {
    if (topicModules.get(point.topicId) !== point.moduleId) throw new Error(`${point.id} 的模块与专题不一致`);
    for (const exampleId of point.exampleIds) {
      if (!exampleIds.has(exampleId)) throw new Error(`${point.id} 引用了不存在的例题 ${exampleId}`);
    }
    for (const relatedId of point.relatedIds) {
      if (!pointById.has(relatedId)) throw new Error(`${point.id} 引用了不存在的知识点 ${relatedId}`);
    }
    for (const exerciseId of point.exerciseIds) {
      const exercise = exerciseById.get(exerciseId);
      if (!exercise) {
        if (EXERCISE_REQUIRED_MODULES.has(point.moduleId)) throw new Error(`${point.id} 引用了不存在的习题 ${exerciseId}`);
        continue;
      }
      if (!exercise.knowledgePointIds.includes(point.id)) throw new Error(`${exercise.id} 与 ${point.id} 的关联不对称`);
    }
  }
  for (const example of course.examples) {
    for (const pointId of example.knowledgePointIds) {
      const point = pointById.get(pointId);
      if (!point) throw new Error(`${example.id} 引用了不存在的知识点 ${pointId}`);
      if (!point.exampleIds.includes(example.id)) throw new Error(`${example.id} 与 ${pointId} 的关联不对称`);
    }
  }
  for (const exercise of course.exercises) {
    if (exercise.knowledgePointIds.length === 0) throw new Error(`${exercise.id} 未关联任何知识点`);
    for (const pointId of exercise.knowledgePointIds) {
      const point = pointById.get(pointId);
      if (!point) throw new Error(`${exercise.id} 引用了不存在的知识点 ${pointId}`);
      if (!point.exerciseIds.includes(exercise.id)) throw new Error(`${exercise.id} 与 ${pointId} 的关联不对称`);
    }
  }
}

const DIAGRAM_ID = /^[a-z0-9][a-z0-9-]*$/;
const DIAGRAM_BLOCK = /```diagram\r?\n([\s\S]*?)```/g;

export function validateCourseDiagrams(course: CourseData, diagramsDir: string) {
  const docs = [
    ...course.knowledgePoints.map(({ id, body }) => ({ id, body })),
    ...course.examples.map(({ id, body }) => ({ id, body })),
    ...course.exercises.map(({ id, body }) => ({ id, body })),
  ];
  for (const doc of docs) {
    for (const match of doc.body.matchAll(DIAGRAM_BLOCK)) {
      const fields: Record<string, string> = {};
      for (const line of match[1].split(/\r?\n/)) {
        const field = line.match(/^\s*([a-z]+)\s*:\s*(.+?)\s*$/);
        if (field) fields[field[1]] = field[2];
      }
      const id = fields.id ?? '';
      if (!DIAGRAM_ID.test(id)) throw new Error(`${doc.id} 的 diagram 块缺少合法 id：${id || '（空）'}`);
      if (!fields.caption?.trim()) throw new Error(`${doc.id} 的示意图 ${id} 缺少 caption`);
      if (!existsSync(join(diagramsDir, `${id}.svg`))) {
        throw new Error(`${doc.id} 引用的示意图 ${id}.svg 不存在`);
      }
    }
  }
}

export async function buildCourseData(courseRoot: string, diagramsDir = join(courseRoot, 'website/public/diagrams')): Promise<CourseData> {
  const files = (await markdownFiles(join(courseRoot, 'knowledge/details'))).sort();
  const knowledgePoints: KnowledgePoint[] = [];
  const examples: Example[] = [];

  for (const file of files) {
    const { data, body } = parseDocument(await readFile(file, 'utf8'));
    if (data.kind === 'knowledge_point') {
      if (!data.module_id) throw new Error(`${data.id} 缺少模块ID`);
      if (!data.topic_id) throw new Error(`${data.id} 缺少专题ID`);
      knowledgePoints.push({
        id: data.id,
        moduleId: data.module_id,
        topicId: data.topic_id,
        title: data.title,
        body,
        textbook: data.textbook ?? {},
        pptSources: data.ppt_sources ?? [],
        exampleIds: data.example_ids ?? [],
        exerciseIds: data.exercise_ids ?? [],
        relatedIds: data.related_ids ?? [],
        generationStatus: data.generation_status,
        sourceStatus: data.source_status,
        verificationStatus: data.verification_status,
      });
    } else if (data.kind === 'example') {
      if (!data.module_id) throw new Error(`${data.id} 缺少模块ID`);
      examples.push({
        id: data.id,
        moduleId: data.module_id,
        title: data.title,
        body,
        knowledgePointIds: data.knowledge_point_ids ?? [],
        sources: data.sources ?? [],
        answerProvenance: data.answer_provenance,
      });
    }
  }

  examples.sort(byId);
  const exercises: Exercise[] = [];
  for (const file of (await markdownFilesIfExists(join(courseRoot, 'exercises'))).sort()) {
    const { data, body } = parseDocument(await readFile(file, 'utf8'));
    if (data.kind !== 'exercise') continue;
    exercises.push({
      id: data.id,
      number: String(data.number ?? ''),
      title: data.title,
      body,
      textbook: data.textbook ?? {},
      pptNotes: data.ppt_notes,
      knowledgePointIds: [],
      generationStatus: data.generation_status,
      sourceStatus: data.source_status,
      answerStatus: data.answer_status,
    });
  }
  const pointById = new Map(knowledgePoints.map((point) => [point.id, point]));
  if (pointById.size !== knowledgePoints.length) throw new Error('知识点ID重复');

  const seenPointIds = new Set<string>();
  const orderedKnowledgePoints: KnowledgePoint[] = [];
  const modules: CourseModule[] = PRESENTATION_MODULES.map((module) => {
    const topics: Topic[] = module.topics.map((topic) => {
      for (const pointId of topic.knowledgePointIds) {
        if (seenPointIds.has(pointId)) throw new Error(`展示框架重复引用知识点 ${pointId}`);
        const point = pointById.get(pointId);
        if (!point) throw new Error(`展示框架包含未知知识点 ${pointId}`);
        seenPointIds.add(pointId);
        point.moduleId = module.id;
        point.topicId = topic.id;
        orderedKnowledgePoints.push(point);
      }
      return {
        id: topic.id,
        moduleId: module.id,
        title: topic.title,
        knowledgePointIds: [...topic.knowledgePointIds],
      };
    });
    return { id: module.id, title: module.title, topics };
  });

  if (orderedKnowledgePoints.length !== knowledgePoints.length) {
    const missing = knowledgePoints.filter((point) => !seenPointIds.has(point.id)).map((point) => point.id);
    throw new Error(`展示框架未覆盖知识点：${missing.join('、')}`);
  }

  for (const exercise of exercises) {
    exercise.knowledgePointIds = orderedKnowledgePoints
      .filter((point) => point.exerciseIds.includes(exercise.id))
      .map((point) => point.id);
  }
  exercises.sort(byId);

  const course: CourseData = { modules, knowledgePoints: orderedKnowledgePoints, examples, exercises };
  validateCourseReferences(course);
  validateCourseDiagrams(course, diagramsDir);
  return course;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  const websiteRoot = fileURLToPath(new URL('..', import.meta.url));
  const courseRoot = fileURLToPath(new URL('../..', import.meta.url));
  const course = await buildCourseData(courseRoot);
  const output = join(websiteRoot, 'public/data/course.json');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(course)}\n`, 'utf8');
  console.log(`已生成 ${course.modules.length} 个模块、${course.knowledgePoints.length} 个知识点、${course.examples.length} 个例题、${course.exercises.length} 道习题：${output}`);
}
