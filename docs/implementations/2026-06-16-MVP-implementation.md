# Interview Tracker -- MVP Implementation Plan

## 1. Overview

This document outlines a complete implementation plan for the Interview
Tracker MVP using a monorepo architecture with Supabase, FastAPI, and
React.

The system enables: - Supabase Auth-based authentication - CRUD job
application tracking - Row Level Security (RLS)-protected database
access - Backend API layer for validation + proxying Supabase calls -
React + Ant Design frontend

------------------------------------------------------------------------

## 2. Implementation Phases

### Phase 1: Project Setup (Monorepo)

-   Initialize GitHub repo
-   Create structure:
    -   frontend (Vite + React + TS)
    -   backend (FastAPI)
    -   infra (optional Terraform / scripts)
    -   .github (CI/CD workflows)
-   Configure shared linting + formatting:
    -   ESLint (frontend)
    -   Black + Ruff (backend)

------------------------------------------------------------------------

### Phase 2: Supabase Setup

#### 2.1 Project Initialization

-   Create Supabase project
-   Enable Auth providers (email/password)

#### 2.2 Database Schema

``` sql
CREATE TABLE applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  company text NOT NULL,
  position text NOT NULL,
  status text NOT NULL,
  application_date date,
  notes text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

#### 2.3 Row Level Security (RLS)

``` sql
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select own apps"
ON applications FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "insert own apps"
ON applications FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "update own apps"
ON applications FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "delete own apps"
ON applications FOR DELETE
USING (user_id = auth.uid());
```

------------------------------------------------------------------------

## 3. Authentication Flow

1.  User signs in via Supabase Auth (frontend)
2.  Supabase returns JWT access token
3.  Frontend attaches token:

```{=html}
<!-- -->
```
    Authorization: Bearer <JWT>

4.  Backend:

-   Verifies JWT using Supabase JWT secret
-   Extracts `user_id`
-   Enforces user-scoped operations

------------------------------------------------------------------------

## 4. Backend (FastAPI)

### 4.1 Responsibilities

-   JWT validation
-   User identity extraction
-   Proxy requests to Supabase PostgREST
-   Optional request validation layer

### 4.2 Project Structure

    backend/
      app/
        main.py
        routes/
          applications.py
        services/
          supabase.py
          auth.py
        core/
          config.py
          security.py

### 4.3 Key Dependencies

-   fastapi
-   uvicorn
-   python-jose
-   httpx
-   pydantic

### 4.4 API Endpoints

  Method   Endpoint             Description
  -------- -------------------- ------------------------
  GET      /applications        List user applications
  GET      /applications/{id}   Get single application
  POST     /applications        Create application
  PUT      /applications/{id}   Update application
  DELETE   /applications/{id}   Delete application

------------------------------------------------------------------------

## 5. Frontend (React + Vite)

### 5.1 Structure

    frontend/
      src/
        pages/
        components/
        services/
        hooks/
        store/

### 5.2 Key Pages

-   Login
-   Signup
-   Applications Dashboard

### 5.3 UI Components

-   Ant Design Table (main dashboard)
-   Modal forms for CRUD
-   Search + filter bar

### 5.4 Supabase Client Setup

-   Uses publishable key only
-   Handles auth session + JWT retrieval

------------------------------------------------------------------------

## 6. Frontend API Layer

``` ts
src/services/api.ts
```

Functions: - getApplications() - createApplication() -
updateApplication() - deleteApplication()

All requests include:

    Authorization: Bearer <JWT>

------------------------------------------------------------------------

## 7. CI/CD Pipeline

### 7.1 Frontend (Vercel)

Trigger: - Push to `main` affecting `/frontend`

Steps: - Install dependencies - Build Vite app - Deploy to Vercel

### 7.2 Backend (Render)

Trigger: - Push to `/backend`

Steps: - Install dependencies - Run tests - Deploy FastAPI service

------------------------------------------------------------------------

## 8. Environment Variables

### Frontend

    VITE_SUPABASE_URL=
    VITE_SUPABASE_PUBLISHABLE_KEY=
    VITE_API_URL=

### Backend

    SUPABASE_URL=
    SUPABASE_SERVICE_ROLE_KEY=
    SUPABASE_JWT_SECRET=

------------------------------------------------------------------------

## 9. Security Model

### 9.1 Defense Layers

1.  Supabase RLS (primary)
2.  JWT validation in backend
3.  Scoped queries using user_id

### 9.2 Key Rules

-   Never expose service role key in frontend
-   Always enforce user_id filtering
-   Validate JWT on every request

------------------------------------------------------------------------

## 10. Local Development Workflow

### Start Supabase locally (optional)

-   Supabase CLI for local DB

### Start backend

    uvicorn app.main:app --reload

### Start frontend

    npm run dev

------------------------------------------------------------------------

## 11. Deployment Workflow

### Step 1

Push code to GitHub

### Step 2

Frontend auto-deploys to Vercel

### Step 3

Backend deploys to Render via webhook

### Step 4

Supabase manages DB + Auth

------------------------------------------------------------------------

## 12. Testing Strategy

### Backend

-   pytest for API endpoints
-   JWT validation tests

### Frontend

-   React Testing Library
-   Component smoke tests

------------------------------------------------------------------------

## 13. Milestones

### Milestone 1

-   Supabase setup + schema + RLS

### Milestone 2

-   Backend CRUD API

### Milestone 3

-   Frontend dashboard + auth

### Milestone 4

-   CI/CD + deployment

------------------------------------------------------------------------

## 14. Future Enhancements

-   Resume upload parsing
-   Interview reminders
-   Analytics dashboard
-   Job scraping integration
