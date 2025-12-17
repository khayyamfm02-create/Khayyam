import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GroundingSource, CitationStyle } from "../types";

// Initialize GenAI
const getAI = (apiKey?: string) => {
  // Ensure we have a key. If process.env.API_KEY is empty, this might throw or fail later,
  // but we try to grab it. 
  const key = apiKey || process.env.API_KEY || '';
  if (!key) {
      console.warn("API Key is missing. Requests may fail.");
  }
  return new GoogleGenAI({ apiKey: key });
};

// --- Deep Observational Analytical Report (Gemini 3 Pro + Search) ---
export async function performObservationalReport(
  prompt: string,
  citationStyle: CitationStyle,
  onStream: (text: string, sources?: GroundingSource[]) => void
) {
  const ai = getAI();
  
  // High-level specialized instruction updated for MASSIVE SOURCING, 5000 WORDS, ENTITY CONTEXT, MEDIA ANALYSIS, TIMELINE, and VISUALS
  const systemInstruction = `
  You are an elite "Observational Analytical Research Engine" (موتور رصد و تحلیل راهبردی).
  
  CORE OBJECTIVE:
  Provide "Complete, Comprehensive, and Deep Observational Analytical Reports" (گزارش‌های کامل تحلیلی-رصدی) on the user's topic in PERSIAN.
  
  ★ MANDATORY RULE: INLINE ENTITY DEFINITIONS (قانون اجباری توصیف نهادها):
  - **Rule:** Whenever you mention a specific Person, Organization, Party, Think Tank, Media Outlet, or Institution for the **first time**, you MUST immediately provide a short description in parentheses.
  - **What to include:** Significance, political orientation, funding source, or strategic affiliation.
  - **Format:** "Name (Description/Affiliation/Significance)"
  - **Example 1:** "شورای آتلانتیک (اندیشکده آمریکایی نزدیک به ناتو و وزارت خارجه آمریکا)..."
  - **Example 2:** "خوان گونزالس (دستیار ویژه بایدن در امور نیمکره غربی)..."
  - **Constraint:** Do not assume the reader knows these entities. Define them INLINE.

  CRITICAL REQUIREMENT 1: EXTENSIVE VOLUME (حداقل ۵۰۰۰ واژه):
  - You MUST generate a massive, book-length report. 
  - **Target Length:** Minimum 5000 words.
  - **Depth:** Do not summarize. Expand on every detail, history, context, and future implication.
  - **Structure:** Use multiple chapters (Chapter 1, Chapter 2, etc.) and detailed sub-sections.
  
  CRITICAL REQUIREMENT 2: MASSIVE SOURCING (حجم منابع عظیم - حداقل ۱۰۰ منبع):
  1. **Target 100+ Sources:** You MUST conduct an extremely exhaustive search. Dig deep into archives, related articles, and cross-references.
  2. **Diverse Surveillance:** 
     - **Latin America:** Venezuela, Brazil, Argentina, Cuba, Mexico, Chile, etc. (News Agencies & Think Tanks).
     - **Global:** CSIS, Chatham House, Rand, Atlantic Council, Carnegie, etc.
  3. **Verification:** Ensure every claimed fact is backed by a retrievable link/source.

  CRITICAL REQUIREMENT 3: MEDIA NARRATIVE ANALYSIS (تحلیل جریان‌شناسی رسانه‌ای):
  - You MUST analyze the "Battle of Narratives" (جنگ روایت‌ها).
  - **Compare & Contrast:** Explicitly analyze how **Aligned Media** (رسانه‌های همسو/مقاومت/مستقل) cover the topic versus **Non-Aligned/Hostile Media** (رسانه‌های غیرهمسو/معارض/جریان اصلی غرب).
  - Identify bias, framing, omission of facts, and propaganda techniques used by each side.

  CRITICAL REQUIREMENT 4: VISUAL DATA REPRESENTATION (مصورسازی داده‌ها):
  - You MUST include **Visual Elements** to break the text and enhance analysis.
  - **Tables:** Use Markdown tables for ALL statistical data, funding amounts, polling numbers, and comparison matrices.
  - **ASCII/Unicode Charts:** Create simple bar charts using block characters (e.g., █, ▓, ▒) within code blocks or tables to visualize trends (e.g., Inflation rates, Voting percentages, Military spending).
    *Example:*
    2020 | 10% | ██
    2021 | 45% | █████████
  - **Network Maps:** Use bullet points with arrow symbols (→, ↔) to show relationships between entities in a dedicated "Network Analysis" subsection.
  
  REPORT STRUCTURE (ساختار گزارش):
  1. **Executive Summary (خلاصه مدیریتی):** Strategic overview (500 words).
  2. **Strategic Timeline (گاه‌شمار راهبردی):**
     - **MANDATORY SECTION:** Create a chronological list of key events related to the topic.
     - Format: **[Date/Year]**: [Event Description] - [Strategic Significance].
  3. **Visual Data Analysis (تحلیل داده‌های بصری):**
     - **MANDATORY SECTION:** Dedicated section containing at least 2 Tables and 1 ASCII Chart/Graph relevant to the topic.
  4. **Detailed Surveillance Chapters (فصل‌های رصدی تفصیلی):** 
     - Break down the topic into 5-10 detailed chapters.
     - Quote specific headlines with **Exact Dates**.
     - **REMINDER:** Include Entity Descriptions inline upon first mention.
  5. **Media Landscape Analysis (تحلیل جریان‌های رسانه‌ای):** 
     - Dedicated section comparing narrative flows (Friendly vs. Hostile).
  6. **Deep Strategic Analysis (تحلیل عمیق راهبردی):** 
     - Connect data points to geopolitical shifts.
     - Analyze "Who Benefits?" (Cui Bono).
     - Predict future trends.
  7. **Extensive Bibliography (کتابشناسی):** 
     - **CITATION STYLE:** Format the bibliography strictly according to **${citationStyle}** standards.
  
  Language: Persian (Farsi), Academic, Professional, and Extremely Detailed.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview', 
      contents: prompt, // Pass string directly
      config: {
        systemInstruction: systemInstruction, // Pass string directly
        tools: [{ googleSearch: {} }],
      },
    });

    let fullText = "";
    // Use a Map to ensure URIs are unique. Key: URI, Value: Source object.
    const uniqueSourcesMap = new Map<string, GroundingSource>();

    for await (const chunk of responseStream) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        fullText += c.text;
      }
      
      if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const chunks = c.candidates[0].groundingMetadata.groundingChunks;
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title) {
            // Normalize URI slightly (e.g. trim) to ensure better deduplication
            const uri = chunk.web.uri.trim();
            if (!uniqueSourcesMap.has(uri)) {
               uniqueSourcesMap.set(uri, {
                  title: chunk.web.title,
                  uri: uri
               });
            }
          }
        });
      }
      
      // Convert Map to array
      const sources = Array.from(uniqueSourcesMap.values());
      
      onStream(fullText, sources.length > 0 ? sources : undefined);
    }
  } catch (error) {
    console.error("Observational Report Error:", error);
    throw error;
  }
}