import { GoogleGenAI } from "@google/genai";
import { type InsertAiInsight, type InsertRecommendation } from "@shared/schema";

// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface AnalyticsInsight {
  insights: InsertAiInsight[];
  recommendations: InsertRecommendation[];
}

class GeminiService {
  async generateInsights(analyticsData: any): Promise<AnalyticsInsight> {
    try {
      const prompt = `
        Analyze the following website analytics data and provide actionable insights and marketing recommendations.
        
        Analytics Data:
        - Total Visitors: ${analyticsData.totalVisitors}
        - Page Views: ${analyticsData.pageViews}
        - Bounce Rate: ${analyticsData.bounceRate}%
        - Conversion Rate: ${analyticsData.conversionRate}%
        - Traffic Sources: ${JSON.stringify(analyticsData.trafficSources)}
        - Daily Traffic Trend: ${JSON.stringify(analyticsData.dailyTraffic.slice(-7))}
        
        Please provide:
        1. 3-5 key insights about the website performance
        2. 3-5 specific marketing recommendations to improve performance
        
        Format the response as JSON with this structure:
        {
          "insights": [
            {
              "title": "Insight Title",
              "description": "Detailed description of the insight",
              "type": "insight|warning|success",
              "impact": "high|medium|low",
              "confidence": 0.95
            }
          ],
          "recommendations": [
            {
              "title": "Recommendation Title", 
              "description": "Detailed actionable recommendation",
              "impact": "Expected impact description",
              "effort": "low|medium|high",
              "priority": 1
            }
          ]
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: "You are an expert digital marketing analyst. Provide data-driven insights and actionable recommendations based on website analytics.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              insights: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    type: { type: "string" },
                    impact: { type: "string" },
                    confidence: { type: "number" }
                  },
                  required: ["title", "description", "type", "impact", "confidence"]
                }
              },
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    impact: { type: "string" },
                    effort: { type: "string" },
                    priority: { type: "number" }
                  },
                  required: ["title", "description", "impact", "effort", "priority"]
                }
              }
            },
            required: ["insights", "recommendations"]
          }
        },
        contents: prompt,
      });

      const rawJson = response.text;
      if (rawJson) {
        const result = JSON.parse(rawJson);
        return result;
      } else {
        throw new Error("Empty response from Gemini model");
      }
    } catch (error) {
      console.error('Error generating AI insights:', error);
      throw new Error('Failed to generate AI insights');
    }
  }

  async analyzeMarketingPerformance(data: any): Promise<string> {
    try {
      const prompt = `
        Based on the following analytics data, provide a comprehensive marketing performance analysis:
        
        ${JSON.stringify(data)}
        
        Focus on:
        - Traffic quality and sources effectiveness
        - User engagement patterns
        - Conversion funnel performance
        - Growth opportunities
        - Potential issues or concerns
        
        Provide a detailed analysis in plain text format.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: "You are a senior digital marketing strategist with expertise in web analytics and conversion optimization."
        },
        contents: prompt,
      });

      return response.text || 'Analysis unavailable';
    } catch (error) {
      console.error('Error analyzing marketing performance:', error);
      throw new Error('Failed to analyze marketing performance');
    }
  }
}

export const geminiService = new GeminiService();
