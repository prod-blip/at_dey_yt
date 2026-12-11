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
    <div className="measure-layout paper-panel field-stack">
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
                aria-describedby="question-draft-help"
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
              <p className="field-hint" id="question-draft-help">Each question keeps its own test plan. Switch back to see your answers. The sign of value is shared across this idea’s tests.</p>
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
            <Field id="uncertainty" label="What are you still unsure about?" hint="Finish this thought in your own words. This idea only works if…" value={draft.uncertainty} onChange={(uncertainty) => updateInvestigation(question.id, { uncertainty })} multiline compact />
            <div className="brief-action">
              <button type="button" className="button button-outline" onClick={() => onCopy(makeResearchBrief(selected, question.id))}>
                <Copy size={17} aria-hidden="true" /> Copy AI research brief
              </button>
              <details className="brief-help">
                <summary>How does it work?</summary>
                <ol>
                  <li>Click <strong>Copy AI research brief</strong>. This copies a prompt about your idea, its audience, and the question you want to investigate.</li>
                  <li>Paste it into ChatGPT or another AI tool. Review it, fill in any missing details, then send it.</li>
                  <li>The prompt asks for competing products, common complaints, sources, and questions to ask real people. Use what you learn to choose your next action below.</li>
                </ol>
              </details>
            </div>
            <div className="test-fields">
              <Field id="next-action" label="How will you test this idea?" value={draft.action} onChange={(action) => updateInvestigation(question.id, { action })} multiline compact />
              <Field id="action-date" label="When will you start the test?" type="date" value={draft.date} onChange={(date) => updateInvestigation(question.id, { date })} />
            </div>
          </>
        )}
        {selected && (
          <Field
            id="value-signal"
            label="What would people do or say if this helped them?"
            hint="Pick one sign you can watch for across the 12 weeks. For example, someone uses your checklist again without a reminder."
            value={selected.signal}
            onChange={(signal) => onUpdate({ ...selected, signal })}
            multiline
            compact
          />
        )}
        {question && draft && (
          <div className="test-outcomes field-stack">
            <Field
              id="test-judgment"
              label="How will you judge this test?"
              hint="Optional. Describe how you’ll collect evidence, such as checking a shared sheet a week later. Then record which results would change your confidence."
              value={draft.judgment ?? ""}
              onChange={(judgment) => updateInvestigation(question.id, { judgment })}
              multiline
            />
            <div className="field-row">
              <Field id="support-result" label="What result would give you more confidence?" value={draft.support} onChange={(support) => updateInvestigation(question.id, { support })} multiline compact />
              <Field id="weaken-result" label="What result would give you less confidence?" value={draft.weaken} onChange={(weaken) => updateInvestigation(question.id, { weaken })} multiline compact />
            </div>
          </div>
        )}
    </div>
  );
}
