import { useState } from "react";
import { Lightbulb, Plus, RefreshCw } from "lucide-react";

const prompts = [
  "What’s one thing that went well today, and why?",
  "What helped you stay focused today?",
  "What would make tomorrow’s work easier?",
  "What did you learn from today’s biggest challenge?",
  "Which task took more time than you expected?",
  "What’s one small change you want to try next time?",
  "When did you feel most productive today?",
];

export default function Reflection({ onInsert, disabled }) {
  const [index, setIndex] = useState(() => new Date().getDay());
  return (
    <section className="panel reflection">
      <div className="row-between">
        <h2 className="with-icon">
          <Lightbulb />
          Reflection prompt
        </h2>
        <button
          className="icon-button"
          aria-label="Next reflection prompt"
          onClick={() => setIndex((index + 1) % prompts.length)}
        >
          <RefreshCw />
        </button>
      </div>
      <p aria-live="polite">{prompts[index]}</p>
      <button
        className="link"
        disabled={disabled}
        onClick={() => onInsert(prompts[index])}
      >
        <Plus />
        Add to note
      </button>
    </section>
  );
}
