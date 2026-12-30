import cases from "@/messages/cases.json";
import { dictionary } from "./intl";
import { exampleExperiences } from "./content";
import { drills } from "./drills";
import { prefix, type Locale } from "./locales";

export const text = (lang: Locale) => (s: string) =>
  s.split("|")[["ko", "en", "zh", "ja"].indexOf(lang)];
const roles: Record<string, string> = {
  insurance:
    "보상 담당자 → 카페 대표|Claims specialist → Café owner|理赔员 → 店主|保険担当 → 店主",
  technology:
    "구축 책임자 → 고객사 임원|Implementation lead → Client executive|实施负责人 → 客户高管|導入責任者 → 顧客役員",
  telecommunications:
    "기술 상담사 → 매장 관리자|Support agent → Store manager|技术客服 → 店长|サポート担当 → 店長",
  "financial-services":
    "은행 담당자 → 고객사 재무팀장|Banker → Controller|银行专员 → 财务主管|銀行担当 → 財務責任者",
  education: "교수 → 수강생|Instructor → Student|教师 → 学生|教員 → 学生",
  "human-resources":
    "면접관 → 지원자|Interviewer → Candidate|面试官 → 应聘者|面接官 → 応募者",
  "contact-centers":
    "상담사 → 재문의 고객|Agent → Repeat caller|客服 → 再次来电的客户|担当者 → 再入電のお客様",
  enterprise:
    "교육 총괄 → 지역 책임자|Learning director → Regional lead|培训总监 → 区域经理|研修統括 → 地域責任者",
  "leadership-development":
    "팀장 → 팀원|Team lead → Team member|主管 → 团队成员|上司 → 部下",
  "sales-enablement":
    "영업 담당자 → 고객사 담당자|Seller → Internal sponsor|销售 → 客户负责人|営業 → 顧客担当者",
  "customer-service":
    "고객 지원 담당자 → 전시 기획자|Service rep → Exhibit organizer|客服 → 展会策划人|サポート担当 → 展示会主催者",
  "talent-development":
    "교육 담당자 → 사업부장|Learning partner → Division head|培训专员 → 部门主管|研修担当 → 部門長",
  "employee-onboarding":
    "신입 사원 → 팀장|New hire → Manager|新员工 → 主管|新入社員 → 上司",
  "training-providers":
    "교육 설계자 → 강사 책임자|Learning designer → Lead facilitator|课程设计师 → 讲师主管|研修設計者 → 講師代表",
  "impossible-buyer":
    "영업 담당자 → 구매 책임자|Seller → Procurement director|销售 → 采购主管|営業 → 購買責任者",
  "underperforming-star":
    "팀장 → 핵심 팀원|Manager → Top performer|主管 → 骨干员工|上司 → 主力社員",
  "ceo-challenge":
    "프로젝트 책임자 → CEO|Project lead → CEO|项目负责人 → CEO|プロジェクト責任者 → CEO",
  "furious-customer":
    "고객 지원 담당자 → 행사 주최자|Support agent → Event organizer|客服 → 活动主办方|サポート担当 → 主催者",
  "negotiate-your-salary":
    "입사 후보자 → 채용 책임자|Candidate → Hiring manager|候选人 → 招聘主管|応募者 → 採用責任者",
  "pitch-your-startup":
    "창업자 → 투자자|Founder → Investor|创始人 → 投资人|創業者 → 投資家",
};
const situations: Record<string, string> = {
  "underperforming-star":
    "평소 믿고 일을 맡기던 팀원이 두 번 연속 마감을 놓쳤습니다. 오늘 일대일 면담에서 팀원은 애초에 목표가 무리였다고 말합니다.|A trusted team member has missed two deadlines. In today’s one-on-one, they say the targets were unrealistic.|一位可靠的骨干连续两次错过期限，在今天的面谈中认为目标不切实际。|信頼する部下が二度続けて納期を逃しました。今日の面談では目標に無理があったと主張しています。",
  "impossible-buyer":
    "제안서 검토 마지막 날입니다. 구매팀은 기존 업체가 더 저렴하고 새 시스템을 배울 시간이 없다고 합니다.|It’s the final review. Your buyer prefers a cheaper vendor and has no time to retrain staff.|评审最后一天，买家认为原供应商更便宜，团队也没时间重新培训。|最終審査で、顧客は既存業者の方が安く、研修の時間もないと話します。",
  "ceo-challenge":
    "분기 예산은 이미 배정됐습니다. 새 사업을 승인받으려면 기존 업무 중 무엇을 미룰지 CEO에게 설명해야 합니다.|The quarter’s budget is committed. The CEO wants to know what will be delayed to fund your proposal.|季度预算已分配，CEO想知道新项目需要推迟哪些工作。|今期の予算は配分済み。CEOは新規事業のために何を延期するのか尋ねます。",
  "furious-customer":
    "배송이 늦어 전시 개막일에 제품을 설치하지 못했습니다. 전시가 하루 남았고 고객은 환불만으로는 부족하다고 합니다.|A late shipment missed opening night. One day remains and the organizer says a refund is not enough.|货物迟到错过开幕，展会只剩一天，主办方不接受仅退款。|配送が遅れ初日に展示できませんでした。会期は残り一日で、返金だけでは納得してもらえません。",
  "negotiate-your-salary":
    "원하던 회사에서 제안을 받았지만 업무 범위에 비해 기본급이 낮습니다. 채용 담당자는 이미 연봉 상한이라고 합니다.|You want the job, but the base pay falls short of the expanded responsibilities. The offer is at the pay ceiling.|工作职责增加，但薪酬已达上限，仍低于预期。|希望の職場ですが責任に対し基本給が低く、すでに給与の上限です。",
  "pitch-your-startup":
    "시제품 발표회는 만석이었지만 아직 계약은 없습니다. 투자자는 실제로 돈을 낼 고객이 있는지 묻습니다.|Your prototype drew a crowd but no contracts. An investor asks who is ready to pay.|发布会满座但没有签约，投资人追问谁愿意付费。|発表会は満席でも契約はゼロ。投資家は誰が支払うのか尋ねます。",
};
export const productCase: Record<string, string> = {
  "product/ai-roleplay": "leadership-development",
  "product/ai-personas": "human-resources",
  "product/behavioral-assessment": "training-providers",
  "product/scenario-builder": "employee-onboarding",
  "product/learning-analytics": "talent-development",
  "product/ai-sales-coach": "sales-enablement",
  "product/ai-skills-coach": "leadership-development",
  "product/ai-personal-assistant": "sales-enablement",
  "integrations/mcp": "enterprise",
  "integrations/crm": "sales-enablement",
  "resources/reports": "talent-development",
  "resources/case-studies": "contact-centers",
  "resources/webinars": "leadership-development",
  "resources/practice-guide": "employee-onboarding",
  "resources/glossary": "training-providers",
  "resources/blog": "leadership-development",
  "resources/ebooks": "enterprise",
  "resources/one-pagers": "enterprise",
  partners: "training-providers",
  pricing: "enterprise",
  about: "leadership-development",
  "why-roleplayx": "customer-service",
  faq: "human-resources",
  resources: "talent-development",
  product: "leadership-development",
};
export function scenarios(lang: Locale) {
  const t = text(lang),
    d = lang === "en" ? null : dictionary(lang);
  return [
    ...cases,
    ...exampleExperiences.map((e) => ({
      key: e.slug,
      route: "experiences/" + e.slug,
      minutes: e.minutes,
      locales: null,
    })),
  ].map((c) => {
    const { key, route, minutes } = c,
      local = d?.[route],
      sample = exampleExperiences.find((e) => e.slug === key);
    const [title, situation, goal] = c.locales?.[lang] ?? [
      local?.[0] ?? sample!.title,
      t(situations[key]),
      local?.[1] ?? sample!.objective,
    ];
    const [you, partner] = t(roles[key]).split(" → ");
    const [photo, exercise, ...english] = drills[route];
    const [quote, a, whyA, b, whyB, retry] = local?.slice(2) ?? english;
    return {
      key,
      route,
      title,
      situation,
      goal,
      you,
      partner,
      minutes,
      photo: "/portraits/" + photo + ".jpg",
      quote,
      a,
      whyA,
      b,
      whyB,
      retry,
      href: prefix(lang) + "/" + route + "/",
      sample,
      category: route.startsWith("industries/")
        ? "industry"
        : sample
          ? "sample"
          : "job",
      topic: local?.[0] ?? sample?.category ?? key.replaceAll("-", " "),
    };
  });
}
export type Scenario = ReturnType<typeof scenarios>[number];
