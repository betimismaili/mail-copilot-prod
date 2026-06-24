# Mail Copilot - AI Email Management System

An AI-powered Gmail management system built for Van Berg Makelaardij, a Dutch real estate agency. This application intelligently categorizes incoming emails and generates Dutch draft replies using user-configurable AI rules, while maintaining strict human oversight.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Setup Instructions](#setup-instructions)
- [How It Works](#how-it-works)
- [Presentation Guide](#presentation-guide)

---

## 🎯 Project Overview

### The Problem
Van Berg Makelaardij receives approximately 400 emails daily that require:
- Manual triage and categorization
- Repetitive responses to similar inquiries
- Time-consuming email management

### The Solution
An AI copilot that:
- **Categorizes** emails automatically using LLM
- **Generates** Dutch draft replies based on user-defined rules
- **Maintains** human control (no auto-send, user approves all drafts)
- **Respects** business rules (owner controls categorization logic)

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Client (Browser)                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────────────┐   │
│  │ Login Page │  │ Dashboard  │  │ Categories Manager │   │
│  └────────────┘  └────────────┘  └────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
┌──────────────────────┴──────────────────────────────────────┐
│              Next.js 16 Server (App Router)                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Server Actions & API Routes                 │   │
│  │  • OAuth Flow  • Email Ingestion  • Draft Review   │   │
│  └─────────────────────────────────────────────────────┘   │
└──┬─────────┬──────────────┬─────────────┬─────────────────┘
   │         │              │             │
   │         │              │             │
┌──▼─────┐ ┌▼──────────┐ ┌▼──────────┐ ┌▼──────────┐
│ Google │ │ Supabase  │ │ OpenAI/   │ │ Vercel    │
│ Gmail  │ │ PostgreSQL│ │ Claude    │ │ Cron      │
│  API   │ │ (+ RLS)   │ │   API     │ │  Jobs     │
└────────┘ └───────────┘ └───────────┘ └───────────┘
```

### Data Flow

1. **Authentication**: User logs in via Google OAuth → tokens encrypted and stored in Supabase
2. **Email Ingestion**: Vercel Cron (every 5 min) → fetches unread emails → stores in DB
3. **AI Classification**: For each email → LLM categorizes + generates Dutch draft → stored in DB
4. **Review**: User sees drafts in dashboard → can approve/edit/skip
5. **Draft Saving**: Approved drafts → saved to Gmail Drafts folder (NOT sent)

---

## 🛠️ Technology Stack

### Frontend & Backend
- **Next.js 16** (App Router) - React framework with server components
- **TypeScript** - Type safety across entire stack
- **Tailwind CSS 4** - Utility-first styling
- **shadcn/ui** - Accessible component library

### Database & Auth
- **Supabase** - PostgreSQL with Row-Level Security (RLS)
- **Google OAuth 2.0** - Gmail access with refresh token management

### AI & External APIs
- **OpenAI GPT-4o** or **Anthropic Claude 3.5 Sonnet** - Email classification & Dutch draft generation
- **Gmail API** - Read emails, create drafts

### Form & Validation
- **react-hook-form** - Form state management
- **zod** - Schema validation

### Deployment
- **Vercel** - Hosting with cron job support

---

## ✨ Features

### Core Features (MVP)

✅ **OAuth 2.0 Authentication**
- Sign in with Google Workspace
- Secure token storage with encryption
- Automatic token refresh

✅ **Continuous Email Ingestion**
- Scheduled cron job (every 15 minutes)
- Idempotent processing (no duplicates)
- Automatic email processing with AI

✅ **AI-Driven Rules Engine**
- User-configurable categories
- Custom LLM prompt templates
- Variable interpolation (`{{senderName}}`, `{{subject}}`, `{{body}}`)

✅ **Intelligent Email Classification**
- LLM analyzes email content
- Matches to user-defined categories
- Generates Dutch draft replies
- Structured JSON output with reasoning

✅ **Review Dashboard**
- List of pending drafts
- Approve → saves to Gmail Drafts
- Edit → modify before saving
- Skip → mark as processed

✅ **Security**
- Row-Level Security (RLS) in database
- Encrypted OAuth tokens
- No secrets exposed to client
- Input validation with Zod

### Stretch Goals (Optional)

🔄 **Context Retrieval** - Fetch prior replies to same sender for better context
🚀 **Push Notifications** - Gmail Watch + Pub/Sub instead of polling
🧪 **AI Evaluation** - Test suite with LLM-as-judge for draft quality
🎨 **Polish** - Dark mode, keyboard shortcuts, statistics

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Google Cloud account (for OAuth credentials)
- Supabase account (free tier works)
- OpenAI API key

### Step 1: Clone and Install

```bash
cd mail-copilot
npm install
```

### Step 2: Set Up Supabase

1. Create a new Supabase project at https://supabase.com
2. Go to Project Settings → API → Copy your project URL and service role key
3. Run the database migrations:
   - Open Supabase SQL Editor
   - Run each migration file in order:
     - `supabase/migrations/001_initial_schema.sql`
     - `supabase/migrations/002_row_level_security.sql`
     - `supabase/migrations/003_seed_data.sql`
     - `supabase/migrations/004_fix_category_constraint.sql`

### Step 3: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. **Enable Gmail API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API" and click "Enable"
4. **Create OAuth 2.0 credentials**:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client ID"
   - Application type: "Web application"
   - Authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`
   - Copy Client ID and Client Secret
5. **Configure OAuth Consent Screen**:
   - Go to "APIs & Services" > "OAuth consent screen"
   - Add scopes: `gmail.readonly`, `gmail.modify`, `userinfo.email`, `userinfo.profile`
   - Add test users (your email addresses for testing)

### Step 4: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create new API key
3. Copy the key

### Step 5: Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in all values:

```env
# Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Authentication
JWT_SECRET=your_jwt_secret_minimum_32_characters
ENCRYPTION_KEY=your_encryption_key_64_hex_characters

# Google OAuth & Gmail
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# OpenAI
OPENAI_API_KEY=sk-...

# Cron (for automated email processing)
CRON_SECRET=your_random_cron_secret

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Generate secrets:**
```bash
# Generate JWT_SECRET (32+ characters)
openssl rand -base64 32

# Generate ENCRYPTION_KEY (64 hex characters)
openssl rand -hex 32

# Generate CRON_SECRET
openssl rand -hex 32
```

### Step 6: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Step 7: First-Time Usage

1. Click "Sign in with Google"
2. Grant Gmail permissions
3. You'll be redirected to dashboard
4. Default categories are automatically created
5. Click "Refresh Emails" to fetch your emails
6. Click "Process Emails" to classify and generate drafts
7. Click "Review Drafts" to see AI-generated replies

---

## 🔍 How It Works

### 1. User Authentication Flow

```
User clicks "Sign in with Google"
  ↓
Redirect to Google OAuth consent screen
  ↓
User grants gmail.readonly + gmail.modify permissions
  ↓
Google redirects back with authorization code
  ↓
Server exchanges code for access + refresh tokens
  ↓
Tokens encrypted using AES-256
  ↓
Stored in Supabase with RLS (user can only see their own tokens)
  ↓
User redirected to dashboard
```

### 2. Email Ingestion (Cron Job)

```
Every 15 minutes (Vercel Cron):
  ↓
For each authenticated user:
  - Fetch unread emails from Gmail API
  - Check if gmail_message_id already exists (idempotency)
  - Insert new emails into database
  - Classify with AI and generate drafts
  - Process up to 50 emails per batch
```

### 3. AI Classification Pipeline

```
For each unread email:
  ↓
Load user's categories from database
  ↓
Construct LLM prompt:
  - System: "You are an email assistant for a Dutch real estate agency"
  - Categories: List all user-defined categories with descriptions
  - Email: Subject, sender, body
  - Template variables replaced: {{senderName}} → actual name
  ↓
Send to OpenAI/Claude with JSON schema:
  {
    "category": "viewing-request",
    "draftSubject": "Re: Bezichtiging aanvraag",
    "draftBody": "Beste [naam],\n\n...",
    "reasoning": "Email mentions 'bezichtiging'..."
  }
  ↓
Validate JSON with Zod schema
  ↓
Store draft in database linked to email
  ↓
If error: log, mark email as failed, continue to next
```

### 4. Review Workflow

```
User opens dashboard
  ↓
Sees list of emails with AI-generated drafts
  ↓
For each draft, user can:
  - Approve → saves to Gmail Drafts folder (via Gmail API)
  - Edit → modify subject/body, then save to Gmail
  - Skip → mark as processed, no draft created
  ↓
Approved drafts appear in Gmail → user can manually send
```

---

## 🎤 Presentation Guide

### For Non-Technical Audience

**Explain the problem:**
"Van Berg receives 400 emails daily. Staff spend hours reading, categorizing, and writing similar responses. This wastes valuable time."

**Show the solution:**
1. **Demo login**: "Staff sign in with their existing Google account - no new passwords to remember"
2. **Show categories**: "The owner defines business rules. For example: 'Viewing Request' emails should get this type of response"
3. **Show dashboard**: "AI reads incoming emails overnight, suggests categories, and writes professional Dutch replies"
4. **Approve a draft**: "Staff review AI suggestions - they can edit or approve. Nothing sends automatically - full control"
5. **Show in Gmail**: "Approved draft appears in Gmail. Staff can review one more time before sending"

**Key benefits:**
- ⏱️ Saves 2-3 hours daily on email triage
- 🎯 Consistent, professional responses
- 🔒 Business keeps control over messaging rules
- ✅ Human oversight on every email

### For Technical Audience

**Architecture highlights:**
1. **Next.js 16 App Router** - Server Components for security, Server Actions for mutations
2. **Supabase with RLS** - Multi-tenant isolation at database level
3. **OAuth 2.0** - Encrypted refresh tokens, automatic token refresh on 401
4. **LLM Integration** - Structured output with JSON schema validation
5. **Cron-based ingestion** - Idempotent batch processing with error isolation

**Security measures:**
- All OAuth tokens encrypted at rest (AES-256)
- Row-Level Security prevents cross-user data access
- No secrets in client bundle (server-only API calls)
- Zod validation on all inputs
- HttpOnly cookies with SameSite=Lax

**Code walkthrough:**
1. `/app/api/auth/google` - OAuth initiation and callback
2. `/lib/gmail-client.ts` - Gmail API wrapper with token refresh
3. `/lib/ai-client.ts` - LLM classification with retry logic
4. `/app/api/cron/ingest-emails` - Scheduled email fetching
5. `/app/dashboard` - Draft review with Server Components + Client interactivity

**Trade-offs made:**
- **Polling vs Push**: Chose polling for simplicity (5min latency acceptable)
- **Single LLM call**: Combined classification + generation for speed/cost
- **Server Actions**: Preferred over API routes for type safety
- **Supabase**: Chose for built-in RLS vs building custom auth

**What I'd improve with more time:**
- Gmail Watch + Pub/Sub for real-time email processing
- Context retrieval from past conversations
- A/B testing different LLM prompts
- Comprehensive test suite with LLM-as-judge
- Analytics dashboard for category accuracy

---

## 📊 Technology Justification

### Why Next.js 16?
- **Required by assessment**
- **App Router**: Server Components reduce client bundle, improve security
- **Server Actions**: Type-safe mutations without API route boilerplate
- **Vercel integration**: Easy deployment with built-in cron

### Why Supabase?
- **Built-in RLS**: Multi-tenant security at database level (critical requirement)
- **PostgreSQL**: Robust relational data model for categories ↔ emails ↔ drafts
- **Real-time**: Potential future feature (live dashboard updates)
- **Alternative considered**: Prisma + custom auth → rejected due to RLS complexity

### Why OpenAI/Claude?
- **Structured output**: JSON mode enforces schema validation
- **Dutch fluency**: Strong performance on non-English languages
- **Reasoning**: Provides explanations for category assignments
- **Alternative considered**: Open-source models → rejected due to Dutch quality concerns

### Why Tailwind + shadcn/ui?
- **Matches Innoworks stack**: Demonstrates alignment with team standards
- **Rapid development**: Pre-built accessible components
- **Type-safe**: shadcn components work seamlessly with TypeScript
- **Alternative considered**: Material-UI → rejected for bundle size

---

## 🤔 What I'm Least Sure About

### 1. LLM Prompt Engineering
- **Current approach**: Single prompt with all categories listed
- **Concern**: Performance degrades with 20+ categories
- **Alternative**: Two-stage (coarse classification → fine-grained)
- **Need**: Real-world testing with production email volume

### 2. Thread Handling
- **Current**: Treats each email independently
- **Concern**: Replies might lack context from previous conversation
- **Alternative**: Fetch entire thread history, pass to LLM
- **Trade-off**: Longer prompts = higher cost + latency

### 3. Token Encryption Strategy
- **Current**: App-level AES-256 with key in environment variable
- **Concern**: Key rotation strategy not implemented
- **Alternative**: Supabase Vault (if available on plan)
- **Need**: Production security audit

### 4. Cron Job Scaling
- **Current**: Single cron processes all users sequentially
- **Concern**: With 100+ users, job might timeout
- **Alternative**: Queue-based architecture (BullMQ, Trigger.dev)
- **Need**: Load testing with realistic user count

---

## 📝 Project Assumptions

1. **Email Volume**: ~400 emails/day per company (not per user)
2. **Thread Handling**: Individual emails processed (not full threads)
3. **Attachments**: Ignored in MVP (text-only classification)
4. **Categories**: Single category per email (no multi-label)
5. **Language**: All drafts in Dutch (no multi-language support)
6. **Send Control**: Never auto-send (human approval required)
7. **Data Retention**: Emails stored indefinitely (no auto-deletion)
8. **Polling Frequency**: 15-minute intervals (acceptable latency)

---

## 🔐 Security Checklist

- [x] OAuth tokens encrypted at rest
- [x] Row-Level Security enabled on all tables
- [x] No secrets in client JavaScript bundle
- [x] All Gmail/LLM API calls server-side only
- [x] Input validation with Zod schemas
- [x] XSS prevention with proper escaping
- [x] HttpOnly cookies with SameSite
- [x] .env files in .gitignore
- [x] Environment variable validation on startup
- [ ] CSRF protection (would add with production auth library)
- [ ] Rate limiting on public routes (Vercel provides some protection)

---

## 📚 Additional Documentation

- **Database Setup**: See `/docs/database-setup.md`
- **API Documentation**: See `/docs/api.md`
- **Deployment Guide**: See `/docs/deployment.md`

---

## 🙏 Acknowledgments

Built as a take-home assessment for **Innoworks**. Special thanks for the comprehensive brief that enabled systematic planning and implementation.

**AI Usage During Development:**
- Claude Code for project scaffolding and boilerplate
- GitHub Copilot for code completion
- ChatGPT for Dutch language validation in prompts

---

## 📄 License

MIT License - Feel free to use this as a reference for your own projects.
