import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Eye, TrendingUp, Target } from "lucide-react";
import { type AnalyticsData } from "@shared/schema";

interface MetricsOverviewProps {
  data?: AnalyticsData;
  isLoading: boolean;
}

export default function MetricsOverview({ data, isLoading }: MetricsOverviewProps) {
  const metrics = [
    {
      title: "Total Visitors",
      value: data?.totalVisitors || 0,
      change: "+12.5%",
      icon: Users,
      color: "blue",
      testId: "metric-visitors"
    },
    {
      title: "Page Views", 
      value: data?.pageViews || 0,
      change: "+8.2%",
      icon: Eye,
      color: "green",
      testId: "metric-pageviews"
    },
    {
      title: "Bounce Rate",
      value: data ? `${data.bounceRate.toFixed(1)}%` : "0%",
      change: "-2.1%",
      icon: TrendingUp,
      color: "yellow",
      testId: "metric-bounce"
    },
    {
      title: "Conversion Rate",
      value: data ? `${data.conversionRate.toFixed(2)}%` : "0%", 
      change: "+0.4%",
      icon: Target,
      color: "purple",
      testId: "metric-conversion"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: "bg-blue-100 text-primary",
      green: "bg-green-100 text-success",
      yellow: "bg-yellow-100 text-warning",
      purple: "bg-purple-100 text-secondary"
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="w-12 h-12 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{metric.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2" data-testid={metric.testId}>
                  {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="h-4 w-4 text-success mr-1" />
                  <span className="text-success text-sm font-medium">{metric.change}</span>
                  <span className="text-gray-500 text-sm ml-1">vs last month</span>
                </div>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorClasses(metric.color)}`}>
                <metric.icon className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
