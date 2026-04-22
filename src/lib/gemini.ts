import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getDivinationReading(
  originalName: string,
  changedName: string,
  readingRule: string
) {
  const prompt = `你是一位精通《易经》的国学大师。用户通过铜钱起卦得出了一个卦象。
本卦：${originalName}
变卦：${changedName}
断卦规则：${readingRule}

请根据以上信息，为用户提供详细的断卦指引。请严格包含以下部分：
### 1. 卦象解析 (取象与含义)
详细解释本卦（${originalName}）的整体含义和卦象（如：泰卦为地天泰，坤上乾下...）。如果有变卦，请详细解释变卦（${changedName}）的含义。
**关键：请根据易经的体系，建立本卦与变卦之间的关联性说明，提供更深层次的解读（例如：从本卦到变卦的演变过程代表了事物怎样的发展趋势）。**

### 2. 爻辞详解 (取象与指引)
根据断卦规则（${readingRule}），列出起作用的卦辞或爻辞的原文。
**关键：为每个起作用的爻辞提供“取象”和“指引”的详细解释，使断卦的指导更加清晰。**
- **取象**：解释爻辞中的意象代表什么（例如“潜龙”代表什么，“见龙在田”代表什么）。
- **指引**：解释该爻辞在实际生活、事业或感情中给出的具体建议。

### 3. 综合断卦与核心指引
结合卦象的演变和爻辞的深意，给出对当前局势的综合判断，以及清晰、实用的行动建议。

请使用 Markdown 格式输出，保持排版清晰美观。语气要平和、客观、富有哲理。`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("获取解卦信息失败，请稍后重试。");
  }
}
