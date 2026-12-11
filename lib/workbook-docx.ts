import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, Footer, HeadingLevel, Header,
  Packer, PageNumber, Paragraph, TextRun,
} from "docx";
import { createIdea, getProgress, questions, weekFields, type WorkbookData } from "./workbook";
import { getPrompt } from "./workbook-prompts";

const jobsSource = "https://www.christenseninstitute.org/theory/jobs-to-be-done/";
const testSource = "https://www.strategyzer.com/library/validate-your-ideas-with-the-test-card";

function section(title: string, newPage = true) {
  return new Paragraph({ text: title, heading: HeadingLevel.HEADING_1, pageBreakBefore: newPage });
}

function note(text: string) {
  return new Paragraph({ text, spacing: { after: 160 } });
}

function source(label: string, url: string) {
  return new Paragraph({ spacing: { after: 160 }, children: [
    new TextRun({ text: "Framework reference  ", size: 19 }),
    new ExternalHyperlink({ link: url, children: [new TextRun({ text: label, style: "Hyperlink", size: 19 })] }),
  ] });
}

function writingSpace(prompt: string, value = "", lines = 2) {
  const answers = value.trim() ? value.split(/\r\n?|\n/) : Array<string>(lines).fill("");
  return [
    new Paragraph({ children: [new TextRun({ text: prompt, bold: true })], keepNext: true, spacing: { before: 140, after: 40 } }),
    ...answers.map((line, index) => new Paragraph({
      text: line,
      spacing: { line: 320, after: index === answers.length - 1 ? 100 : 0 },
      border: index === answers.length - 1 ? { bottom: { style: BorderStyle.SINGLE, size: 4, color: "C8C2B6", space: 3 } } : undefined,
    })),
  ];
}

export async function makeWorkbookDocx(title: string, data: WorkbookData) {
  const pages: Paragraph[] = [];
  for (const [index, idea] of data.ideas.entries()) {
    pages.push(
      section(index === 0 ? title : `Explore idea ${idea.id}`, index > 0),
      note("Start with a moment you remember. Type beneath each question or print these pages and write by hand. To compare another idea, copy the first two worksheets."),
      ...writingSpace("What might you try?", idea.name),
      note("Stuck? Think of something you recently pieced together by hand, a question people keep asking you, or a task you keep putting off."),
      ...writingSpace("Who could you speak with about it this week?", idea.audience),
      ...writingSpace("When do they get stuck, and what are they trying to get done?", idea.problem, 3),
      ...writingSpace("What happened last time? Describe their workaround and what you saw.", idea.known, 3),
      source("Jobs to Be Done, Christensen Institute", jobsSource),
      section(`Lock in · Idea ${idea.id}`),
      note(idea.name || "Write the idea you’re considering at the top of this page."),
      note("For each question, choose Yes, Unsure, or No. Underneath, write the observation that led you there. If the evidence is thin, name what you’d like to find out."),
    );
    for (const q of questions) {
      const assessment = idea.assessments[q.id];
      pages.push(...writingSpace(q.text, [assessment.answer || "Yes   /   Unsure   /   No", assessment.evidence || "\n"].join("\n")));
    }
    pages.push(...writingSpace("Which answer, if it changed, would most affect your choice?", questions.find(q => q.id === idea.investigation)?.label));
  }

  const { selected } = getProgress(data);
  const idea = selected ?? createIdea(1);
  const q = questions.find(q => q.id === idea.investigation);
  const draft = q && idea.investigations[q.id];
  const suggestion = q && getPrompt(q.id, idea.assessments[q.id].answer);
  pages.push(
    section("Measure value"),
    ...writingSpace("Which idea will you test first?", selected?.name, 1),
    ...writingSpace("What has to be true for it to work?", draft?.uncertainty),
    note(suggestion ? [suggestion.action, suggestion.detail].filter(Boolean).join(" ") :
      "Choose the smallest test that would change your mind. To check demand, ask someone to walk you through the last time the problem happened. To check your own interest, try a sample of the work."),
    ...writingSpace("How will you test this idea?", draft?.action),
    ...writingSpace("When will you start the test?", draft?.date, 1),
    ...writingSpace("What would people do or say if this helped them?", idea.signal),
    ...writingSpace("How will you judge this test? Describe how you’ll collect evidence.", draft?.judgment),
    ...writingSpace("What result would give you more confidence?", draft?.support),
    ...writingSpace("What result would give you less confidence?", draft?.weaken),
    source("The Test Card, Strategyzer", testSource),
    section("Give it time"),
    note("Set a pace you can keep through an ordinary week. Make the first deliverable small enough to put in someone’s hands."),
    ...writingSpace("The idea I’m committing to", selected?.name),
    ...writingSpace("Start date", idea.commitment.start, 1),
    ...writingSpace("Time I can set aside each week", idea.commitment.time),
    ...writingSpace("The smallest useful thing I’ll finish", idea.commitment.deliverable, 3),
    note(idea.signal ? `The sign I’m watching for: ${idea.signal}` : "Carry the sign you chose on the test page into your weekly log."),
    note("For an app, look for someone returning on their own. For a video resource, listen for a viewer describing how they used it. Record what you shipped in the weekly log."),
  );

  for (let i = 0; i < idea.weeks.length; i += 2) {
    pages.push(section(`Weekly log · Weeks ${i + 1} and ${i + 2}`));
    for (const index of [i, i + 1]) {
      pages.push(new Paragraph({ text: `Week ${index + 1}`, heading: HeadingLevel.HEADING_2 }));
      for (const { key, label } of weekFields) pages.push(...writingSpace(label, idea.weeks[index][key], 3));
    }
  }
  pages.push(section("Week 12 · Make a decision"),
    note("Read back through the responses in your weekly log. Where did people use what you made, return to it, or ask for something different?"),
    ...writingSpace("Continue, change direction, or stop?", idea.review.decision),
    ...writingSpace("Which observations led to that choice?", idea.review.evidence, 6),
    ...writingSpace("What will you do next?", "", 4));
  const document = new Document({
    creator: "Atul Pandey", title,
    styles: {
      default: { document: { run: { font: "Calibri", size: 23, color: "252522" } },
        heading1: { run: { font: "Georgia", size: 42, bold: true, color: "252522" }, paragraph: { keepNext: true, spacing: { after: 180 } } },
        heading2: { run: { font: "Georgia", size: 30, bold: true, color: "705309" }, paragraph: { keepNext: true, spacing: { before: 120, after: 40 } } } },
    },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1152, bottom: 1152, left: 1296, right: 1296 } } },
      headers: { default: new Header({ children: [new Paragraph({ children: [new TextRun({ text: "ATUL PANDEY     /     12-WEEK WORKBOOK", size: 18, color: "705309", bold: true })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], size: 19 })] })] }) },
      children: pages,
    }],
  });
  return Packer.toBlob(document);
}
