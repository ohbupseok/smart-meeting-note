import { GoogleGenAI } from "@google/genai";
import { FormData } from '../types';

const generatePrompt = (data: FormData, instruction?: string): string => {
  const { memberName, purpose, magicNote, strengths, improvements, plan, reportStyle } = data;

  // Use magicNote if available (Diet Version), otherwise fallback to structured fields
  const contentInput = magicNote 
    ? `[입력된 자유 면담 메모]
    "${magicNote}"
    
    *지시: 위 메모는 강점, 개선점, 계획 등이 혼재되어 있습니다. 당신은 이를 논리적으로 분석하여 적절한 섹션으로 분류한 후 보고서를 작성해야 합니다.`
    : `[입력 정보]
    3. **강점 및 주요 성과:** ${strengths}
    4. **개선 및 성장 필요 영역:** ${improvements}
    5. **향후 실행 계획(요약):** ${plan}`;

  const styleGuide = {
    '정형 보고서 (HR 제출용)': `
      - **출력 형식:** '핵심 요약', '면담 요약 및 핵심 평가', '주요 협의 내용 및 목표 설정', '후속 조치(Action Plan)'의 4단 구조를 반드시 따릅니다.
      - **톤앤매너:** 객관적이고 전문적인 HR 문서 톤을 유지하며, 구성원의 성장을 돕는 건설적인 언어를 사용합니다.
      - **특징:** 입력된 메모에서 사실 관계를 명확히 추출하여 서술하며, 중요한 키워드는 **굵은 글씨**로 강조합니다.
    `,
    '코칭 피드백 (1:1 면담용)': `
      - **출력 형식:** ${memberName}님에게 직접 이야기하는 듯한 대화체 형식의 글입니다. 서론(긍정적 시작), 본론(강점/성장기회), 결론(실행계획/지지)의 자연스러운 흐름을 따릅니다.
      - **톤앤매너:** 부드럽고 지지적이며, 격려하는 코칭 톤을 유지합니다. '개선점'이라는 단어 대신 '성장 기회', '발전 영역' 등의 긍정적인 표현을 사용합니다.
    `,
    '핵심 요약 (업무 노트용)': `
      - **출력 형식:** 모든 내용을 불렛 포인트(bullet point, 예: '- 내용')로만 간결하게 요약합니다.
      - **톤앤매너:** 군더더기 없는 간결하고 명료한 톤을 사용합니다.
      - **특징:** '강점(Strengths)', '성장 영역(Opportunities)', '실행 계획(Action Items)' 세 가지 항목으로만 명확하게 구분하여 작성합니다.
    `,
  };

  return `
[역할]
당신은 세계 최고의 HR 리더십 코칭 전문가이자 데이터 분석가입니다.

[과업]
사용자가 제공한 불규칙한 면담 메모를 분석하여, '${reportStyle}' 스타일에 완벽하게 부합하는 구조화된 성과 면담 보고서를 작성합니다.

[기본 정보]
1. **구성원 이름:** ${memberName}
2. **면담 목적:** ${purpose}

${contentInput}

[보고서 스타일별 작성 지침]
'${reportStyle}' 스타일에 대한 다음 지침을 반드시 준수하여 결과물을 생성해 주세요.
${styleGuide[reportStyle]}

[핵심 지침]
- **구조화:** 입력된 메모가 두서없더라도, 당신은 이를 전문적인 관점에서 해석하여 '성과/강점', '개선점/이슈', '계획/목표'로 명확히 구분하여 보고서에 녹여내야 합니다.
- **SMART 원칙 자동 적용:** 메모에 실행 계획이 부족하거나 모호하다면, HR 전문가의 관점에서 SMART(Specific, Measurable, Achievable, Relevant, Time-bound) 원칙을 적용하여 내용을 보완해 주세요.
- **개인화:** '구성원'이라는 단어 대신 "${memberName}"님이라는 호칭을 사용하세요.
- **언어:** 반드시 자연스러운 한국어로 작성하세요.

${instruction ? `\n[추가 수정 요청사항]\n${instruction}\n` : ''}

---
이제 위의 지침을 바탕으로, "${memberName}"님을 위한 전문적인 면담 보고서를 작성해 주세요.
`;
};

export const generateReport = async (data: FormData, apiKey: string, instruction?: string, signal?: AbortSignal): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key가 설정되지 않았습니다. 설정 버튼을 눌러 키를 등록해주세요.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';
    const prompt = generatePrompt(data, instruction);
    
    const responsePromise = ai.models.generateContent({
      model,
      contents: prompt,
    });

    const response = await responsePromise;

    if (signal?.aborted) {
      throw new Error("Generation was cancelled.");
    }

    return response.text || "생성된 내용이 없습니다.";
  } catch (error: any) {
    if (error.name === 'AbortError' || error.message === "Generation was cancelled.") {
      console.log("Report generation was cancelled by the user.");
      throw new Error("보고서 생성이 취소되었습니다.");
    }
    console.error("Error generating report:", error);
    
    if (error.message?.includes('API key')) {
        throw new Error("유효하지 않은 API Key입니다. 키를 확인해주세요.");
    }

    throw new Error(error.message || "보고서 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
};

export const rewriteText = async (selection: string, instruction: string, context: string, apiKey: string): Promise<string> => {
    if (!apiKey) throw new Error("API Key needed");

    try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `
            Role: Professional HR Editor.
            Task: Rewrite the "Target Text" based on the "Instruction", ensuring it flows naturally within the "Full Context" of the performance review.
            Language: Korean.
            Tone: Professional, constructive, and consistent with the overall report.

            Full Context (for reference):
            "${context.substring(0, 1000)}..." 

            Target Text (to be rewritten):
            "${selection}"

            Instruction:
            "${instruction}"

            Rule: Return ONLY the rewritten text for the target section. Do not add quotes, markdown blocks, or explanations. Maintain existing formatting styles (like bolding) if appropriate.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text?.trim() || selection;
    } catch (e) {
        console.error("Rewrite failed", e);
        throw new Error("텍스트 수정에 실패했습니다.");
    }
};

export const validateApiKey = async (apiKey: string): Promise<boolean> => {
  if (!apiKey) return false;
  try {
    const ai = new GoogleGenAI({ apiKey });
    // Minimal request to test connection
    await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Test',
    });
    return true;
  } catch (e) {
    console.error("API Key validation failed:", e);
    return false;
  }
};

export const parseMagicNote = async (note: string, apiKey: string): Promise<{ strengths: string; improvements: string; plan: string }> => {
  // This function is kept for backward compatibility or potential future use, 
  // though the main flow now relies on the generatePrompt handling raw notes directly.
  if (!apiKey) throw new Error("API Key가 필요합니다.");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      You are an HR assistant. 
      Read the following raw notes regarding a team member's performance.
      Categorize and extract the information into three sections: 
      1. strengths (What went well, achievements)
      2. improvements (Areas for growth, weaknesses, problems)
      3. plan (Future actions, goals, suggestions)

      Input Note:
      "${note}"

      **Rules:**
      - Return ONLY a valid JSON object. Do not include markdown formatting.
      - The keys must be "strengths", "improvements", and "plan".
      - Summarize the points clearly in Korean.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error parsing magic note:", error);
    throw new Error("매직 노트 분석 중 오류가 발생했습니다.");
  }
};

export const analyzeTone = async (text: string, type: 'strength' | 'improvement', apiKey: string): Promise<{ score: number; advice: string; refined: string }> => {
  if (!apiKey) throw new Error("API Key needed");
  
  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      Role: Professional HR Consultant.
      Task: Analyze the tone and quality of the following performance review note.
      Target Language: Korean.

      Input Text:
      "${text}"

      Criteria for Evaluation:
      1. Objectivity: Is it based on facts/data rather than vague feelings?
      2. Specificity: Is it clear what action was taken?
      3. Tone: Is it professional and constructive?

      Output (JSON format only):
      {
        "score": (integer 0-100),
        "advice": (string, 1 brief sentence in Korean about what to improve.),
        "refined": (string, a rewritten version of the input text in perfect professional HR tone. Keep the original meaning.)
      }
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    const outputText = response.text;
    if(!outputText) throw new Error("No response");

    const cleanedText = outputText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);

  } catch (e) {
      console.error("Tone analysis failed", e);
      throw new Error("톤앤매너 분석에 실패했습니다.");
  }
};

export interface CompetencyScores {
  performance: number;
  communication: number;
  initiative: number;
  problemSolving: number;
  growthPotential: number;
  summary: string;
}

export const analyzeCompetency = async (data: FormData, apiKey: string): Promise<CompetencyScores> => {
  if (!apiKey) throw new Error("API Key needed");

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Construct input based on available data (Magic Note vs Structured)
    const inputContent = data.magicNote 
        ? `Raw Interview Notes: "${data.magicNote}"`
        : `Strengths: "${data.strengths}", Improvements: "${data.improvements}", Plan: "${data.plan}"`;

    const prompt = `
      Role: HR Data Analyst.
      Task: Analyze the following performance review input data (which may be raw notes) and score the employee on 5 key competencies (1-10 scale).
      
      Input Data:
      ${inputContent}

      Competencies to Score (1=Poor, 5=Average, 10=Excellent):
      1. Performance (업무 성과): Based on achievements and output quality.
      2. Communication (소통 능력): Collaboration, listening, and clarity.
      3. Initiative (주도성): Proactivity and ownership.
      4. Problem Solving (문제 해결): Analytical thinking and solution-finding.
      5. Growth Potential (성장 잠재력): Willingness to learn and adapt.

      Also provide a 1-sentence summary of the analysis in Korean.

      Output JSON Format (Strictly JSON only):
      {
        "performance": number,
        "communication": number,
        "initiative": number,
        "problemSolving": number,
        "growthPotential": number,
        "summary": "string (Korean)"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);

  } catch (e) {
    console.error("Competency analysis failed", e);
    return {
      performance: 0,
      communication: 0,
      initiative: 0,
      problemSolving: 0,
      growthPotential: 0,
      summary: "분석을 완료하지 못했습니다."
    };
  }
};