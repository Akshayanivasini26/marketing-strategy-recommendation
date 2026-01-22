# marketing-strategy-recommendation

## Overview

A modern web analytics dashboard that integrates Google Analytics data with AI-powered insights and recommendations. The application provides real-time analytics visualization, automated data collection, and intelligent analysis using OpenAI's GPT models. Built with a full-stack TypeScript architecture, it features a React frontend with shadcn/ui components and an Express.js backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Recharts for data visualization (line charts, pie charts)

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API endpoints following conventional patterns
- **Database ORM**: Drizzle ORM with type-safe database operations
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development
- **Error Handling**: Centralized error handling middleware with structured error responses

### Database Schema
The application uses PostgreSQL with four main entities:
- **Analytics Data**: Stores daily metrics including visitors, page views, bounce rate, conversion rate, and traffic sources
- **AI Insights**: Generated analysis with confidence scores and impact levels
- **Recommendations**: Actionable suggestions with priority and effort ratings  
- **Users**: Basic authentication system (currently unused but schema ready)

### Authentication and Authorization
- Schema includes user authentication structure
- Session management configured with connect-pg-simple
- Currently operates without authentication (development mode)

### AI Integration
- **OpenAI Integration**: Uses GPT-4o model for generating insights and recommendations
- **Automated Analysis**: Processes analytics data to identify trends and opportunities
- **Structured Output**: AI responses formatted as typed objects matching database schema

### Data Processing Pipeline
1. **Data Collection**: Fetches analytics data from Google Analytics 4 API
2. **Storage**: Persists data using Drizzle ORM with PostgreSQL
3. **AI Analysis**: Processes stored data through OpenAI API
4. **Insight Generation**: Creates actionable insights and recommendations
5. **Report Generation**: Supports PDF, Excel, and CSV export formats

## External Dependencies

### Third-Party Services
- **Google Analytics 4**: Primary data source for website analytics
- **OpenAI API**: GPT-4o model for AI insights generation
- **Neon Database**: PostgreSQL hosting service (configured for production)

### Key Libraries
- **Database**: Drizzle ORM, @neondatabase/serverless, connect-pg-simple
- **UI Framework**: React, @radix-ui components, shadcn/ui
- **Data Visualization**: Recharts for charts and graphs
- **AI/ML**: OpenAI SDK for GPT integration
- **Styling**: Tailwind CSS, class-variance-authority for component variants
- **Development**: Vite, TypeScript, ESBuild for production builds
- **File Processing**: PDFKit for reports, csv-writer, xlsx for data export

### Environment Configuration
- Google Analytics service account credentials (client email, private key)
- OpenAI API key for AI functionality
- PostgreSQL database URL for data persistence
- Google Analytics 4 property ID for data collection