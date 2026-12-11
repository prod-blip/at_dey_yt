"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, CircleAlert, Download, FileJson, HardDrive,
  Printer, Trash2, Upload,
} from "lucide-react";
import {
  createIdea, createWorkbook, filled, getProgress, hasIdeaData, maxIdeas, parseBackup, steps,
  storageKey, type Idea, type Step, type WorkbookData,
} from "@/lib/workbook";
import { makeMarkdown, makeReport } from "@/lib/workbook-report";
import { LockIn } from "./lock-in";
import { MeasureValue } from "./measure-value";
import { GiveItTime } from "./give-it-time";

const instructions = [
  "A rough sentence is enough. You can refine it as you go.",
  "Pick the question whose answer could change your decision. Test it this week.",
  "Commit to a small deliverable and record what happens each week.",
];

const storageLabels = {
  loading: "Checking for saved progress…",
  ready: "Progress saves on this browser.",
  saved: "Progress saved on this browser.",
  unavailable: "Browser storage is unavailable. Export a backup before closing this tab.",
  invalid: "Saved progress couldn’t be read. You can import a JSON backup.",
};

type StorageState = keyof typeof storageLabels;
type Confirmation = { type: "clear" } | { type: "import"; data: WorkbookData } | { type: "remove"; idea: Idea };

function downloadFile(filename: string, content: string | Blob, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function PrintReport({ data, title }: { data: WorkbookData; title: string }) {
  const sections = makeReport(data);
  return (
    <section className="print-report">
      <p>Atul Pandey · 12-week workbook</p>
      <h1>{title}</h1>
      {sections.length === 0 && <p>No ideas entered yet.</p>}
      {sections.map((section) => (
        <section className="print-section" key={section.title}>
          <h2>{section.title}</h2>
          <dl>
            {section.fields.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value.trim() || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </section>
  );
}

export function Workbook({ title }: { title: string }) {
  const [data, setData] = useState(createWorkbook);
  const latest = useRef(data);
  const [storage, setStorage] = useState<StorageState>("loading");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const [manualBrief, setManualBrief] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusStep = useRef(false);
  const toolsMenu = useRef<HTMLDetailsElement>(null);
  const toolsSummary = useRef<HTMLElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const manualText = useRef<HTMLTextAreaElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) {
        setStorage("ready");
        return;
      }
      const restored = parseBackup(saved);
      if (!restored) {
        setStorage("invalid");
        return;
      }
      latest.current = restored;
      setData(restored);
      setStorage("saved");
    } catch {
      setStorage("unavailable");
    }
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (focusStep.current) {
      focusStep.current = false;
      heading.current?.focus();
    }
  }, [data.step]);

  useEffect(() => {
    if (confirm || manualBrief) {
      if (!dialog.current?.open) dialog.current?.showModal();
      if (manualBrief) manualText.current?.select();
    } else {
      dialog.current?.close();
    }
  }, [confirm, manualBrief]);

  function inform(message: string) {
    window.clearTimeout(toastTimer.current);
    setNotice(message);
    toastTimer.current = window.setTimeout(() => setNotice(""), 6500);
  }

  function save(next: WorkbookData, clear = false) {
    latest.current = next;
    setData(next);
    try {
      if (clear) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, JSON.stringify(next));
      setStorage(clear ? "ready" : "saved");
    } catch {
      setStorage("unavailable");
    }
  }

  function goTo(step: Step) {
    if (step === latest.current.step) return;
    focusStep.current = true;
    save({ ...latest.current, step });
  }

  function updateIdea(next: Idea) {
    save({ ...latest.current, ideas: latest.current.ideas.map((idea) => idea.id === next.id ? next : idea) });
  }

  function addIdea() {
    const workbook = latest.current;
    const id = Array.from({ length: maxIdeas }, (_, index) => index + 1)
      .find((number) => !workbook.ideas.some((idea) => idea.id === number));
    if (id === undefined) return;
    save({ ...workbook, ideas: [...workbook.ideas, createIdea(id)].sort((a, b) => a.id - b.id) });
    window.requestAnimationFrame(() => document.getElementById(`idea-${id}-name`)?.focus());
  }

  function removeIdea(idea: Idea) {
    const workbook = latest.current;
    if (workbook.ideas.length <= 1) return;
    save({
      ...workbook,
      selectedId: workbook.selectedId === idea.id ? null : workbook.selectedId,
      ideas: workbook.ideas.filter(({ id }) => id !== idea.id),
    });
    window.requestAnimationFrame(() => heading.current?.focus());
    inform(`Idea ${idea.id} removed.`);
  }

  function closeMenu(restoreFocus = true) {
    if (toolsMenu.current) toolsMenu.current.open = false;
    if (restoreFocus) toolsSummary.current?.focus();
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const imported = file.size <= 2_000_000 ? parseBackup(await file.text()) : null;
      if (!imported) {
        inform("That file isn’t a valid workbook backup. Choose a JSON backup exported from this workbook.");
        return;
      }
      if (latest.current.ideas.some(hasIdeaData) || storage === "invalid") {
        setConfirm({ type: "import", data: imported });
      } else {
        save(imported);
        inform("Workbook backup imported.");
      }
    } catch {
      inform("The file couldn’t be read. Try choosing the backup again.");
    }
  }

  async function copyResearchBrief(brief: string) {
    try {
      await navigator.clipboard.writeText(brief);
      inform("AI research brief copied.");
    } catch {
      setManualBrief(brief);
    }
  }

  async function exportWord() {
    const snapshot = latest.current;
    closeMenu();
    try {
      const { makeWorkbookDocx } = await import("@/lib/workbook-docx");
      const blob = await makeWorkbookDocx(title, snapshot);
      downloadFile("my-12-week-workbook.docx", blob, blob.type);
      inform("Word workbook downloaded.");
    } catch {
      inform("The Word download failed. Try again or use the blank Word workbook at the top of the page.");
    }
  }

  function exportMarkdown() {
    downloadFile("12-week-plan.md", makeMarkdown(title, latest.current), "text/markdown;charset=utf-8");
    closeMenu();
    inform("Markdown plan downloaded.");
  }

  function exportBackup() {
    downloadFile("12-week-workbook-backup.json", JSON.stringify(latest.current, null, 2), "application/json");
    closeMenu();
    inform("JSON backup downloaded.");
  }

  function applyConfirmation() {
    if (!confirm) return;
    if (confirm.type === "import") {
      save(confirm.data);
      inform("Workbook backup imported.");
    } else if (confirm.type === "remove") {
      removeIdea(confirm.idea);
    } else {
      save(createWorkbook(), true);
      inform("Workbook cleared.");
    }
    setConfirm(null);
  }

  function dismissDialog() {
    setConfirm(null);
    setManualBrief("");
  }

  const { completed, selected, completeWeeks } = getProgress(data);
  const completedCount = completed.filter(Boolean).length;
  const active = data.step;
  const storageIssue = storage === "unavailable" || storage === "invalid";
  const dialogTitle = manualBrief ? "Copy your research brief" : confirm?.type === "import"
    ? "Replace this workbook?" : confirm?.type === "remove" ? `Remove idea ${confirm.idea.id}?` : "Clear your answers?";

  return (
    <>
      <div className="site-width workbook">
        <div className="workbook-tools">
          <p className={storageIssue ? "save-state save-issue" : "save-state"} role="status">
            {storageIssue ? <CircleAlert size={17} aria-hidden="true" /> : storage === "saved"
              ? <Check size={17} aria-hidden="true" /> : <HardDrive size={17} aria-hidden="true" />}
            {storageLabels[storage]}
          </p>
          <details className="tools-menu" ref={toolsMenu} onKeyDown={(event) => {
            if (event.key === "Escape") closeMenu();
          }}>
            <summary ref={toolsSummary}>Export &amp; backup <ChevronDown size={17} aria-hidden="true" /></summary>
            <div className="tools-menu-items">
              <button type="button" onClick={exportWord}><Download size={17} aria-hidden="true" /> Download Word workbook</button>
              <button type="button" onClick={exportMarkdown}><Download size={17} aria-hidden="true" /> Download Markdown plan</button>
              <button type="button" onClick={exportBackup}><FileJson size={17} aria-hidden="true" /> Download JSON backup</button>
              <button type="button" onClick={() => {
                closeMenu();
                fileInput.current?.click();
              }}><Upload size={17} aria-hidden="true" /> Import JSON backup</button>
              <button type="button" onClick={() => { closeMenu(); window.print(); }}><Printer size={17} aria-hidden="true" /> Print or save PDF</button>
              <button type="button" className="clear-action" onClick={() => { closeMenu(); setConfirm({ type: "clear" }); }}>
                <Trash2 size={17} aria-hidden="true" /> Clear workbook
              </button>
            </div>
          </details>
          <input ref={fileInput} type="file" accept=".json,application/json" aria-label="Choose a JSON workbook backup" hidden onChange={importFile} />
        </div>

        <nav className="steps-nav" aria-label="Workbook steps">
          <ol>
            {steps.map((step, index) => (
              <li key={step}>
                <button type="button" aria-current={index === active ? "step" : undefined} onClick={() => goTo(index as Step)}>
                  <span className="step-number" aria-hidden="true">{completed[index] ? <Check size={17} /> : index + 1}</span>
                  <span className="step-label">
                    <span>{step}</span>
                    <small>{completed[index] ? "Complete" : index === active ? "Current step" : "Incomplete"}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="step-section" key={active}>
          <div className="section-heading">
            <div>
              <h2 tabIndex={-1} ref={heading}>{steps[active]}</h2>
              <p>{instructions[active]}</p>
            </div>
            <p className="completion">{completedCount} of {steps.length} steps complete</p>
          </div>

          {active === 0 && <LockIn ideas={data.ideas} onUpdate={updateIdea} onAdd={addIdea} onTest={(idea) => {
            focusStep.current = true;
            save({ ...latest.current, selectedId: idea.id, step: 1 });
          }} onRemove={(idea) => {
            if (hasIdeaData(idea)) setConfirm({ type: "remove", idea });
            else removeIdea(idea);
          }} />}
          {active === 1 && <MeasureValue ideas={data.ideas} selected={selected} onSelect={(selectedId) => save({ ...latest.current, selectedId })} onUpdate={updateIdea} onCopy={copyResearchBrief} onBack={() => goTo(0)} />}
          {active === 2 && <GiveItTime key={selected?.id} idea={selected} onUpdate={updateIdea} onBack={() => goTo(1)} completeWeeks={completeWeeks} />}

          <div className="step-actions">
            {active > 0 && (
              <button type="button" className="button button-outline" onClick={() => goTo((active - 1) as Step)}>
                <ArrowLeft size={18} aria-hidden="true" /> {steps[active - 1]}
              </button>
            )}
            {active < 2 ? (
              <button type="button" className="button button-yellow" onClick={() => goTo((active + 1) as Step)}>
                {steps[active + 1]} <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="button button-yellow" onClick={exportWord}>
                <Download size={18} aria-hidden="true" /> Download Word workbook
              </button>
            )}
          </div>
        </div>
        <div className="toast-region" role="status" aria-atomic="true">{notice && <p>{notice}</p>}</div>

        <dialog className="workbook-dialog" ref={dialog} aria-labelledby="dialog-title" aria-describedby="dialog-detail" onCancel={dismissDialog}>
          <h2 id="dialog-title">{dialogTitle}</h2>
          {manualBrief ? (
            <>
              <p id="dialog-detail">Select and copy this text, then paste it into your AI tool.</p>
              <textarea readOnly aria-label="AI research brief" value={manualBrief} ref={manualText} rows={9} />
              <button type="button" className="button button-outline" onClick={dismissDialog}>Close</button>
            </>
          ) : (
            <>
              <p id="dialog-detail">{confirm?.type === "import"
                ? "The imported backup will replace the answers and weekly notes in this workbook."
                : confirm?.type === "remove"
                  ? "This will delete the answers, tests, and notes for this idea."
                  : "This will delete your ideas, plans, and weekly notes from this browser."}</p>
              <div className="dialog-actions">
                <button type="button" className="button button-outline" onClick={dismissDialog} autoFocus>Cancel</button>
                <button type="button" className="button button-yellow" onClick={applyConfirmation}>
                  {confirm?.type === "import" ? "Replace workbook" : confirm?.type === "remove" ? "Remove idea" : "Clear workbook"}
                </button>
              </div>
            </>
          )}
        </dialog>
      </div>
      <PrintReport data={data} title={title} />
    </>
  );
}
