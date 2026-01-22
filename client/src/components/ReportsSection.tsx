import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FileText, FileSpreadsheet, Download } from "lucide-react";

interface ReportsSectionProps {
  onExport: (format: 'pdf' | 'csv' | 'excel') => void;
}

export default function ReportsSection({ onExport }: ReportsSectionProps) {
  const reports = [
    {
      title: "Executive Summary",
      description: "PDF report with key insights",
      icon: FileText,
      format: 'pdf' as const,
      color: "bg-red-500 hover:bg-red-600",
      testId: "download-pdf"
    },
    {
      title: "Raw Data Export",
      description: "Excel file with all metrics",
      icon: FileSpreadsheet,
      format: 'excel' as const,
      color: "bg-green-600 hover:bg-green-700",
      testId: "download-excel"
    },
    {
      title: "Analytics Data",
      description: "CSV export for analysis",
      icon: FileSpreadsheet,
      format: 'csv' as const,
      color: "bg-blue-500 hover:bg-blue-600",
      testId: "download-csv"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle data-testid="reports-title">Quick Reports & Downloads</CardTitle>
          <span className="text-sm text-gray-500">
            Last generated: <span data-testid="last-generated">Today, 2:30 PM</span>
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {reports.map((report) => (
            <div key={report.format} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center mb-3">
                <report.icon className="text-xl mr-3 h-6 w-6" />
                <div>
                  <h4 className="font-semibold text-gray-900" data-testid={`report-title-${report.format}`}>
                    {report.title}
                  </h4>
                  <p className="text-sm text-gray-600">{report.description}</p>
                </div>
              </div>
              <Button 
                className={`w-full text-white transition-colors ${report.color}`}
                onClick={() => onExport(report.format)}
                data-testid={report.testId}
              >
                <Download className="mr-2 h-4 w-4" />
                Download {report.format.toUpperCase()}
              </Button>
            </div>
          ))}
        </div>

        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">Automated Reports</h4>
              <p className="text-sm text-gray-600">Weekly reports sent to your email</p>
            </div>
            <Switch defaultChecked data-testid="switch-auto-reports" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
