import { Brain, TrendingUp, BarChart3, Lightbulb, Megaphone, Download, Settings } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
            <Brain className="text-white text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">AgenticAI</h1>
            <p className="text-sm text-gray-500">Analytics Suite</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6">
        <div className="px-6 mb-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-700 text-sm font-medium" data-testid="connection-status">
                Connected to GA4
              </span>
            </div>
            <p className="text-green-600 text-xs mt-1">analyzing: yoursite.com</p>
          </div>
        </div>
        
        <ul className="space-y-1 px-3">
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 bg-primary text-white rounded-lg font-medium"
              data-testid="nav-dashboard"
            >
              <TrendingUp className="mr-3 h-5 w-5" />
              Dashboard
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              data-testid="nav-analytics"
            >
              <BarChart3 className="mr-3 h-5 w-5" />
              Analytics
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              data-testid="nav-insights"
            >
              <Brain className="mr-3 h-5 w-5" />
              AI Insights
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              data-testid="nav-recommendations"
            >
              <Megaphone className="mr-3 h-5 w-5" />
              Recommendations
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              data-testid="nav-reports"
            >
              <Download className="mr-3 h-5 w-5" />
              Reports
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              data-testid="nav-settings"
            >
              <Settings className="mr-3 h-5 w-5" />
              Settings
            </a>
          </li>
        </ul>
      </nav>
      
      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gradient-to-r from-secondary to-primary rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-2">AI Analysis</h3>
          <p className="text-sm opacity-90">Next update in:</p>
          <p className="text-lg font-bold" data-testid="next-update">2h 34m</p>
        </div>
      </div>
    </aside>
  );
}
