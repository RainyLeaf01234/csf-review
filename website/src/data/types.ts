export interface TextbookSource {
  chapter?: string;
  sections?: string[];
  printed_pages?: string;
  pdf_pages?: string;
}

export interface PptSource {
  file: string;
  pages: string;
  notes?: string;
}

export interface ExampleSource {
  file: string;
  location: string;
}

export interface Example {
  id: string;
  moduleId: string;
  title: string;
  body: string;
  knowledgePointIds: string[];
  sources: ExampleSource[];
  answerProvenance?: string;
}

export interface KnowledgePoint {
  id: string;
  moduleId: string;
  topicId: string;
  title: string;
  body: string;
  textbook: TextbookSource;
  pptSources: PptSource[];
  exampleIds: string[];
  exerciseIds: string[];
  relatedIds: string[];
  generationStatus?: string;
  sourceStatus?: string;
  verificationStatus?: string;
}

export interface Exercise {
  id: string;
  number: string;
  title: string;
  body: string;
  textbook: TextbookSource;
  pptNotes?: string;
  knowledgePointIds: string[];
  generationStatus?: string;
  sourceStatus?: string;
  answerStatus?: string;
}

export interface Topic {
  id: string;
  moduleId: string;
  title: string;
  knowledgePointIds: string[];
}

export interface CourseModule {
  id: string;
  title: string;
  topics: Topic[];
}

export interface CourseData {
  modules: CourseModule[];
  knowledgePoints: KnowledgePoint[];
  examples: Example[];
  exercises: Exercise[];
}
