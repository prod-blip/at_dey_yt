import { questions, type Assessment, type Idea, type QuestionId } from "./workbook";

const guidance = {
  interest: {
    Yes: "Do a 30-minute sample of the actual work this week. Record what you’ve enjoyed doing before and name one part you’re still unsure you’d willingly repeat.",
    Unsure: "Spend 30 minutes on a sample of the actual work. Write down which parts you’d willingly repeat and which you put off.",
    No: "Try a 20-minute version that leans on a part you already enjoy. If you still dread the core work, test a different angle or set this idea aside.",
  },
  demand: {
    Yes: "Record the strongest thing someone already did or said that shows demand. Name what you’re still unsure about, then check whether recent reviews and five conversations back up that evidence.",
    Unsure: "Compare two or three products or workarounds people already use. Read recent reviews, then speak with five people who face the problem and look for recurring workarounds or complaints.",
    No: "Narrow the problem or audience to a group you can reach. Compare how that group solves it today, read recent product reviews, and ask five people what they actually did about it.",
  },
  difference: {
    Yes: "Record which existing options you compared and what your audience values about your proposed difference. Name one thing you still need to verify with that audience.",
    Unsure: "Compare three existing options. Identify one specific audience they underserve and write a sentence describing one difference that audience would care about.",
    No: "Pick a narrower audience and compare its current options. Sketch one small way you could serve an overlooked need. If the difference stays vague, revise the idea.",
  },
  sustainability: {
    Yes: "Record evidence from a typical week that you can make the time and afford the resources. Name a constraint you’re still unsure about and test your schedule for one week.",
    Unsure: "Map the time, money, and resources you’d need in a typical week. Block out one realistic work session and try a smaller scope if the schedule feels tight.",
    No: "Pick one deliverable you can make with the hours and resources you already have. Try that smaller scope in a real week before you commit.",
  },
} satisfies Record<QuestionId, Record<Exclude<Assessment["answer"], "">, string>>;

export function getPrompt(question: QuestionId, answer: Assessment["answer"]) {
  const action = guidance[question][answer || "Unsure"];
  const detail = {
    interest: "",
    demand: "When you speak with someone, ask “What did you do the last time you had this problem?”",
    difference: "For an app, compare store listings, recent reviews, and how often each app is updated.",
    sustainability: "",
  }[question];

  return { action, detail };
}

export function makeResearchBrief(idea: Idea, question: QuestionId) {
  const questionText = questions.find(({ id }) => id === question)?.text;
  return [
    "Help me research an idea for a 12-week project.",
    `Idea: ${idea.name.trim()}`,
    `Audience: ${idea.audience.trim() || "[Add the audience]"}`,
    `Problem: ${idea.problem.trim() || "[Add the problem]"}`,
    `Question I’m investigating: ${questionText}`,
    `What I’m uncertain about: ${idea.investigations[question].uncertainty.trim() || "[Add your uncertainty]"}`,
    "",
    "1. Find direct competitors and other ways this audience already solves the problem.",
    "2. Identify recurring complaints or unmet needs, citing recent reviews or relevant discussions.",
    "3. Suggest open-ended questions I should verify with real people. Ask about past behavior, including “What did you do the last time you had this problem?”",
    "4. Provide source links and dates where available. Mark claims you could not verify and distinguish observed evidence from assumptions.",
  ].join("\n");
}
