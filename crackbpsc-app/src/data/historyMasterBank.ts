
export interface MasterQuestionItem {
  id: string;
  examTags: string[];
  pyqExam?: string;
  pyqYear?: string;
  subject: "History";
  subSubject: "Ancient History" | "Medieval History" | "Modern History" | "World History";
  chapterCode: string;
  chapterName: string;
  topicName: string;
  difficulty: "Easy" | "Moderate" | "Tough" | "Very Tough";
  patternType:
    | "SIMPLE_4_OPT"
    | "MATCH_LIST"
    | "ASSERTION_REASON"
    | "MULTI_STATEMENT"
    | "PAIRS_MATCHING"
    | "CHRONOLOGY_ORDER";
  q_hi: string;
  q_en: string;
  options_hi: string[];
  options_en: string[];
  correctIndex: number;
  exp_hi: string;
  exp_en: string;
  examPointHi: string;
  examPointEn: string;
  weakAreaAdviceHi?: string;
  weakAreaAdviceEn?: string;
  referenceSource: string;
}

export function adaptHistoryQuestionsForExam(
  questions: MasterQuestionItem[],
  examCode: string,
  difficultyFilter?: string
) {
  const isBpscFifthOption = examCode.toUpperCase().startsWith("BPSC");
  const filtered =
    difficultyFilter && difficultyFilter !== "ALL"
      ? questions.filter((q) => q.difficulty === difficultyFilter)
      : questions;

  return filtered.map((q) => {
    const optsHi = [...q.options_hi];
    const optsEn = [...q.options_en];
    if (isBpscFifthOption && optsHi.length === 4) {
      optsHi.push("अनुत्तरित प्रश्न (Question Not Attempted)");
      optsEn.push("Question Not Attempted");
    }
    return {
      ...q,
      options_hi: optsHi,
      options_en: optsEn,
      optionCount: optsHi.length,
      unattemptedIndex: isBpscFifthOption ? 4 : -1,
      negativeMark: 0.33,
      unattemptedPenalty: isBpscFifthOption ? 0.33 : 0,
    };
  });
}

import { HIST_A01_BATCH1 } from "./history_A01_batch1";

export const ALL_HISTORY_MASTER_QUESTIONS: MasterQuestionItem[] = [
  ...HIST_A01_BATCH1,
];

