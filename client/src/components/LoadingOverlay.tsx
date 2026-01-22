import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";

interface LoadingOverlayProps {
  isVisible: boolean;
  title?: string;
  message?: string;
}

export default function LoadingOverlay({ 
  isVisible, 
  title = "Processing Data", 
  message = "Please wait while we process your request..." 
}: LoadingOverlayProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isVisible) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          return newProgress >= 100 ? 100 : newProgress;
        });
      }, 300);

      return () => clearInterval(interval);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="loading-overlay">
      <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4">
        <div className="flex items-center justify-center mb-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
        <h3 className="text-lg font-semibold text-center mb-2" data-testid="loading-title">
          {title}
        </h3>
        <p className="text-gray-600 text-center mb-4" data-testid="loading-message">
          {message}
        </p>
        <Progress value={progress} className="mb-2" />
        <p className="text-center text-sm text-gray-500" data-testid="loading-progress">
          {Math.floor(progress)}% complete
        </p>
      </div>
    </div>
  );
}
