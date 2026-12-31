import { TeamReview } from "./front";
import { useState } from "react";
import { BookOpen, Users, Settings2, MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/locales";
import copy from "@/messages/operations.json";
import cases from "@/messages/cases.json";
import replays from "@/messages/replays.json";
import "./operations-tour.css";

const roles = [BookOpen, Users, Settings2];
const entry: Record<string, [number, number]> = {
  "": [0, 0],
  product: [0, 1],
  "why-roleplayx": [0, 1],
  "product/scenario-builder": [0, 0],
  "product/ai-personas": [0, 1],
  "product/ai-roleplay": [2, 1],
  "product/behavioral-assessment": [0, 3],
  "product/learning-analytics": [1, 1],
  "product/ai-sales-coach": [1, 2],
  "product/ai-skills-coach": [1, 3],
  "solutions/enterprise": [2, 3],
  "integrations/mcp": [2, 0],
  "trust-security": [2, 0],
  "technical-requirements": [2, 1],
  pricing: [2, 2],
  "experiences/build": [0, 2],
  solutions: [1, 0],
  partners: [1, 2],
  "resources/practice-guide": [1, 3],
  "resources/reports": [1, 1],
};
export function OperationsTour({
  route,
  lang,
}: {
  route: string;
  lang: Locale;
}) {
  const d = copy[lang];
  const start = Object.hasOwn(entry, route) ? entry[route] : undefined;
  const [[role, step], select] = useState(start ?? [0, 0]);
  const scenario = cases.find((c) => c.route === route);
  const key = scenario?.key as keyof typeof replays | undefined;
  const [, headline, description, sample] = d.steps[role][step];
  return (
    <>
      {route === "product/learning-analytics" && (
        <TeamReview lang={lang} detail />
      )}
      {scenario && key && (
        <section className="wrap op-round">
          <div>
            <strong className="lab-tag">
              <MessageCircle size={17} />
              {scenario.locales[lang][0]}
            </strong>
            <h2>{d.pilot}</h2>
            <p>{scenario.locales[lang][2]}</p>
          </div>
          <div className="op-examples">
            <strong>{d.first}</strong>
            <p>{replays[key][lang][0]}</p>
            <strong>{d.second}</strong>
            <p>{d.variants[key]}</p>
            <details>
              <summary>{d.prompt}</summary>
              <strong>
                {d.first} · {d.example}
              </strong>
              <p>{replays[key][lang][1]}</p>
              <strong>
                {d.second} · {d.example}
              </strong>
              <p>{d.responses[key]}</p>
              <p>{d.guide}</p>
            </details>
          </div>
        </section>
      )}
      {start && (
        <section id="operations-tour" className="op-tour">
          <div className="wrap">
            <h2>{d.title}</h2>
            <p>{d.intro}</p>
            <div className="op-roles">
              {d.roles.map((name, i) => {
                const Icon = roles[i];
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={role === i}
                    onClick={() => select([i, 0])}
                  >
                    <Icon size={20} aria-hidden />
                    {name}
                  </button>
                );
              })}
            </div>
            <div className="op-board">
              <div className="op-steps">
                {d.steps[role].map(([label], i) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={i === step}
                    onClick={() => select([role, i])}
                  >
                    <span>0{i + 1}</span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="op-story" aria-live="polite" aria-atomic="true">
                <h3>{headline}</h3>
                <p>{description}</p>
                <aside>
                  <strong>{d.example}</strong>
                  <p>{sample}</p>
                </aside>
                {role !== 0 && <small>{role === 1 ? d.note : d.setup}</small>}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
