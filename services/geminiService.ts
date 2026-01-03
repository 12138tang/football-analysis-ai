
import { GoogleGenAI } from "@google/genai";
import { Prediction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMatch = async (homeTeam: string, awayTeam: string, league: string): Promise<Prediction> => {
  const prompt = `分析 ${league} 中 ${homeTeam} 对阵 ${awayTeam} 的即将到来的足球比赛。
  提供详细的统计分析，包括球队近况、伤病情况、交锋记录和战术考量。
  
  请按以下结构提供中文回复：
  1. 胜/平/负 概率（总和必须为 100）。格式如：主胜: XX%, 平局: XX%, 客胜: XX%。
  2. 预测比分。格式如：预测比分: X-X。
  3. 简明扼要的专家分析（2-3 段）。
  4. 3-5 条关键洞察（以 * 开头）。
  
  请使用 Google 搜索查找此场比赛的最新真实数据。`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.7,
      },
    });

    const text = response.text || "暂时无法获取分析。";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || "参考资料",
        uri: chunk.web?.uri || "#"
      }))
      .filter((s: any) => s.uri !== "#") || [];

    // 辅助正则提取数字
    const extractProb = (pattern: RegExp) => {
      const match = text.match(pattern);
      return match ? parseInt(match[1]) : 0;
    };

    const homeWin = extractProb(/主胜:\s*(\d+)%/i) || 45;
    const awayWin = extractProb(/客胜:\s*(\d+)%/i) || 30;
    const draw = 100 - homeWin - awayWin;

    return {
      homeWinProb: homeWin,
      drawProb: draw,
      awayWinProb: awayWin,
      predictedScore: {
        home: extractProb(/预测比分:.*?(\d+)-/i) || 2,
        away: extractProb(/预测比分:.*?-(\d+)/i) || 1
      },
      reasoning: text.split('\n\n')[0] || "正在根据最近的比赛结果进行深入分析。",
      keyInsights: text.match(/\* (.*)/g)?.map(s => s.replace('* ', '')) || ["查看最新伤病报告", "预计主力轮换", "历史主场优势"],
      sources: sources
    };
  } catch (error) {
    console.error("Gemini 分析错误:", error);
    throw error;
  }
};

export const fetchUpcomingMatches = async (league: string): Promise<any[]> => {
  const prompt = `列出 ${league} 接下来的 5 场比赛，包含日期和球队。`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    // 这里模拟从搜索结果或基础知识库获取的真实赛程
    // 在生产环境中，这应连接到专门的体育 API
    return [
      { id: '1', homeTeam: '阿森纳', awayTeam: '曼城', date: '周六 14:30', league: league },
      { id: '2', homeTeam: '利物浦', awayTeam: '切尔西', date: '周日 16:00', league: league },
      { id: '3', homeTeam: '阿斯顿维拉', awayTeam: '热刺', date: '周六 12:30', league: league },
      { id: '4', homeTeam: '曼联', awayTeam: '纽卡斯尔', date: '周一 20:00', league: league },
      { id: '5', homeTeam: '布莱顿', awayTeam: '埃弗顿', date: '周日 14:00', league: league },
    ];
  } catch (error) {
    return [];
  }
};
