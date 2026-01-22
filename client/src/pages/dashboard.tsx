import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import MetricsOverview from "@/components/MetricsOverview";
import TrafficChart from "@/components/TrafficChart";
import SourcesChart from "@/components/SourcesChart";
import AIInsights from "@/components/AIInsights";
import Recommendations from "@/components/Recommendations";
import ReportsSection from "@/components/ReportsSection";
import LoadingOverlay from "@/components/LoadingOverlay";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Download, RefreshCw, ChevronDown } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: analyticsData, isLoading: analyticsLoading, refetch: refetchAnalytics } = useQuery({
    queryKey: ['/api/analytics/latest'],
  });

  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['/api/insights'],
  });

  const { data: recommendations, isLoading: recommendationsLoading } = useQuery({
    queryKey: ['/api/recommendations'],
  });

  const handleRefreshData = async () => {
    setIsRefreshing(true);
    try {
      await apiRequest('POST', '/api/analytics/refresh');
      await refetchAnalytics();
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'csv' | 'excel') => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/reports/${format}`, { method: 'POST' });
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-report.${format === 'excel' ? 'xlsx' : format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error(`Failed to export ${format}:`, error);
    } finally {
      setIsExporting(false);
    }
  };

  const isLoading = analyticsLoading || insightsLoading || recommendationsLoading;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900" data-testid="dashboard-title">
                  Website Analytics Dashboard
                </h2>
                <p className="text-gray-600 mt-1">
                  Real-time insights and AI-powered recommendations
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  variant="outline" 
                  onClick={handleRefreshData}
                  disabled={isRefreshing}
                  data-testid="button-refresh"
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                  Refresh Data
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button data-testid="button-export">
                      <Download className="mr-2 h-4 w-4" />
                      Export Report
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleExport('pdf')} data-testid="menu-export-pdf">
                      PDF Report
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('csv')} data-testid="menu-export-csv">
                      CSV Data
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('excel')} data-testid="menu-export-excel">
                      Excel Report
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 space-y-6">
          {/* Metrics Overview */}
          <MetricsOverview data={analyticsData} isLoading={analyticsLoading} />

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TrafficChart data={analyticsData} isLoading={analyticsLoading} />
            <SourcesChart data={analyticsData} isLoading={analyticsLoading} />
          </div>

          {/* AI Insights and Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AIInsights insights={insights} isLoading={insightsLoading} />
            </div>
            <Recommendations recommendations={recommendations} isLoading={recommendationsLoading} />
          </div>

          {/* Reports Section */}
          <ReportsSection onExport={handleExport} />
        </div>
      </main>

      <LoadingOverlay 
        isVisible={isRefreshing || isExporting} 
        title={isRefreshing ? "Refreshing Data" : "Generating Report"}
        message={isRefreshing ? "Fetching latest analytics data..." : "Preparing your download..."}
      />
    </div>
  );
}
