# Discord Bot Developer Portfolio

## Overview

This is a full-stack Discord bot developer portfolio website built with a React frontend and Express.js backend. The application showcases Discord bots, displays developer information fetched from Discord's API, and includes an admin panel for content management. The site features a modern, dark-themed design with glassmorphism effects and comprehensive bot management capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation via Hookform Resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured error handling
- **Session Management**: Express sessions with PostgreSQL store (connect-pg-simple)
- **Password Hashing**: bcrypt for secure password storage
- **Development**: Hot reloading with Vite integration for full-stack development

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Drizzle Kit for migrations and schema push
- **Tables**: Users, Discord bots, site content, and Discord user data
- **Storage Fallback**: In-memory storage implementation for development

### Authentication & Security
- **Admin Authentication**: Password-based login system
- **Password Security**: bcrypt hashing with salt rounds
- **Session Storage**: PostgreSQL-backed sessions for persistent login state
- **CORS Handling**: Configured for cross-origin requests in development

### External Integrations
- **Discord API**: Real-time user data fetching with caching mechanism
- **Avatar Service**: Discord CDN for user avatars with fallback to default avatars
- **Bot Management**: Integration endpoints for Discord bot statistics and management

### Data Management
- **Caching Strategy**: One-hour cache for Discord user data to reduce API calls
- **Content Management**: Dynamic site content with admin editing capabilities
- **Bot Portfolio**: Full CRUD operations for Discord bot showcase
- **Data Validation**: Zod schemas for runtime type checking and validation

### Development & Deployment
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Development Tools**: TypeScript strict mode, Replit integration plugins
- **Code Organization**: Shared types and schemas between frontend and backend
- **Asset Management**: Vite-based asset resolution with custom aliases