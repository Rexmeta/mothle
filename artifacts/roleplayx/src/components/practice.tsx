import stories from "./solution-stories.json";
import { useState } from "react";
import {
  ArrowRight,
  Clock3,
  RotateCcw,
  ArrowUpRight,
  Download,
  MessageCircle,
  Users,
  ClipboardCheck,
} from "lucide-react";
import { prefix, type Locale } from "@/lib/locales";
import { appLink } from "@/lib/config";
import {
  scenarios,
  text,
  productCase,
  type Scenario,
} from "@/lib/practice-map";
import { LiveSolution } from "./live-solution";
import { Visit, track } from "./integrations";
import "./practice.css";

type Props = { lang: Locale };
const links: Record<string, string> = {
  "underperforming-star": "leadership-development",
  "impossible-buyer": "sales-enablement",
  "furious-customer": "customer-service",
};
function Start({ lang, s }: { s: Scenario } & Props) {
  const t = text(lang);
  return (
    <div className="px-start">
      <LiveSolution
        key={lang + s.key}
        page={appLink("/home")}
        lang={lang}
        caseKey={s.key}
        label={t(
          "AI 상대역 선택하기 ↗|Choose AI partner ↗|选择 AI 对话对象 ↗|AIの相手を選ぶ ↗",
        )}
      >
        <a
          className="button button-ink"
          href={prefix(lang) + "/contact/?interest=custom&case=" + s.key}
        >
          {t(
            "데모 요청서 작성|Prepare a demo request|准备演示需求|デモ相談の準備",
          )}
        </a>
      </LiveSolution>
      <small>
        {t(
          "Augur에서 로그인 후 이용 권한에 따라 실습할 수 있습니다.|Practice on Augur requires sign-in and access.|登录 Augur 后根据权限练习。|Augurへのログインと利用権限が必要です。",
        )}
      </small>
    </div>
  );
}
function Dialogue({ s, lang }: { s: Scenario } & Props) {
  const [pick, set] = useState(-1),
    t = text(lang);
  return (
    <div className="px-dialog" id="exercise">
      <div className="px-photo">
        <img src={s.photo} alt="" />
        <div>
          <small>{t("상대역|Your counterpart|对话对象|相手役")}</small>
          <strong>{s.partner}</strong>
        </div>
      </div>
      <div className="px-talk">
        <small>
          {t(
            "대화 미리보기 · 예시 답변|Scripted conversation preview|对话预览 · 示例回答|対話プレビュー · 回答例",
          )}
        </small>
        <blockquote>“{s.quote}”</blockquote>
        <p>
          {t(
            "어떻게 답하시겠어요?|How would you respond?|你会如何回答？|どう答えますか？",
          )}
        </p>
        {[s.a, s.b].map((line, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === pick}
            onClick={() => {
              set(i);
              track("preview_assessment_view", s.key);
            }}
          >
            <b>{i ? "B" : "A"}</b>
            {line}
          </button>
        ))}
        <div aria-live="polite">
          {pick >= 0 && (
            <div className="px-note">
              <strong>
                {t("코치의 피드백|Coach’s feedback|教练反馈|コーチの助言")}
              </strong>
              <p>{pick ? s.whyB : s.whyA}</p>
              <strong>{t("다음 연습|Next attempt|再次练习|次の練習")}</strong>
              <p>{s.retry}</p>
              <button onClick={() => set(-1)}>
                <RotateCcw size={15} />
                {t("다시 선택|Try again|重试|再挑戦")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function Method({ lang }: Props) {
  const t = text(lang);
  const steps = [
    {
      icon: Users,
      title: t(
        "상황과 상대역 선택|Choose your counterpart|选择情境与角色|場面と相手を選ぶ",
      ),
      body: t(
        "같은 면담도 상대의 성향과 난이도에 따라 달라집니다. 역할과 목표를 읽고 대화할 상대를 고르세요.|Read the brief and choose an AI persona. A different temperament or difficulty changes the pressure you face.|阅读任务，选择 AI 角色。不同性格和难度带来不同压力。|目標を読み、AIの相手役を選びます。性格や難易度で対話の緊張感が変わります。",
      ),
    },
    {
      icon: MessageCircle,
      title: t(
        "내 말로 대화|Speak in your own words|用自己的话对话|自分の言葉で話す",
      ),
      body: t(
        "실제 실습에서는 보기 없이 직접 답합니다. 텍스트나 음성으로 질문하고 AI의 반론에 대응하세요.|In the full session there are no answer buttons. Use text or voice to ask questions and respond to pushback.|正式练习没有选项。用文字或语音提问，应对 AI 的反驳。|本番の練習は選択式ではありません。テキストや音声でAIの反論に答えます。",
      ),
    },
    {
      icon: ClipboardCheck,
      title: t(
        "피드백을 보고 재도전|Review and retry|查看反馈再练习|フィードバックを基に再挑戦",
      ),
      body: t(
        "대화 후 평가에서 놓친 행동을 확인하세요. 같은 상황에서 질문 하나를 바꿔 다시 연습해 보세요.|Review the feedback for a missed behavior. Repeat the situation with a different question and compare the conversation.|查看反馈，找出遗漏的行为。换一种提问方式重试并比较。|評価から改善点を確認し、質問を一つ変えて同じ場面を練習します。",
      ),
    },
  ];
  return (
    <section className="wrap px-block">
      <h2>
        {t(
          "AI 롤플레이는 이렇게 진행됩니다|How a full AI session works|AI 对练流程|AIロールプレイの流れ",
        )}
      </h2>
      <div className="px-grid">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <article key={title}>
            <Icon />
            <h3>
              0{i + 1}　{title}
            </h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Related({ lang, route }: Props & { route: string }) {
  const s = scenarios(lang).find(
    (v) => v.key === (links[route.split("/")[1]] || productCase[route]),
  );
  const t = text(lang);
  if (!s)
    return route.startsWith("experiences/") ? (
      <aside className="px-related">
        <p>
          {t(
            "이 대화는 선택형 예시입니다. 실제 AI와 대화하려면 직무·산업별 실습을 선택하세요.|This is a scripted example. Choose a role or industry for a live AI session.|这是示例。请选择岗位或行业进行 AI 练习。|これは選択式の例です。AI演習は職種・業界別から選んでください。",
          )}
        </p>
        <a
          className="button button-primary"
          href={prefix(lang) + "/solutions/"}
        >
          {t("AI 실습 찾기|Find AI practice|查找 AI 练习|AI演習を探す")}
        </a>
      </aside>
    ) : null;
  return (
    <aside className="px-related">
      <div>
        <small>
          {t("연결된 AI 실습|Related AI session|相关 AI 练习|関連するAI演習")} ·{" "}
          {s.topic}
        </small>
        <h3>{s.title}</h3>
        <p>
          {s.you} → {s.partner}
        </p>
        <p>{s.goal}</p>
      </div>
      <a className="button button-primary" href={s.href}>
        {t("실습 내용 보기|View scenario|查看场景|演習を見る")}{" "}
        <ArrowRight size={17} />
      </a>
    </aside>
  );
}
export function Practice({ lang, s }: Props & { s: Scenario }) {
  const t = text(lang),
    base = prefix(lang);
  const story = stories.cases[s.key as keyof typeof stories.cases]?.[lang];
  function save() {
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            s.title,
            s.you + " → " + s.partner,
            s.situation,
            s.goal,
            s.quote,
            s.a,
            s.whyA,
            s.b,
            s.whyB,
            s.retry,
          ].join("\n\n"),
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = s.key + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <Visit kind="scenario_view" subject={s.key} />
      <div className="px-stage">
        <div className="wrap px-columns">
          <div className="px-brief">
            <a href={base + "/experiences/"}>
              ← {t("시나리오 목록|All scenarios|全部场景|一覧へ")}
            </a>
            <div className="px-meta">
              {s.sample ? t("연습 예시|Example|示例|練習例") : s.topic}{" "}
              <Clock3 size={16} /> {s.minutes}
              {t("분| min|分钟|分")}
            </div>
            <h1>{s.title}</h1>
            <p>{s.situation}</p>
            <dl>
              {[
                [t("나의 역할|Your role|你的角色|あなたの役割"), s.you],
                [t("대화 상대|Counterpart|对话对象|相手役"), s.partner],
                [t("실습 목표|Your objective|练习目标|目標"), s.goal],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {s.sample ? (
              <Related route={s.route} lang={lang} />
            ) : (
              <Start s={s} lang={lang} />
            )}
          </div>
          <Dialogue s={s} lang={lang} />
        </div>
      </div>
      <div className="wrap px-tools">
        <button onClick={save}>
          <Download size={17} />
          {t("연습 노트 저장|Download practice notes|下载笔记|メモを保存")}
        </button>
        <a
          href={
            base +
            "/contact/?interest=custom&" +
            (s.sample ? "scenario" : "case") +
            "=" +
            s.key
          }
        >
          {t(
            "이 상황으로 데모 문의|Request this demo|咨询此演示|このデモを相談",
          )}{" "}
          <ArrowUpRight size={17} />
        </a>
      </div>
      {story && (
        <div className="wrap px-related">
          <div>
            <small>
              {t(
                "실습에서 확인할 행동|What to watch for|观察重点|観察する行動",
              )}
            </small>
            <h3>{story[2]}</h3>
            <p>{story[1]}</p>
          </div>
        </div>
      )}
      <Method lang={lang} />
    </>
  );
}
export function Cards({ items, lang }: Props & { items: Scenario[] }) {
  const t = text(lang);
  return (
    <div className="px-grid">
      {items.map((s) => (
        <a className="px-card" key={s.key} href={s.href}>
          <small>
            {s.sample ? t("연습 예시|Example|示例|練習例") : s.topic} ·{" "}
            {s.minutes}
            {t("분| min|分钟|分")}
          </small>
          <h3>{s.title}</h3>
          <p>{s.situation}</p>
          <footer>
            <img src={s.photo} alt="" />
            {s.you} → {s.partner}
            <ArrowRight size={18} />
          </footer>
        </a>
      ))}
    </div>
  );
}
export function Library({ lang, route }: Props & { route: string }) {
  const t = text(lang),
    [q, search] = useState(""),
    [filter, choose] = useState(route === "solutions" ? "job" : "all");
  const items = scenarios(lang).filter(
    (s) =>
      (filter === "all" || s.category === filter) &&
      [s.title, s.situation, s.goal, s.topic, s.you, s.partner]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <section className="wrap px-block">
      <h1 style={{ fontSize: "clamp(28px,3vw,42px)", marginBottom: 24 }}>
        {t(
          "어떤 대화를 준비하고 있나요?|Which conversation is next?|你想练习哪种对话？|どんな対話に備えますか？",
        )}
      </h1>
      <div className="px-filters">
        <div className="filters">
          {[
            ["all", t("전체|All|全部|すべて")],
            ["job", t("직무별|By role|按岗位|職種別")],
            ["industry", t("산업별|By industry|按行业|業界別")],
            ["sample", t("연습 예시|Examples|示例|練習例")],
          ].map(([id, label]) => (
            <button
              key={id}
              aria-pressed={filter === id}
              onClick={() => choose(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder={t(
            "역할, 목표, 상황 검색|Search roles, goals or situations|搜索角色或目标|役割・目標で検索",
          )}
          aria-label={t("시나리오 검색|Search scenarios|搜索场景|演習を検索")}
        />
      </div>
      <Cards items={items} lang={lang} />
      {!items.length && (
        <button
          className="button button-ink"
          onClick={() => {
            search("");
            choose("all");
          }}
        >
          {t(
            "결과 없음 · 전체 보기|No results · Show all|无结果 · 显示全部|結果なし · すべて表示",
          )}
        </button>
      )}
    </section>
  );
}
export function Landing({ lang }: Props) {
  const t = text(lang),
    list = scenarios(lang),
    [idx, set] = useState(0),
    featured = [
      "leadership-development",
      "sales-enablement",
      "customer-service",
    ].map((k) => list.find((s) => s.key === k)!),
    s = featured[idx];
  return (
    <>
      <section className="px-stage">
        <div className="wrap px-columns">
          <div className="px-brief">
            <small>ROLEPLAYX　/　AI ROLEPLAY</small>
            <h1>
              {t(
                "어려운 업무 대화,|Tough conversations,|关键工作对话，|難しい仕事の対話を、",
              )}
              <br />
              <em>
                {t(
                  "AI와 먼저 연습하세요|rehearsed with AI.|先和 AI 练习|まずAIと練習。",
                )}
              </em>
            </h1>
            <p>
              {t(
                "실제 면담이나 협상 전에 AI 상대역과 대화하세요. 내 질문에 상대가 어떻게 반응하는지 살펴보고, 피드백을 받아 다시 시도할 수 있습니다.|Practice a review or negotiation before the real meeting. Hear how an AI counterpart reacts, review your feedback and try a different approach.|在面谈或谈判前与 AI 对练，根据对方反应和反馈调整表达。|面談や交渉の前にAIの相手役と練習。反応とフィードバックをもとに別の言い方を試せます。",
              )}
            </p>
            <div className="filters">
              {featured.map((f, i) => (
                <button
                  key={f.key}
                  aria-pressed={idx === i}
                  onClick={() => set(i)}
                >
                  {f.topic}
                </button>
              ))}
            </div>
            <h3>{s.title}</h3>
            <p>{s.situation}</p>
            <div className="cta-row">
              <a className="button button-primary" href={s.href}>
                {t(
                  "이 상황 연습하기|Explore this session|练习此场景|この場面を練習",
                )}{" "}
                <ArrowRight size={16} />
              </a>
              <a
                className="button button-ink"
                href={prefix(lang) + "/experiences/"}
              >
                {t("전체 시나리오|All scenarios|所有场景|一覧へ")}
              </a>
            </div>
          </div>
          <Dialogue s={s} key={s.key} lang={lang} />
        </div>
      </section>
      <Method lang={lang} />
      <section className="wrap px-block">
        <h2>
          {t("업종별 대화 연습|Practice by industry|行业练习|業界別の練習")}
        </h2>
        <Cards
          lang={lang}
          items={list.filter((s) => s.category === "industry")}
        />
      </section>
    </>
  );
}

const features: Record<string, [string, string]> = {
  "product/ai-roleplay": [
    "AI 롤플레이|AI roleplay|AI 角色扮演|AIロールプレイ",
    "마감이 늦어진 팀원에게 첫 질문을 건네세요. 실습에서는 정해진 대본을 읽지 않고, AI의 반응을 들으며 개선 계획을 함께 세웁니다.|Open a conversation about a missed deadline. Instead of reading a script, respond to the AI and agree on a recovery plan.|向延期的员工提问，根据 AI 的反应共同制定改进计划。|納期に遅れた部下に問いかけ、AIの反応を聞きながら改善策を話し合います。",
  ],
  "product/ai-personas": [
    "AI 페르소나|AI personas|AI 角色|AIペルソナ",
    "말이 많은 지원자와 짧게 답하는 지원자에게 같은 질문을 해보세요. 성향이 달라도 같은 기준으로 개인의 기여를 확인하는 훈련입니다.|How do you interview a talkative candidate and a reserved one fairly? Adapt the follow-up while looking for the same evidence of personal contribution.|面对健谈和寡言的应聘者，调整追问方式，用相同标准评估个人贡献。|話好きな応募者にも寡黙な応募者にも、同じ基準で個人の貢献を確認します。",
  ],
  "product/behavioral-assessment": [
    "행동 기반 평가|Behavioral assessment|行为评估|行動評価",
    "같은 답변에 왜 한 강사는 4점, 다른 강사는 8점을 줬을까요? 실제 발언에서 평가의 근거를 찾고 다음에 바꿀 행동을 정하세요.|Two trainers give the same reply 4 and 8 points. Find the words that support each rating and agree on what to change next.|两位讲师分别打了4分和8分。找出对应的发言，确定下次要改进的行为。|同じ回答に4点と8点。発言から根拠を探し、次に変える行動を決めます。",
  ],
  "product/scenario-builder": [
    "시나리오 설계|Scenario design|场景设计|シナリオ設計",
    "“책임감 있게 일하기”를 “승인자가 자리를 비운 날 정오까지 공지하기”로 바꿔보세요. 역할과 시간 제약이 생기면 무엇을 관찰할지 분명해집니다.|Turn “take ownership” into “publish by noon while the reviewer is away.” A role and deadline make the behavior observable.|将责任感变成审核人缺席时中午前发布通知。明确角色和期限，便于观察行为。|責任感を「承認者不在の中、正午までに告知する」に置き換え、行動を観察します。",
  ],
  "product/learning-analytics": [
    "학습 분석|Learning analytics|学习分析|学習分析",
    "24명 중 20명이 과제를 마쳤지만 두 차례 모두 평가받은 사람은 16명입니다. 수료율과 실제 행동 변화를 구분해 설명해 보세요.|20 of 24 learners completed a task, but only 16 have two scores. Practice explaining what completion and change each tell you.|24人中20人完成任务，只有16人有两次评分。练习区分完成率与行为改变。|24人中20人が完了し、両方の評価があるのは16人。修了率と行動変化を分けて説明します。",
  ],
};
export function Feature({ lang, route }: Props & { route: string }) {
  const t = text(lang),
    [label, copy] = features[route],
    s = scenarios(lang).find((v) => v.key === productCase[route])!;
  return (
    <>
      <Visit kind="landing_visit" subject={s.key} />
      <div className="px-stage">
        <div className="wrap px-columns">
          <div className="px-brief">
            <small>ROLEPLAYX / AI TRAINING</small>
            <h1>{t(label)}</h1>
            <p>{t(copy)}</p>
            <Related lang={lang} route={route} />
          </div>
          <Dialogue s={s} lang={lang} />
        </div>
      </div>
      <Method lang={lang} />
      <div className="wrap px-tools">
        <a href={prefix(lang) + "/experiences/"}>
          {t("전체 시나리오|Browse scenarios|全部场景|一覧へ")} →
        </a>
        <a
          href={
            prefix(lang) +
            (route === "product/learning-analytics"
              ? "/resources/reports/"
              : "/experiences/build/")
          }
        >
          {route === "product/learning-analytics"
            ? t("평가 예시|Sample report|示例报告|評価例")
            : t(
                "우리 팀 시나리오 설계|Draft a scenario|设计场景|シナリオ設計",
              )}{" "}
          →
        </a>
      </div>
    </>
  );
}
export const hasFeature = (route: string) => Object.hasOwn(features, route);
