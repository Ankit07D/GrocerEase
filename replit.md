# Overview

This is a full-stack grocery list management application built with React, Express, and PostgreSQL. The app allows users to create, manage, and organize grocery lists with items that can be marked as completed and priced. It features a modern mobile-first design using shadcn/ui components and Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 10, 2025)
- Updated edit screen: removed "Add to list" option, made quantity numeric input, added unit dropdown (gram, kg, ml, liter), changed price to "per unit"
- Removed blue + button from header, changed green floating action button to create lists only (not items)
- Fixed schema validation to accept numeric values for quantity and price fields
- Updated grocery item schema to use separate quantity (number), unit (text), and price (number) fields

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript in SPA mode
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite with React plugin for fast development and optimized builds

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API with JSON responses
- **Request Handling**: Express middleware for JSON parsing, URL encoding, and request logging
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Validation**: Zod schemas for request validation and type safety

## Data Storage
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database queries and migrations
- **Schema**: Two main tables - grocery_lists and grocery_items with foreign key relationships
- **Migrations**: Drizzle Kit for database schema management and versioning

## Storage Layer Design
- **Interface Pattern**: IStorage interface defines contract for data operations
- **Implementation**: MemStorage class provides in-memory storage for development
- **Data Models**: Strongly typed models using Drizzle's inferred types
- **CRUD Operations**: Full CRUD support for both grocery lists and items

## Development Environment
- **Monorepo Structure**: Client and server code in same repository with shared types
- **Hot Reload**: Vite dev server with HMR for frontend, tsx for backend development
- **Path Aliases**: TypeScript path mapping for clean imports (@/, @shared/)
- **Build Process**: Separate build processes for client (Vite) and server (esbuild)

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Database URL**: Environment variable configuration for database connection

## UI and Styling
- **Radix UI**: Headless UI components for accessibility and behavior
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: SVG icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

## Development Tools
- **Replit Integration**: Vite plugins for Replit development environment
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript**: Type checking and compilation for both frontend and backend