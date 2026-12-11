import { ArrowLeft, Copy } from "lucide-react";
import {
  filled,
  questions,
  type Idea,
  type Investigation,
  type QuestionId,
} from "@/lib/workbook";
import { getPrompt, makeResearchBrief } from "@/lib/workbook-prompts";
import { Field } from "./fields";

export function MeasureValue({ ideas, selected, onSelect, onUpdate, onCopy, onBack }: {
  ideas: Idea[];
  selected?: Idea;
  onSelect: (id: number | null) => void;
  onUpdate: (idea: Idea) => void;
  onCopy: (brief: string) => void;
  onBack: () => void;
}) {
  const named = ideas.filter((idea) => filled(idea.name));

  function updateInvestigation(question: QuestionId, changes: Partial<Investigation>) {
    if (!selected) return;
    onUpdate({
      ...selected,
      investigations: {
        ...selected.investigations,
        [question]: { ...selected.investigations[question], ...changes },
      },
    });
  }

  const question = selected && questions.find(({ id }) => id === selected.investigation);
  const assessment = selected && question ? selected.assessments[question.id] : undefined;
  const draft = selected && question ? selected.investigations[question.id] : undefined;
  const prompt = question && assessment ? getPrompt(question.id, assessment.answer) : undefined;

  return (
    <div className="measure-layout">
      <div className="paper-panel field-stack">
        {named.length ? (
          <div className="field-row">
            <div className="field">
              <label htmlFor="selected-idea">Idea to pursue</label>
              <select id="selected-idea" value={selected?.id ?? ""} onChange={(event) => onSelect(event.target.value ? Number(event.target.value) : null)}>
                <option value="">Choose an idea</option>
                {named.map((idea) => <option key={idea.id} value={idea.id}>Idea {idea.id} · {idea.name.trim()}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="question-to-test">Question to investigate</label>
              <select
                id="question-to-test"
                value={selected?.investigation ?? ""}
                disabled={!selected}
                onChange={(event) => {
                  if (selected) onUpdate({ ...selected, investigation: event.target.value as Idea["investigation"] });
                }}
              >
                <option value="">Choose a question</option>
                {selected && questions.map(({ id, label }) => (
                  <option key={id} value={id}>{label} · {selected.assessments[id].answer || "Unanswered"}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="empty-panel">
            <h3>Start with an idea</h3>
            <p>Give an idea a name in Lock in so you can choose it here.</p>
            <button className="button button-outline" type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Go to Lock in</button>
          </div>
        )}

        {selected && question && assessment && draft && prompt && (
          <>
            <aside className="test-prompt" aria-labelledby="test-prompt-title">
              <p className="prompt-context">{question.label} <span aria-hidden="true">·</span> {assessment.answer || "Unanswered"}</p>
              <h3 id="test-prompt-title">Try this week</h3>
              <p>{prompt.action}</p>
              {prompt.detail && <p>{prompt.detail}</p>}
            </aside>
            {assessment.answer === "Yes" && (
              <Field
                id="yes-evidence"
                label="What evidence supports your Yes?"
                hint="This also updates the evidence for this question in Lock in."
                value={assessment.evidence}
                onChange={(evidence) => onUpdate({
                  ...selected,
                  assessments: { ...selected.assessments, [question.id]: { ...assessment, evidence } },
                })}
                multiline
                compact
              />
            )}
            <Field id="uncertainty" label="What are you still unsure about?" value={draft.uncertainty} onChange={(uncertainty) => updateInvestigation(question.id, { uncertainty })} multiline compact />
            <div className="brief-action">
              <button type="button" className="button button-outline" onClick={() => onCopy(makeResearchBrief(selected, question.id))}>
                <Copy size={17} aria-hidden="true" /> Copy AI research brief
              </button>
              <p>Paste it into an AI tool you use.</p>
            </div>
            <div className="test-fields">
              <Field id="next-action" label="What will you do next?" value={draft.action} onChange={(action) => updateInvestigation(question.id, { action })} multiline compact />
              <Field id="action-date" label="When will you do it?" type="date" value={draft.date} onChange={(date) => updateInvestigation(question.id, { date })} />
            </div>
            <div className="field-row">
              <Field id="support-result" label="What result would support the idea?" value={draft.support} onChange={(support) => updateInvestigation(question.id, { support })} multiline compact />
              <Field id="weaken-result" label="What result would weaken the idea?" value={draft.weaken} onChange={(weaken) => updateInvestigation(question.id, { weaken })} multiline compact />
            </div>
          </>
        )}
      </div>
      {selected && (
        <div className="signal-panel paper-panel">
          <h3>Choose one signal of value</h3>
          <Field
            id="value-signal"
            label="What will people do or say if it’s useful?"
            hint="For an app, watch for people returning without a reminder. For a YouTube channel, listen for viewers describing how they used a resource."
            value={selected.signal}
            onChange={(signal) => onUpdate({ ...selected, signal })}
            multiline
          />
          <p className="panel-note">Track activity, such as features shipped or videos published, in the weekly log.</p>
        </div>
      )}
    </div>
  );
}
