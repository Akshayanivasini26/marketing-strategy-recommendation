import { type User, type InsertUser, type AnalyticsData, type InsertAnalyticsData, type AiInsight, type InsertAiInsight, type Recommendation, type InsertRecommendation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getLatestAnalyticsData(): Promise<AnalyticsData | undefined>;
  createAnalyticsData(data: InsertAnalyticsData): Promise<AnalyticsData>;
  getAnalyticsDataByDateRange(startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
  
  getRecentAiInsights(limit?: number): Promise<AiInsight[]>;
  createAiInsight(insight: InsertAiInsight): Promise<AiInsight>;
  
  getTopRecommendations(limit?: number): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private analyticsData: Map<string, AnalyticsData>;
  private aiInsights: Map<string, AiInsight>;
  private recommendations: Map<string, Recommendation>;

  constructor() {
    this.users = new Map();
    this.analyticsData = new Map();
    this.aiInsights = new Map();
    this.recommendations = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getLatestAnalyticsData(): Promise<AnalyticsData | undefined> {
    const data = Array.from(this.analyticsData.values());
    if (data.length === 0) return undefined;
    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  }

  async createAnalyticsData(insertData: InsertAnalyticsData): Promise<AnalyticsData> {
    const id = randomUUID();
    const data: AnalyticsData = { 
      ...insertData, 
      id,
      createdAt: new Date()
    };
    this.analyticsData.set(id, data);
    return data;
  }

  async getAnalyticsDataByDateRange(startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    return Array.from(this.analyticsData.values())
      .filter(data => {
        const dataDate = new Date(data.date);
        return dataDate >= startDate && dataDate <= endDate;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getRecentAiInsights(limit: number = 10): Promise<AiInsight[]> {
    return Array.from(this.aiInsights.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async createAiInsight(insertInsight: InsertAiInsight): Promise<AiInsight> {
    const id = randomUUID();
    const insight: AiInsight = { 
      ...insertInsight, 
      id,
      createdAt: new Date()
    };
    this.aiInsights.set(id, insight);
    return insight;
  }

  async getTopRecommendations(limit: number = 5): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values())
      .sort((a, b) => a.priority - b.priority)
      .slice(0, limit);
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = { 
      ...insertRecommendation, 
      id,
      createdAt: new Date()
    };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }
}

export const storage = new MemStorage();
