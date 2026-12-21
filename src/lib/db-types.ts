export type EntryKind = "note" | "journal" | "bookmark";

export interface Entry {
  id: string;
  user_id: string;
  kind: EntryKind;
  title: string;
  content: string;
  url: string | null;
  tags: string[];
  archived: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export type LibraryType =
  | "material"
  | "formula"
  | "problem"
  | "research_idea"
  | "thesis_ref"
  | "program"
  | "admission";

export interface LibraryItem {
  id: string;
  slug: string;
  type: LibraryType;
  category: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  metadata: Record<string, unknown>;
  source_url: string | null;
  verified_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  id: string;
  source: "personal" | "library";
  kind: string;
  slug: string | null;
  title: string;
  snippet: string;
  tags: string[];
  category: string | null;
  type: string | null;
  metadata: Record<string, unknown>;
  score: number;
  updated_at: string;
  source_url: string | null;
}

export interface ChatThread {
  id: string;
  user_id: string;
  title: string;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatSource {
  t: "e" | "l" | "w";
  id: string;
  title: string;
  /** External URL for web results, or an in-app path for personal / library items. */
  href?: string;
  slug?: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  sources: ChatSource[];
  created_at: string;
}

export interface FormulaMeta {
  latex: string;
  description?: string;
  variables: { symbol: string; meaning: string; unit?: string }[];
  example: string;
}

export interface ProblemMeta {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  topic?: string;
  difficulty?: "mudah" | "sedang" | "sulit";
  generated?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  topic?: string;
  difficulty?: string;
  answer?: number;
  explanation?: string;
}

export interface QuizAttemptPublic {
  id: string;
  mode: "tryout" | "practice";
  category: string | null;
  status: "in_progress" | "submitted" | "expired";
  score: number | null;
  correct_count: number | null;
  total_count: number;
  started_at: string;
  deadline_at: string;
  submitted_at: string | null;
  duration_seconds: number;
}

export interface QuizResultRow {
  id: string;
  correct: boolean;
  your_answer: number | null;
  answer: number;
}

export interface QuizAttemptPayload {
  attempt?: QuizAttemptPublic;
  questions?: QuizQuestion[];
  answers?: Record<string, number>;
  results?: QuizResultRow[] | null;
  server_now?: string;
  error?: string;
}
