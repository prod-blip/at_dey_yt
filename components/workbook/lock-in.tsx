import { Plus, Trash2 } from "lucide-react";
import { answers, filled, hasIdeaData, maxIdeas, questions, type Idea, type QuestionId, type Assessment } from "@/lib/workbook";
import { Field } from "./fields";

type Props = {
  ideas: Idea[];
  onUpdate: (idea: Idea) => void;
  onAdd: () => void;
  onTest: (idea: Idea) => void;
  onRemove: (idea: Idea) => void;
};

function IdeaCard({ idea, onUpdate, onRemove, onTest }: {
  idea: Idea;
  onUpdate: Props["onUpdate"];
  onRemove?: () => void;
  onTest: Props["onTest"];
}) {
  const started = hasIdeaData(idea);
  const assessed = Object.values(idea.assessments).filter(({ answer, evidence }) => answer && filled(evidence)).length;

  function setAssessment(question: QuestionId, change: Partial<Assessment>) {
    onUpdate({
      ...idea,
      assessments: { ...idea.assessments, [question]: { ...idea.assessments[question], ...change } },
    });
  }

  return (
    <article className="idea-card" aria-labelledby={`idea-${idea.id}-heading`}>
      <div className="idea-card-header">
        <div>
          <h3 id={`idea-${idea.id}-heading`}>Idea {idea.id}</h3>
          <p>{assessed} of {questions.length} questions with evidence</p>
        </div>
        {onRemove && (
          <button type="button" className="icon-button" aria-label={`Remove idea ${idea.id}`} onClick={onRemove}>
            <Trash2 size={17} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="idea-basics field-stack">
        <Field id={`idea-${idea.id}-name`} label="What might you try?" value={idea.name} onChange={(name) => onUpdate({ ...idea, name })} />
        <details className="idea-starter">
          <summary>Need a starting point?</summary>
          <p>Think of the last time you did something twice, cobbled together a workaround, or helped someone who was stuck. What small thing could make that moment easier?</p>
          <p><strong>Example</strong> · After a meeting, I copied the same decisions into three places. I could try one shared decision sheet at the next meeting.</p>
        </details>
        {started && <>
          <Field id={`idea-${idea.id}-audience`} label="Who would use it?" hint="Picture one person you could speak with this week." value={idea.audience} onChange={(audience) => onUpdate({ ...idea, audience })} />
          <Field id={`idea-${idea.id}-problem`} label="When do they get stuck?" hint="Describe the moment and what they’re trying to get done." multiline compact value={idea.problem} onChange={(problem) => onUpdate({ ...idea, problem })} />
          <Field id={`idea-${idea.id}-known`} label="What have you seen them do already?" hint="Recall the last time. What did they try? If you only have a hunch, write what you still need to find out." multiline compact value={idea.known} onChange={(known) => onUpdate({ ...idea, known })} />
          {filled(idea.name) && <button type="button" className="button button-outline" onClick={() => onTest(idea)}>Plan a test for this idea</button>}
        </>}
      </div>
      {started && <div className="assessments">
        {questions.map((question) => {
          const assessment = idea.assessments[question.id];
          const id = `idea-${idea.id}-${question.id}`;
          const status = !assessment.answer ? "Unanswered" : !filled(assessment.evidence) ? "Evidence needed" : "";
          return (
            <div className="assessment" key={question.id}>
              <fieldset className="answer-field" aria-describedby={status ? `${id}-status` : undefined}>
                <legend>{question.text}</legend>
                {status && <span className="answer-status" id={`${id}-status`}>{status}</span>}
                <div className="choice-group">
                  {answers.map((answer) => (
                    <label className="choice" key={answer}>
                      <input type="radio" name={id} value={answer} checked={assessment.answer === answer} onChange={() => setAssessment(question.id, { answer })} />
                      {answer}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field
                id={`${id}-evidence`}
                label="One piece of evidence"
                value={assessment.evidence}
                onChange={(evidence) => setAssessment(question.id, { evidence })}
                multiline
                compact
              />
            </div>
          );
        })}
      </div>}
    </article>
  );
}

export function LockIn({ ideas, onUpdate, onAdd, onRemove, onTest }: Props) {
  return (
    <div className="idea-grid">
      {ideas.map((idea) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          onUpdate={onUpdate}
          onTest={onTest}
          onRemove={ideas.length > 1 ? () => onRemove(idea) : undefined}
        />
      ))}
      {ideas.length < maxIdeas && (
        <div className="add-idea">
          <button type="button" className="button button-outline" onClick={onAdd}><Plus size={19} aria-hidden="true" /> Add another idea</button>
          <p>Only if you’re choosing between projects.</p>
        </div>
      )}
    </div>
  );
}
