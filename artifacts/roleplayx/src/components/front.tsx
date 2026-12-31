import { useState } from "react";
import {
  ArrowRight,
  ArrowDown,
  AudioLines,
  RotateCcw,
  Users,
  ChartColumn,
  Layers,
} from "lucide-react";
import { TrackedLink } from "./integrations";
import { prefix, type Locale } from "@/lib/locales";
import { appLink, clientEnv } from "@/lib/config";
import copy from "@/messages/front.json";
import "./front.css";

export function Front({ lang = "en" }: { lang?: Locale }) {
  const d = copy[lang],
    base = prefix(lang);
  const [answer, reply] = useState<number | null>(null);
  return (
    <>
      <section className="rx-intro">
        <div className="wrap rx-columns">
          <div>
            <div className="rx-label">
              <AudioLines size={20} />
              {d.label}
            </div>
            <h1>
              {d.headline} <span>{d.accent}</span>
            </h1>
            <p>{d.lead}</p>
            <div className="cta-row">
              <TrackedLink
                eventId={lang === "en" ? "hero-roleplay" : "local-catalog"}
                href={
                  (lang === "en" &&
                    appLink(clientEnv("ROLEPLAYX_GENERAL_TRY_PATH"))) ||
                  base + "/experiences/"
                }
              >
                {d.try}
                <ArrowRight size={17} />
              </TrackedLink>
              <TrackedLink
                variant="outline"
                eventId={lang === "en" ? "hero-demo" : "local-contact"}
                href={base + "/contact/"}
              >
                {d.demo}
              </TrackedLink>
            </div>
            <a className="rx-skip" href="#team-review">
              {d.jump}
              <ArrowDown size={16} />
            </a>
          </div>
          <div className="rx-stage">
            <div className="rx-photo">
              <img src="/portraits/maya.jpg" alt="" />
              <span>{d.scene}</span>
              <blockquote aria-live="polite">
                “{answer === null ? d.line : answer === 0 ? d.one : d.two}”
              </blockquote>
            </div>
            <div className="rx-choice">
              {answer === null ? (
                <>
                  <strong>{d.choose}</strong>
                  {[d.a, d.b].map((line, i) => (
                    <button key={i} onClick={() => reply(i)} type="button">
                      <b>{i ? "B" : "A"}</b>
                      {line}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <strong>{d.coach}</strong>
                  <p aria-live="polite">{answer === 0 ? d.weak : d.strong}</p>
                  <div>
                    <button type="button" onClick={() => reply(null)}>
                      <RotateCcw size={15} />
                      {d.reset}
                    </button>
                    <a href="#practice-lab">
                      {d.write}
                      <ArrowDown size={15} />
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      <TeamReview lang={lang} />
    </>
  );
}

export function TeamReview({
  lang,
  detail = false,
}: {
  lang: Locale;
  detail?: boolean;
}) {
  const d = copy[lang],
    base = prefix(lang);
  const [view, show] = useState(0);
  const [tab, title, body, action, ...labels] = d.views[view];
  const values = [
    [24, 15, 9],
    [3, 11, 10],
    [86, 78, 65],
  ][view];
  return (
    <section className="wrap rx-review" id="team-review">
      <div className="rx-label">{d.metric}</div>
      <h2>{d.heading}</h2>
      <p>{d.intro}</p>
      <div className="rx-columns">
        <div className="rx-chart">
          <div className="rx-tabs">
            {d.views.map(([name], i) => {
              const Icon = [Users, ChartColumn, Layers][i];
              return (
                <button
                  type="button"
                  key={name}
                  aria-pressed={view === i}
                  onClick={() => show(i)}
                >
                  <Icon size={17} />
                  {name}
                </button>
              );
            })}
          </div>
          <figure aria-label={tab}>
            <figcaption>{d.units[view]}</figcaption>
            {labels.map((name, i) => (
              <div key={name}>
                <span>{name}</span>
                <div>
                  <i
                    style={{
                      width: (values[i] / (view === 2 ? 100 : 24)) * 100 + "%",
                    }}
                  />
                </div>
                <b>{values[i]}</b>
              </div>
            ))}
          </figure>
          <small>{d.sample}</small>
        </div>
        <div className="rx-reading" aria-live="polite">
          <h3>{title}</h3>
          <p>{body}</p>
          <aside>
            <strong>{d.next}</strong>
            {action}
          </aside>
          <a
            href={
              base + (detail ? "/contact/" : "/product/learning-analytics/")
            }
          >
            {detail ? d.demo : d.more}
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
