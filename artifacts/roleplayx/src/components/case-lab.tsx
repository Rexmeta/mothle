import { OperationsTour } from "./operations-tour";
import decisions from "@/messages/decisions.json";
import { useState } from "react";
import {
  ArrowRight,
  RotateCcw,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import cases from "@/messages/cases.json";
import replays from "@/messages/replays.json";
import stories from "./solution-stories.json";
import { prefix, words, type Locale } from "@/lib/locales";
import { serviceEntry } from "@/lib/config";
import "./case-lab.css";

type Key = keyof typeof replays;
type Context = { lang?: Locale; route?: string };
const translate = (l: Locale) => (en: string, others: string) =>
  l === "en" ? en : words(l, others);
const paths: Record<string, Key> = {
  product: "technology",
  "product/ai-roleplay": "customer-service",
  "product/scenario-builder": "employee-onboarding",
  "product/behavioral-assessment": "training-providers",
  "product/ai-personas": "insurance",
  "product/learning-analytics": "talent-development",
  "product/ai-sales-coach": "sales-enablement",
  "product/ai-skills-coach": "leadership-development",
  "product/ai-personal-assistant": "employee-onboarding",
  "integrations/mcp": "enterprise",
  "integrations/crm": "sales-enablement",
  solutions: "sales-enablement",
  experiences: "leadership-development",
  "experiences/sales": "sales-enablement",
  "experiences/leadership": "leadership-development",
  "experiences/career": "human-resources",
  "experiences/build": "employee-onboarding",
  "experiences/impossible-buyer": "sales-enablement",
  "experiences/underperforming-star": "leadership-development",
  "experiences/ceo-challenge": "enterprise",
  "experiences/furious-customer": "contact-centers",
  "experiences/negotiate-your-salary": "human-resources",
  "experiences/pitch-your-startup": "technology",
  resources: "education",
  "resources/blog": "leadership-development",
  "resources/awards": "enterprise",
  "resources/testimonials": "customer-service",
  "resources/news": "technology",
  "resources/case-studies": "talent-development",
  "resources/webinars": "training-providers",
  "resources/ebooks": "employee-onboarding",
  "resources/one-pagers": "insurance",
  "resources/reports": "talent-development",
  "resources/glossary": "human-resources",
  "resources/practice-guide": "education",
  about: "leadership-development",
  careers: "human-resources",
  partners: "training-providers",
  "why-roleplayx": "contact-centers",
  "technical-requirements": "telecommunications",
  "trust-security": "financial-services",
  pricing: "enterprise",
  contact: "sales-enablement",
  faq: "technology",
};

function Exercise({ id, lang }: { id: Key; lang: Locale }) {
  const t = translate(lang);
  const [line, sample, reason] = replays[id][lang];
  const criterion = stories.cases[id][lang][2];
  const [draft, write] = useState("");
  const [answer, reveal] = useState(false);
  const [revision, revise] = useState("");
  const [done, review] = useState(false);
  const original = t("Your first reply", "첫 답변|第一次回答|最初の回答");
  const revised = t(
    "Your second reply",
    "다시 쓴 답변|第二次回答|書き直した回答",
  );
  return (
    <div className="lab-play">
      <span className="lab-tag">
        <MessageCircle size={16} />
        {t("Scripted practice", "대화 연습 예시|情景练习示例|対話練習の例")}
      </span>
      <blockquote>“{line}”</blockquote>
      {!answer ? (
        <>
          <label>
            {original}
            <textarea
              rows={3}
              maxLength={600}
              value={draft}
              onChange={(e) => write(e.target.value)}
              placeholder={t(
                "What would you say next?",
                "어떤 말로 대화를 이어 가시겠어요?|下一句你会怎么说？|次にどう答えますか？",
              )}
            />
          </label>
          <small>
            {t(
              "Use fictional details. Your text stays on this page. No AI scoring.",
              "가상 정보만 입력하세요. 답변은 이 화면에서만 사용하며 AI가 채점하지 않습니다.|请用虚构信息。回答仅留在本页，不进行 AI 评分。|架空の情報を使ってください。回答はこの画面内に限り、AI採点はありません。",
            )}
          </small>
          <button
            className="button button-primary"
            onClick={() => reveal(true)}
          >
            {draft.trim()
              ? t("Compare replies", "답변 비교하기|对比回答|回答を比較")
              : t("See a sample reply", "예시 답변 보기|查看示例|回答例を見る")}
            <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <div aria-live="polite">
          {draft.trim() && (
            <div className="lab-text">
              <b>{original}</b>
              <p>{draft}</p>
            </div>
          )}
          <div className="lab-text">
            <b>{t("One possible reply", "답변 예시|一种回答|回答例")}</b>
            <p>{sample}</p>
          </div>
          <div className="lab-note">
            <CheckCircle2 size={19} />
            {reason}
          </div>
          {!done ? (
            <>
              <label>
                {draft.trim()
                  ? revised
                  : t(
                      "Try it in your own words",
                      "내 말로 바꿔 보세요|用自己的话试一试|自分の言葉で試す",
                    )}
                <textarea
                  rows={3}
                  maxLength={600}
                  value={revision}
                  onChange={(e) => revise(e.target.value)}
                />
              </label>
              <button
                className="button button-primary"
                disabled={!revision.trim()}
                onClick={() => review(true)}
              >
                {t(
                  "Review my wording",
                  "내 표현 돌아보기|回顾措辞|表現を振り返る",
                )}
              </button>
            </>
          ) : (
            <>
              <div className="lab-text">
                <b>{draft.trim() ? revised : original}</b>
                <p>{revision}</p>
              </div>
              <b>
                {t(
                  "Find the exact words that show this behavior",
                  "아래 행동이 드러나는 표현을 직접 찾아보세요|找出体现以下行为的原话|次の行動を示す言葉を探してください",
                )}
              </b>
              <p>{criterion}</p>
              <button className="text-link" onClick={() => review(false)}>
                {t("Edit reply", "답변 수정|修改回答|回答を編集")}
              </button>
            </>
          )}
          <button
            className="lab-reset"
            onClick={() => {
              write("");
              revise("");
              review(false);
              reveal(false);
            }}
          >
            <RotateCcw size={15} />
            {t("Reset", "처음부터|重置|リセット")}
          </button>
        </div>
      )}
    </div>
  );
}

export function Decision({ route = "", lang = "en" }: Context) {
  const t = translate(lang);
  const item = Object.hasOwn(decisions, route)
    ? decisions[route as keyof typeof decisions]
    : undefined;
  if (!item) return null;
  const [question, answer] = item[lang];
  const extra =
    route === "faq"
      ? [
          "product/ai-roleplay",
          "product/ai-skills-coach",
          "solutions/enterprise",
          "trust-security",
          "pricing",
          "technical-requirements",
          "contact",
        ]
      : route === "solutions/enterprise"
        ? [
            "trust-security",
            "technical-requirements",
            "product/learning-analytics",
          ]
        : [];
  return (
    <section className="wrap lab-decision">
      <div>
        <span className="lab-tag">
          {t(
            "A question from the team",
            "팀에서 자주 묻는 질문|团队关心的问题|チームからの質問",
          )}
        </span>
        <h2>{question}</h2>
      </div>
      <div>
        <p>{answer}</p>
        {extra.map((k) => {
          const [q, a] = decisions[k as keyof typeof decisions][lang];
          return (
            <details key={k}>
              <summary>{q}</summary>
              <p>{a}</p>
              <a href={prefix(lang) + "/" + k + "/"} className="text-link">
                {t("Explore this topic", "관련 내용 보기|了解更多|詳しく見る")}{" "}
                ↗
              </a>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export function CaseLab({ route = "", lang = "en" }: Context) {
  const t = translate(lang);
  const own = cases.find((c) => c.route === route);
  const [selected, select] = useState<Key>("leadership-development");
  const entry =
    own ?? cases.find((c) => c.key === (route ? paths[route] : selected));
  if (
    !entry ||
    [
      "resources/awards",
      "resources/testimonials",
      "resources/news",
      "careers",
      "pricing",
      "technical-requirements",
      "trust-security",
      "faq",
      "contact",
    ].includes(route)
  )
    return <Decision route={route} lang={lang} />;
  const id = entry.key as Key;
  const [title, situation, goal] = entry.locales[lang];
  const base = prefix(lang);
  return (
    <>
      <Decision route={route} lang={lang} />
      <section className="lab" id="practice-lab">
        <div className="wrap lab-grid">
          <div className="lab-brief">
            <span className="lab-tag">
              {own
                ? t("A second objection", "추가 반론|进一步的异议|次の反論")
                : route
                  ? t("Related practice", "연결 실습|相关练习|関連演習")
                  : t(
                      "Choose a workplace conversation",
                      "업무 장면 선택|选择工作情境|仕事の場面を選ぶ",
                    )}
            </span>
            {!route && (
              <select
                aria-label={t("Scenario", "시나리오|场景|シナリオ")}
                value={id}
                onChange={(e) => select(e.target.value as Key)}
              >
                {cases.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.locales[lang][0]}
                  </option>
                ))}
              </select>
            )}
            <h2>{title}</h2>
            <p>{situation}</p>
            <div className="lab-goal">
              <b>
                {t("Your objective", "이번 대화의 목표|对话目标|対話の目標")}
              </b>
              <p>{goal}</p>
            </div>
            {own ? (
              <a className="text-link" href="#scenario-brief">
                {t(
                  "Review the full exercise",
                  "전체 실습 안내 보기|查看完整练习|演習概要を見る",
                )}
                <ArrowRight size={16} />
              </a>
            ) : (
              <a className="text-link" href={base + "/" + entry.route + "/"}>
                {t(
                  "See the scenario and assessment criteria",
                  "실습 방법과 평가 기준 보기|查看练习方法与评价标准|演習方法と評価基準を見る",
                )}
                <ArrowRight size={16} />
              </a>
            )}
          </div>
          <Exercise key={id + lang} id={id} lang={lang} />
        </div>
      </section>
    </>
  );
}

export function NextStep({ route = "", lang = "en" }: Context) {
  const t = translate(lang);
  const base = prefix(lang);
  const own = cases.find((c) => c.route === route);
  const rows = [
    [
      "experiences/build",
      t(
        "Design a practice brief",
        "실습 설계서 만들기|编写练习简报|演習シートの作成",
      ),
      t(
        "Set the role, constraint and behavior you want to hear.",
        "상대역과 제약 조건, 답변에서 확인할 행동을 적어 보세요.|写下对方角色、限制和期望观察的行为。|相手役と制約、発言で確認したい行動を記入します。",
      ),
    ],
    [
      "resources/reports",
      t(
        "Read a sample report",
        "예시 보고서 읽기|查看报告示例|レポート例を見る",
      ),
      t(
        "Check how many people have two comparable attempts.",
        "같은 조건에서 두 번 실습한 인원이 몇 명인지 확인하세요.|核对有多少人完成了两次可比练习。|同じ条件で2回実施できた人数を確認します。",
      ),
    ],
    [
      "contact",
      t("Plan a team demo", "팀 데모 준비하기|准备团队演示|チームデモの準備"),
      own
        ? own.locales[lang][0]
        : t(
            "Bring one difficult conversation and your review criteria.",
            "준비할 대화 한 가지와 팀의 평가 기준을 정하세요.|准备一段棘手对话和评审标准。|難しい会話を一つ選び、評価基準を決めます。",
          ),
    ],
    [
      "technical-requirements",
      t("Check the setup", "실습 환경 점검|检查练习环境|演習環境の確認"),
      t(
        "Test the browser, network and microphone on a learner device.",
        "학습자 기기로 브라우저와 네트워크, 마이크를 확인하세요.|用学员设备检查浏览器、网络和麦克风。|受講者の端末でブラウザ、ネットワーク、マイクを確認します。",
      ),
    ],
  ]
    .filter(([path]) => path !== route)
    .slice(0, 3);
  return (
    <>
      <OperationsTour key={lang + route} lang={lang} route={route} />
      <section className="wrap lab-next">
        <h2>
          {t(
            "Take this into your team meeting",
            "팀 회의에서 바로 활용하세요|在团队会议中使用|チームの打ち合わせで活用",
          )}
        </h2>
        <div>
          {rows.map(([path, name, copy]) => (
            <a
              key={path}
              href={
                base +
                "/" +
                path +
                "/" +
                (path === "contact" && own
                  ? "?interest=custom&case=" + own.key
                  : "")
              }
            >
              <b>
                {name}
                <ArrowRight size={18} />
              </b>
              <span>{copy}</span>
            </a>
          ))}
        </div>
        <p>
          {t(
            "Want to practice with AI? Available scenarios depend on your account and language.",
            "AI와 연습하려면 실습 사이트를 열어 주세요. 계정과 언어에 따라 이용 가능한 시나리오가 다릅니다.|想和 AI 练习？可用场景取决于账号和语言。|AIと練習する場合、利用できるシナリオはアカウントと言語によって異なります。",
          )}{" "}
          <a className="text-link" href={serviceEntry} rel="noreferrer">
            {t(
              "Open RoleplayX",
              "RoleplayX 실습 사이트 열기|打开 RoleplayX|RoleplayXを開く",
            )}{" "}
            ↗
          </a>
        </p>
      </section>
    </>
  );
}
