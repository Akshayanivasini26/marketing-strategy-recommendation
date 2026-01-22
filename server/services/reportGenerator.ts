import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
import { createArrayCsvWriter } from 'csv-writer';
import { type AnalyticsData, type AiInsight, type Recommendation } from '@shared/schema';
import { PassThrough } from 'stream';

interface ReportData {
  analytics: AnalyticsData;
  insights: AiInsight[];
  recommendations: Recommendation[];
}

class ReportGenerator {
  async generatePDFReport(data: ReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const buffers: Buffer[] = [];
        
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        // Header
        doc.fontSize(24).text('Website Analytics Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });
        doc.moveDown(2);

        // Key Metrics
        doc.fontSize(16).text('Key Metrics Overview', { underline: true });
        doc.moveDown();
        doc.fontSize(12);
        doc.text(`Total Visitors: ${data.analytics.totalVisitors.toLocaleString()}`);
        doc.text(`Page Views: ${data.analytics.pageViews.toLocaleString()}`);
        doc.text(`Bounce Rate: ${data.analytics.bounceRate.toFixed(1)}%`);
        doc.text(`Conversion Rate: ${data.analytics.conversionRate.toFixed(2)}%`);
        doc.moveDown(2);

        // AI Insights
        doc.fontSize(16).text('AI-Generated Insights', { underline: true });
        doc.moveDown();
        data.insights.forEach((insight, index) => {
          doc.fontSize(12);
          doc.text(`${index + 1}. ${insight.title}`, { continued: false });
          doc.fontSize(10);
          doc.text(insight.description, { indent: 20 });
          doc.text(`Impact: ${insight.impact} | Confidence: ${(insight.confidence * 100).toFixed(0)}%`, { indent: 20 });
          doc.moveDown();
        });

        // Recommendations
        doc.addPage();
        doc.fontSize(16).text('Marketing Recommendations', { underline: true });
        doc.moveDown();
        data.recommendations.forEach((rec, index) => {
          doc.fontSize(12);
          doc.text(`${index + 1}. ${rec.title}`, { continued: false });
          doc.fontSize(10);
          doc.text(rec.description, { indent: 20 });
          doc.text(`Impact: ${rec.impact} | Effort: ${rec.effort}`, { indent: 20 });
          doc.moveDown();
        });

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  async generateCSVReport(data: ReportData): Promise<Buffer> {
    const records = [
      ['Metric', 'Value'],
      ['Total Visitors', data.analytics.totalVisitors.toString()],
      ['Page Views', data.analytics.pageViews.toString()],
      ['Bounce Rate', `${data.analytics.bounceRate.toFixed(1)}%`],
      ['Conversion Rate', `${data.analytics.conversionRate.toFixed(2)}%`],
      ['Report Date', new Date(data.analytics.date).toLocaleDateString()],
      [],
      ['AI Insights'],
      ['Title', 'Description', 'Type', 'Impact', 'Confidence'],
      ...data.insights.map(insight => [
        insight.title,
        insight.description,
        insight.type,
        insight.impact,
        `${(insight.confidence * 100).toFixed(0)}%`
      ]),
      [],
      ['Recommendations'],
      ['Title', 'Description', 'Impact', 'Effort', 'Priority'],
      ...data.recommendations.map(rec => [
        rec.title,
        rec.description,
        rec.impact,
        rec.effort,
        rec.priority.toString()
      ])
    ];

    const stream = new PassThrough();
    const csvWriter = createArrayCsvWriter({
      path: stream,
      header: []
    });

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', chunk => chunks.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);

      csvWriter.writeRecords(records).then(() => {
        stream.end();
      }).catch(reject);
    });
  }

  async generateExcelReport(data: ReportData): Promise<Buffer> {
    const workbook = XLSX.utils.book_new();

    // Overview Sheet
    const overviewData = [
      ['Metric', 'Value'],
      ['Total Visitors', data.analytics.totalVisitors],
      ['Page Views', data.analytics.pageViews],
      ['Bounce Rate', `${data.analytics.bounceRate.toFixed(1)}%`],
      ['Conversion Rate', `${data.analytics.conversionRate.toFixed(2)}%`],
      ['Report Date', new Date(data.analytics.date).toLocaleDateString()]
    ];
    const overviewSheet = XLSX.utils.aoa_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(workbook, overviewSheet, 'Overview');

    // Insights Sheet
    const insightsData = [
      ['Title', 'Description', 'Type', 'Impact', 'Confidence'],
      ...data.insights.map(insight => [
        insight.title,
        insight.description,
        insight.type,
        insight.impact,
        `${(insight.confidence * 100).toFixed(0)}%`
      ])
    ];
    const insightsSheet = XLSX.utils.aoa_to_sheet(insightsData);
    XLSX.utils.book_append_sheet(workbook, insightsSheet, 'AI Insights');

    // Recommendations Sheet
    const recommendationsData = [
      ['Title', 'Description', 'Impact', 'Effort', 'Priority'],
      ...data.recommendations.map(rec => [
        rec.title,
        rec.description,
        rec.impact,
        rec.effort,
        rec.priority
      ])
    ];
    const recommendationsSheet = XLSX.utils.aoa_to_sheet(recommendationsData);
    XLSX.utils.book_append_sheet(workbook, recommendationsSheet, 'Recommendations');

    // Traffic Sources Sheet
    if (data.analytics.trafficSources) {
      const sourcesData = [
        ['Source', 'Visitors'],
        ...Object.entries(data.analytics.trafficSources as Record<string, number>)
      ];
      const sourcesSheet = XLSX.utils.aoa_to_sheet(sourcesData);
      XLSX.utils.book_append_sheet(workbook, sourcesSheet, 'Traffic Sources');
    }

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }
}

export const reportGenerator = new ReportGenerator();
