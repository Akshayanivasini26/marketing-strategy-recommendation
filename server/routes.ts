import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { googleAnalyticsService } from "./services/googleAnalytics";
import { geminiService } from "./services/geminiService";
import { reportGenerator } from "./services/reportGenerator";
import { insertAnalyticsDataSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Analytics data endpoints
  app.get("/api/analytics/latest", async (req, res) => {
    try {
      const data = await storage.getLatestAnalyticsData();
      if (!data) {
        return res.status(404).json({ message: "No analytics data found" });
      }
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics data" });
    }
  });

  app.get("/api/analytics/range", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }
      
      const data = await storage.getAnalyticsDataByDateRange(
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics data range" });
    }
  });

  app.post("/api/analytics/refresh", async (req, res) => {
    try {
      // Fetch fresh data from Google Analytics
      const gaData = await googleAnalyticsService.fetchAnalyticsData();
      
      // Store in our database
      const analyticsData = await storage.createAnalyticsData({
        date: new Date(),
        totalVisitors: gaData.totalVisitors,
        pageViews: gaData.pageViews,
        bounceRate: gaData.bounceRate,
        conversionRate: gaData.conversionRate,
        trafficSources: gaData.trafficSources,
        dailyTraffic: gaData.dailyTraffic,
      });

      // Generate AI insights
      const aiAnalysis = await geminiService.generateInsights(gaData);
      
      // Store insights
      const insights = await Promise.all(
        aiAnalysis.insights.map(insight => storage.createAiInsight(insight))
      );

      // Store recommendations
      const recommendations = await Promise.all(
        aiAnalysis.recommendations.map(rec => storage.createRecommendation(rec))
      );

      res.json({
        analytics: analyticsData,
        insights,
        recommendations,
      });
    } catch (error) {
      console.error("Analytics refresh error:", error);
      res.status(500).json({ message: "Failed to refresh analytics data" });
    }
  });

  // AI insights endpoints
  app.get("/api/insights", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const insights = await storage.getRecentAiInsights(limit);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  app.post("/api/insights/generate", async (req, res) => {
    try {
      const latestData = await storage.getLatestAnalyticsData();
      if (!latestData) {
        return res.status(404).json({ message: "No analytics data available for analysis" });
      }

      const aiAnalysis = await geminiService.generateInsights({
        totalVisitors: latestData.totalVisitors,
        pageViews: latestData.pageViews,
        bounceRate: latestData.bounceRate,
        conversionRate: latestData.conversionRate,
        trafficSources: latestData.trafficSources,
        dailyTraffic: latestData.dailyTraffic,
      });

      const insights = await Promise.all(
        aiAnalysis.insights.map(insight => storage.createAiInsight(insight))
      );

      res.json(insights);
    } catch (error) {
      console.error("Generate insights error:", error);
      res.status(500).json({ message: "Failed to generate new insights" });
    }
  });

  // Recommendations endpoints
  app.get("/api/recommendations", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 5;
      const recommendations = await storage.getTopRecommendations(limit);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Report generation endpoints
  app.post("/api/reports/pdf", async (req, res) => {
    try {
      const analytics = await storage.getLatestAnalyticsData();
      const insights = await storage.getRecentAiInsights(10);
      const recommendations = await storage.getTopRecommendations(10);

      if (!analytics) {
        return res.status(404).json({ message: "No analytics data available" });
      }

      const pdfBuffer = await reportGenerator.generatePDFReport({
        analytics,
        insights,
        recommendations,
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="analytics-report.pdf"');
      res.send(pdfBuffer);
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ message: "Failed to generate PDF report" });
    }
  });

  app.post("/api/reports/csv", async (req, res) => {
    try {
      const analytics = await storage.getLatestAnalyticsData();
      const insights = await storage.getRecentAiInsights(10);
      const recommendations = await storage.getTopRecommendations(10);

      if (!analytics) {
        return res.status(404).json({ message: "No analytics data available" });
      }

      const csvBuffer = await reportGenerator.generateCSVReport({
        analytics,
        insights,
        recommendations,
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="analytics-data.csv"');
      res.send(csvBuffer);
    } catch (error) {
      console.error("CSV generation error:", error);
      res.status(500).json({ message: "Failed to generate CSV report" });
    }
  });

  app.post("/api/reports/excel", async (req, res) => {
    try {
      const analytics = await storage.getLatestAnalyticsData();
      const insights = await storage.getRecentAiInsights(10);
      const recommendations = await storage.getTopRecommendations(10);

      if (!analytics) {
        return res.status(404).json({ message: "No analytics data available" });
      }

      const excelBuffer = await reportGenerator.generateExcelReport({
        analytics,
        insights,
        recommendations,
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="analytics-report.xlsx"');
      res.send(excelBuffer);
    } catch (error) {
      console.error("Excel generation error:", error);
      res.status(500).json({ message: "Failed to generate Excel report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
