import { google } from 'googleapis';

interface GoogleAnalyticsData {
  totalVisitors: number;
  pageViews: number;
  bounceRate: number;
  conversionRate: number;
  trafficSources: Record<string, number>;
  dailyTraffic: Array<{ date: string; visitors: number; pageViews: number }>;
}

class GoogleAnalyticsService {
  private analytics: any;
  private propertyId: string;

  constructor() {
    this.propertyId = process.env.GA4_PROPERTY_ID || '';
    this.initializeAnalytics();
  }

  private async initializeAnalytics() {
    try {
      const auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: process.env.GOOGLE_CLIENT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
      });

      this.analytics = google.analyticsdata({
        version: 'v1beta',
        auth,
      });
    } catch (error) {
      console.error('Failed to initialize Google Analytics:', error);
    }
  }

  async fetchAnalyticsData(startDate: string = '30daysAgo', endDate: string = 'today'): Promise<GoogleAnalyticsData> {
    if (!this.analytics || !this.propertyId) {
      throw new Error('Google Analytics not properly configured');
    }

    try {
      // Fetch main metrics
      const metricsResponse = await this.analytics.properties.runReport({
        property: `properties/${this.propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate }],
          metrics: [
            { name: 'activeUsers' },
            { name: 'screenPageViews' },
            { name: 'bounceRate' },
            { name: 'conversions' },
          ],
        },
      });

      // Fetch traffic sources
      const sourcesResponse = await this.analytics.properties.runReport({
        property: `properties/${this.propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate }],
          dimensions: [{ name: 'sessionDefaultChannelGroup' }],
          metrics: [{ name: 'activeUsers' }],
        },
      });

      // Fetch daily traffic
      const dailyResponse = await this.analytics.properties.runReport({
        property: `properties/${this.propertyId}`,
        requestBody: {
          dateRanges: [{ startDate, endDate }],
          dimensions: [{ name: 'date' }],
          metrics: [
            { name: 'activeUsers' },
            { name: 'screenPageViews' },
          ],
          orderBys: [{ dimension: { dimensionName: 'date' } }],
        },
      });

      // Process the data
      const mainData = metricsResponse.data.rows?.[0];
      const totalVisitors = parseInt(mainData?.metricValues?.[0]?.value || '0');
      const pageViews = parseInt(mainData?.metricValues?.[1]?.value || '0');
      const bounceRate = parseFloat(mainData?.metricValues?.[2]?.value || '0');
      const conversions = parseInt(mainData?.metricValues?.[3]?.value || '0');
      const conversionRate = totalVisitors > 0 ? (conversions / totalVisitors) * 100 : 0;

      // Process traffic sources
      const trafficSources: Record<string, number> = {};
      sourcesResponse.data.rows?.forEach(row => {
        const source = row.dimensionValues?.[0]?.value || 'Unknown';
        const users = parseInt(row.metricValues?.[0]?.value || '0');
        trafficSources[source] = users;
      });

      // Process daily traffic
      const dailyTraffic = dailyResponse.data.rows?.map(row => ({
        date: row.dimensionValues?.[0]?.value || '',
        visitors: parseInt(row.metricValues?.[0]?.value || '0'),
        pageViews: parseInt(row.metricValues?.[1]?.value || '0'),
      })) || [];

      return {
        totalVisitors,
        pageViews,
        bounceRate,
        conversionRate,
        trafficSources,
        dailyTraffic,
      };
    } catch (error) {
      console.error('Error fetching Google Analytics data:', error);
      throw new Error('Failed to fetch analytics data');
    }
  }
}

export const googleAnalyticsService = new GoogleAnalyticsService();
