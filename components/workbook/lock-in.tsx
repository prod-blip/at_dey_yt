import { Plus, Trash2 } from "lucide-react";
import { answers, filled, maxIdeas, questions, type Idea, type QuestionId, type Assessment } from "@/lib/workbook";
import { Field } from "./fields";

type Props = {
  ideas: Idea[];
  onUpdate: (idea: Idea) => void;
  onAdd: () => void;
  onRemove: (idea: Idea) => void;
};

function IdeaCard({ idea, onUpdate, onRemove }: {
  idea: Idea;
  onUpdate: Props["onUpdate"];
  onRemove?: () => void;
}) {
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
        <Field id={`idea-${idea.id}-name`} label="Idea name" value={idea.name} onChange={(name) => onUpdate({ ...idea, name })} />
        <Field id={`idea-${idea.id}-audience`} label="Who is it for?" value={idea.audience} onChange={(audience) => onUpdate({ ...idea, audience })} />
        <Field id={`idea-${idea.id}-problem`} label="What problem does it address?" multiline compact value={idea.problem} onChange={(problem) => onUpdate({ ...idea, problem })} />
        <Field id={`idea-${idea.id}-known`} label="What do you already know?" multiline compact value={idea.known} onChange={(known) => onUpdate({ ...idea, known })} />
      </div>
      <div className="assessments">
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
      </div>
    </article>
  );
}

export function LockIn({ ideas, onUpdate, onAdd, onRemove }: Props) {
  return (
    <div className="idea-grid">
      {ideas.map((idea) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          onUpdate={onUpdate}
          onRemove={ideas.length > 1 ? () => onRemove(idea) : undefined}
        />
      ))}
      {ideas.length < maxIdeas && (
        <div className="add-idea">
          <button type="button" className="button button-outline" onClick={onAdd}><Plus size={19} aria-hidden="true" /> Add another idea</button>
          <p>{maxIdeas - ideas.length} more {ideas.length === maxIdeas - 1 ? "idea" : "ideas"} to compare</p>
        </div>
      )}
    </div>
  );
}
