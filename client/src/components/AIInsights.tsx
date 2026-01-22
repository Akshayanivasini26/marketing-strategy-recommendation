import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Brain, Lightbulb, AlertTriangle, ThumbsUp, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type AiInsight } from "@shared/schema";

interface AIInsightsProps {
  insights?: AiInsight[];
  isLoading: boolean;
}

export default function AIInsights({ insights, isLoading }: AIInsightsProps) {
  const queryClient = useQueryClient();
  
  const generateInsightsMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/insights/generate'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/insights'] });
    },
  });

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return AlertTriangle;
      case 'success':
        return ThumbsUp;
      default:
        return Lightbulb;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'border-warning bg-warning/5';
      case 'success':
        return 'border-success bg-success/5';
      default:
        return 'border-primary bg-primary/5';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-success text-success-foreground';
      case 'medium':
        return 'bg-warning text-warning-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-secondary to-primary rounded-lg flex items-center justify-center mr-3">
              <Brain className="text-white h-5 w-5" />
            </div>
            <Skeleton className="h-6 w-48" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border-l-4 border-gray-200 bg-gray-50 p-4 rounded-r-lg">
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-3" />
              <div className="flex space-x-4">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-secondary to-primary rounded-lg flex items-center justify-center mr-3">
              <Brain className="text-white h-5 w-5" />
            </div>
            <CardTitle data-testid="ai-insights-title">AI Analysis & Insights</CardTitle>
          </div>
          <div className="text-sm text-gray-500">
            Updated 2 hours ago
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights && insights.length > 0 ? (
            insights.map((insight) => {
              const IconComponent = getInsightIcon(insight.type);
              return (
                <div 
                  key={insight.id} 
                  className={`border-l-4 p-4 rounded-r-lg ${getInsightColor(insight.type)}`}
                  data-testid={`insight-${insight.id}`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <IconComponent className="h-5 w-5 mt-1" />
                    </div>
                    <div className="ml-3 flex-1">
                      <h4 className="font-semibold text-gray-900" data-testid={`insight-title-${insight.id}`}>
                        {insight.title}
                      </h4>
                      <p className="text-gray-700 mt-1" data-testid={`insight-description-${insight.id}`}>
                        {insight.description}
                      </p>
                      <div className="mt-3 flex items-center space-x-4">
                        <Badge className={getImpactColor(insight.impact)} data-testid={`insight-impact-${insight.id}`}>
                          Impact: {insight.impact}
                        </Badge>
                        <span className="text-sm text-gray-500" data-testid={`insight-confidence-${insight.id}`}>
                          Confidence: {(insight.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500" data-testid="no-insights">No insights available</p>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <Button 
            className="w-full bg-gradient-to-r from-secondary to-primary hover:opacity-90"
            onClick={() => generateInsightsMutation.mutate()}
            disabled={generateInsightsMutation.isPending}
            data-testid="button-generate-insights"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {generateInsightsMutation.isPending ? 'Generating...' : 'Generate New AI Insights'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
