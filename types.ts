export type ReportStyle = '정형 보고서 (HR 제출용)' | '코칭 피드백 (1:1 면담용)' | '핵심 요약 (업무 노트용)';

export interface FormData {
  memberName: string;
  purpose: string;
  magicNote: string; // 통합된 자유 메모 필드
  strengths: string; // 하위 호환성을 위해 유지하되, 내부적으로 자동 추출됨
  improvements: string;
  plan: string;
  reportStyle: ReportStyle;
}