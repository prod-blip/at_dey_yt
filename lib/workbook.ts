export const questions = [
  { id: "interest", label: "Interest", text: "Am I genuinely interested in this subject?" },
  { id: "demand", label: "Demand", text: "Is there evidence that people need or want what I’m creating?" },
  { id: "difference", label: "Differentiation", text: "Can I offer something meaningfully different?" },
  { id: "sustainability", label: "Sustainability", text: "Can I realistically sustain this alongside the rest of my life?" },
] as const;

export const steps = ["Lock in", "Measure value", "Give it time"] as const;
export const answers = ["Yes", "Unsure", "No"] as const;
export const decisions = ["Continue", "Change direction", "Stop"] as const;
export const weekFields = [
  { key: "work", label: "What did I do?" },
  { key: "response", label: "What did people do or say in response?" },
  { key: "change", label: "What will I change next week?" },
] as const;

export const maxIdeas = 3;
export const weekCount = 12;
export const shortLimit = 180;
export const noteLimit = 2000;
export const storageKey = "atul-pandey:12-week-workbook";

export type QuestionId = (typeof questions)[number]["id"];
export type Step = 0 | 1 | 2;
export type Assessment = { answer: (typeof answers)[number] | ""; evidence: string };
export type Investigation = {
  judgment?: string;
  uncertainty: string;
  action: string;
  date: string;
  support: string;
  weaken: string;
};
export type Week = Record<(typeof weekFields)[number]["key"], string>;
export type Idea = {
  id: number;
  name: string;
  audience: string;
  problem: string;
  known: string;
  assessments: Record<QuestionId, Assessment>;
  investigation: QuestionId | "";
  investigations: Record<QuestionId, Investigation>;
  signal: string;
  commitment: { start: string; time: string; deliverable: string };
  weeks: Week[];
  review: { decision: (typeof decisions)[number] | ""; evidence: string };
};

export type WorkbookData = {
  version: 1;
  step: Step;
  selectedId: number | null;
  ideas: Idea[];
};

function forEachQuestion<T>(create: () => T) {
  return {
    interest: create(),
    demand: create(),
    difference: create(),
    sustainability: create(),
  };
}

export function createIdea(id: number): Idea {
  return {
    id,
    name: "",
    audience: "",
    problem: "",
    known: "",
    assessments: forEachQuestion<Assessment>(() => ({ answer: "", evidence: "" })),
    investigation: "",
    investigations: forEachQuestion<Investigation>(() => ({
      uncertainty: "", action: "", date: "", support: "", weaken: "",
    })),
    signal: "",
    commitment: { start: "", time: "", deliverable: "" },
    weeks: Array.from({ length: weekCount }, (): Week => ({ work: "", response: "", change: "" })),
    review: { decision: "", evidence: "" },
  };
}

export function createWorkbook(): WorkbookData {
  return { version: 1, step: 0, selectedId: null, ideas: [createIdea(1)] };
}

export function filled(value: string) {
  return value.trim().length > 0;
}

export function hasComparison(idea: Idea) {
  return [idea.name, idea.audience, idea.problem, idea.known].some(filled) ||
    Object.values(idea.assessments).some(({ answer, evidence }) => answer || filled(evidence));
}

export function hasIdeaData(idea: Idea) {
  return hasComparison(idea) || Boolean(idea.investigation) || filled(idea.signal) ||
    Object.values(idea.investigations).some((draft) => Object.values(draft).some(filled)) ||
    Object.values(idea.commitment).some(filled) ||
    idea.weeks.some((week) => countWeekFields(week) > 0) ||
    Object.values(idea.review).some(filled);
}

export function countWeekFields(week: Week) {
  return Object.values(week).filter(filled).length;
}

export function getProgress(data: WorkbookData) {
  const selected = data.ideas.find((idea) => idea.id === data.selectedId && filled(idea.name));
  const compared = data.ideas.filter(hasComparison);
  const comparisonComplete = compared.length > 0 && compared.every((idea) =>
    [idea.name, idea.audience, idea.problem, idea.known].every(filled) &&
    Object.values(idea.assessments).every(({ answer, evidence }) => answer && filled(evidence)),
  );
  const test = selected?.investigation ? selected.investigations[selected.investigation] : undefined;
  const assessment = selected?.investigation ? selected.assessments[selected.investigation] : undefined;
  const testComplete = Boolean(test && selected && [test.uncertainty, test.action, test.date, test.support, test.weaken].every(filled) && filled(selected.signal) &&
    (assessment?.answer !== "Yes" || filled(assessment.evidence)));
  const completeWeeks = selected?.weeks.filter((week) => countWeekFields(week) === weekFields.length).length ?? 0;
  const commitmentComplete = Boolean(selected && Object.values(selected.commitment).every(filled) &&
    filled(selected.signal) && completeWeeks === weekCount && Object.values(selected.review).every(filled));

  return { selected, completeWeeks, completed: [comparisonComplete, testComplete, commitmentComplete] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasFields(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  return isRecord(value) && Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key));
}

function isText(value: unknown, limit = noteLimit): value is string {
  return typeof value === "string" && value.length <= limit;
}

function isDate(value: unknown) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^(?!0000)\d{4}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isIdea(value: unknown): value is Idea {
  if (!isRecord(value)) return false;
  const { id, name, audience, problem, known, assessments, investigation, investigations, signal, commitment, weeks, review } = value;
  if (
    typeof id !== "number" || !Number.isInteger(id) || id < 1 || id > maxIdeas ||
    !isText(name, shortLimit) || !isText(audience, shortLimit) || !isText(problem) || !isText(known) ||
    !hasFields(assessments, questions.map(({ id }) => id)) ||
    !hasFields(investigations, questions.map(({ id }) => id)) ||
    !(investigation === "" || questions.some((question) => question.id === investigation)) ||
    !isText(signal) || !hasFields(commitment, ["start", "time", "deliverable"]) || !isDate(commitment.start) ||
    !isText(commitment.time, shortLimit) || !isText(commitment.deliverable) ||
    !hasFields(review, ["decision", "evidence"]) || !(review.decision === "" || decisions.some((decision) => decision === review.decision)) ||
    !isText(review.evidence) || !Array.isArray(weeks) || weeks.length !== weekCount
  ) return false;

  return questions.every(({ id: key }) => {
    const assessment = assessments[key];
    const savedDraft = investigations[key];
    if (!isRecord(savedDraft)) return false;
    const { judgment, ...draft } = savedDraft;
    if (judgment !== undefined && !isText(judgment)) return false;
    return hasFields(assessment, ["answer", "evidence"]) && isText(assessment.evidence) &&
      (assessment.answer === "" || answers.some((answer) => answer === assessment.answer)) &&
      hasFields(draft, ["uncertainty", "action", "date", "support", "weaken"]) && isText(draft.uncertainty) && isText(draft.action) &&
      isDate(draft.date) && isText(draft.support) && isText(draft.weaken);
  }) && weeks.every((week) => hasFields(week, weekFields.map(({ key }) => key)) &&
    weekFields.every(({ key }) => isText(week[key])));
}

export function parseBackup(text: string): WorkbookData | null {
  try {
    const data: unknown = JSON.parse(text);
    if (!isRecord(data)) return null;
    const { version, step, selectedId, ideas } = data;
    if (
      version !== 1 || (step !== 0 && step !== 1 && step !== 2) ||
      !Array.isArray(ideas) || ideas.length < 1 || ideas.length > maxIdeas || !ideas.every(isIdea) ||
      new Set(ideas.map(({ id }) => id)).size !== ideas.length ||
      !(selectedId === null || (typeof selectedId === "number" && ideas.some(({ id }) => id === selectedId)))
    ) return null;

    return { version, step, selectedId, ideas };
  } catch {
    return null;
  }
}
