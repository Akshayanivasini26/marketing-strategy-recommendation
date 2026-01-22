import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star } from "lucide-react";
import { type Recommendation } from "@shared/schema";

interface RecommendationsProps {
  recommendations?: Recommendation[];
  isLoading: boolean;
}

export default function Recommendations({ recommendations, isLoading }: RecommendationsProps) {
  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low':
        return 'text-success';
      case 'medium':
        return 'text-warning';
      case 'high':
        return 'text-destructive';
      default:
        return 'text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-3" />
              <div className="flex justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const topRecommendation = recommendations?.[0];
  const otherRecommendations = recommendations?.slice(1) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="recommendations-title">Marketing Recommendations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topRecommendation && (
            <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-lg p-4" data-testid="top-recommendation">
              <div className="flex items-center mb-2">
                <Star className="mr-2 h-4 w-4" />
                <span className="font-semibold text-sm">TOP RECOMMENDATION</span>
              </div>
              <h4 className="font-semibold mb-2" data-testid={`recommendation-title-${topRecommendation.id}`}>
                {topRecommendation.title}
              </h4>
              <p className="text-sm opacity-90 mb-3" data-testid={`recommendation-description-${topRecommendation.id}`}>
                {topRecommendation.description}
              </p>
              <div className="flex items-center justify-between text-sm">
                <span data-testid={`recommendation-impact-${topRecommendation.id}`}>
                  {topRecommendation.impact}
                </span>
                <span data-testid={`recommendation-effort-${topRecommendation.id}`}>
                  {topRecommendation.effort} effort
                </span>
              </div>
            </div>
          )}

          {otherRecommendations.map((recommendation) => (
            <div key={recommendation.id} className="border border-gray-200 rounded-lg p-4" data-testid={`recommendation-${recommendation.id}`}>
              <h4 className="font-semibold text-gray-900 mb-2" data-testid={`recommendation-title-${recommendation.id}`}>
                {recommendation.title}
              </h4>
              <p className="text-sm text-gray-700 mb-3" data-testid={`recommendation-description-${recommendation.id}`}>
                {recommendation.description}
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-success font-medium" data-testid={`recommendation-impact-${recommendation.id}`}>
                  {recommendation.impact}
                </span>
                <span className={getEffortColor(recommendation.effort)} data-testid={`recommendation-effort-${recommendation.id}`}>
                  {recommendation.effort} effort
                </span>
              </div>
            </div>
          ))}

          {(!recommendations || recommendations.length === 0) && (
            <div className="text-center py-8">
              <p className="text-gray-500" data-testid="no-recommendations">No recommendations available</p>
            </div>
          )}
        </div>

        <Button 
          variant="outline" 
          className="w-full mt-6 border-2 border-primary text-primary hover:bg-primary hover:text-white"
          data-testid="button-view-all"
        >
          View All Recommendations
        </Button>
      </CardContent>
    </Card>
  );
}
