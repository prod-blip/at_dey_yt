import { countWeekFields, filled, getProgress, hasComparison, questions, weekFields, type WorkbookData } from "./workbook";

type ReportSection = { title: string; fields: [label: string, value: string][] };

export function makeReport(data: WorkbookData): ReportSection[] {
  const sections: ReportSection[] = data.ideas.filter(hasComparison).map((idea) => ({
    title: `Lock in / Idea ${idea.id}`,
    fields: [
      ["Idea", idea.name],
      ["Audience", idea.audience],
      ["Problem", idea.problem],
      ["What I already know", idea.known],
      ...questions.map(({ id, text }): [string, string] => {
        const { answer, evidence } = idea.assessments[id];
        return [text, [answer || "Unanswered", evidence.trim()].filter(Boolean).join(" · ")];
      }),
    ],
  }));

  const { selected, completeWeeks } = getProgress(data);
  if (!selected) return sections;

  const { name, investigation, investigations, signal, commitment, weeks, review } = selected;
  if (investigation) {
    const question = questions.find(({ id }) => id === investigation);
    const test = investigations[investigation];
    sections.push({
      title: "Measure value",
      fields: [
        ["Chosen idea", name],
        ["Question", question?.text ?? ""],
        ["Answer", selected.assessments[investigation].answer || "Unanswered"],
        ["Uncertainty", test.uncertainty],
        ["Next action", test.action],
        ["Action date", test.date],
        ["How I’ll judge the test", test.judgment ?? ""],
        ["Result that would support the idea", test.support],
        ["Result that would weaken the idea", test.weaken],
      ],
    });
  }

  sections.push({
    title: "Give it time",
    fields: [
      ["Chosen idea", name],
      ["Start date", commitment.start],
      ["Weekly time budget", commitment.time],
      ["Small deliverable", commitment.deliverable],
      ["Signal of value", signal],
      ["Weekly log", `${completeWeeks} of ${weeks.length} weeks complete`],
    ],
  });
  weeks.forEach((week, index) => {
    if (countWeekFields(week)) {
      sections.push({
        title: `Week ${index + 1}`,
        fields: weekFields.map(({ key, label }) => [label, week[key]]),
      });
    }
  });
  if (filled(review.decision) || filled(review.evidence)) {
    sections.push({ title: "Week 12 decision", fields: [["Decision", review.decision], ["Evidence", review.evidence]] });
  }

  return sections;
}

function escapeMarkdown(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replace(/[\\`*_#{}\[\]|!~]/g, "\\$&");
}

export function makeMarkdown(title: string, data: WorkbookData) {
  const sections = makeReport(data);
  if (!sections.length) return `# ${title}\n\nNo ideas entered yet.\n`;
  return [
    `# ${title}`,
    ...sections.flatMap(({ title: heading, fields }) => [
      `## ${heading}`,
      ...fields.map(([label, value]) => `**${label}**\n\n${escapeMarkdown(value.trim()) || "—"}`),
    ]),
    "",
  ].join("\n\n");
}
