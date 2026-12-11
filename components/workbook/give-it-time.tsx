import { useState } from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { countWeekFields, decisions, filled, weekCount, weekFields, type Idea } from "@/lib/workbook";
import { Field } from "./fields";

const weekDateFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

function weekDate(start: string, index: number) {
  if (!start) return "";
  const date = new Date(start + "T00:00:00Z");
  if (!Number.isFinite(date.valueOf())) return "";
  date.setUTCDate(date.getUTCDate() + index * 7);
  return weekDateFormat.format(date);
}

export function GiveItTime({ idea, onUpdate, onBack, completeWeeks }: {
  idea?: Idea;
  onUpdate: (idea: Idea) => void;
  onBack: () => void;
  completeWeeks: number;
}) {
  const [firstIncomplete] = useState(() => idea?.weeks.findIndex((week) => countWeekFields(week) < weekFields.length));
  if (!idea) {
    return (
      <div className="paper-panel empty-panel">
        <h3>Choose the idea you’ll commit to</h3>
        <p>Pick a named idea in Measure value to start your plan.</p>
        <button className="button button-outline" type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Go to Measure value</button>
      </div>
    );
  }

  return (
    <div className="commitment-layout">
      <section className="paper-panel field-stack" aria-labelledby="commitment-title">
        <div>
          <h3 id="commitment-title">Your 12-week commitment</h3>
          <p className="commitment-idea">{idea.name}</p>
        </div>
        <div className="field-row">
          <Field id="start-date" label="Start date" type="date" value={idea.commitment.start} onChange={(start) => onUpdate({ ...idea, commitment: { ...idea.commitment, start } })} />
          <Field id="weekly-budget" label="Weekly time budget" hint="Include a unit, such as hours per week." value={idea.commitment.time} onChange={(time) => onUpdate({ ...idea, commitment: { ...idea.commitment, time } })} />
        </div>
        <Field id="deliverable" label="What small deliverable will you finish?" value={idea.commitment.deliverable} onChange={(deliverable) => onUpdate({ ...idea, commitment: { ...idea.commitment, deliverable } })} multiline compact />
        <div className="signal-summary">
          <div>
            <p className="field-label">Signal of value</p>
            <p>{filled(idea.signal) ? idea.signal : "Choose a signal in Measure value."}</p>
          </div>
          <button type="button" className="text-button" onClick={onBack}>{filled(idea.signal) ? "Edit signal" : "Choose a signal"}</button>
        </div>
      </section>
      <section className="weekly-log" aria-labelledby="weekly-title">
        <div className="weekly-header">
          <h3 id="weekly-title">Weekly log</h3>
          <p>{completeWeeks} of {weekCount} weeks complete</p>
        </div>
        {idea.weeks.map((week, index) => {
          const number = index + 1;
          const count = countWeekFields(week);
          const date = weekDate(idea.commitment.start, index);
          return (
            <details className="week" key={number} name="weekly-log" open={index === firstIncomplete}>
              <summary>
                <span>Week {number}{date && <small>{date}</small>}</span>
                <span className="week-status">{count === weekFields.length ? "Complete" : `${count}/${weekFields.length} filled`}</span>
                <ChevronDown size={18} className="week-chevron" aria-hidden="true" />
              </summary>
              <div className="week-fields field-stack">
                {weekFields.map(({ key, label }) => (
                  <Field
                    key={key}
                    id={`week-${number}-${key}`}
                    label={label}
                    value={week[key]}
                    onChange={(value) => onUpdate({
                      ...idea,
                      weeks: idea.weeks.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry),
                    })}
                    multiline
                    compact
                  />
                ))}
                {number === weekCount && (
                  <div className="review">
                    <h4>Decide what comes next</h4>
                    <div className="field-stack">
                      <div className="field">
                        <label htmlFor="week-12-decision">Your decision</label>
                        <select id="week-12-decision" value={idea.review.decision} onChange={(event) => onUpdate({ ...idea, review: { ...idea.review, decision: event.target.value as Idea["review"]["decision"] } })}>
                          <option value="">Choose at week 12</option>
                          {decisions.map((decision) => <option key={decision} value={decision}>{decision}</option>)}
                        </select>
                      </div>
                      <Field id="week-12-evidence" label="What evidence led to that choice?" value={idea.review.evidence} onChange={(evidence) => onUpdate({ ...idea, review: { ...idea.review, evidence } })} multiline />
                    </div>
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}
