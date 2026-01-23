# Simple CRM

A lightweight CRM system for managing contacts and companies with relationship tracking. Built with React and Supabase.

## Tech Stack

- **Frontend**: React 18 with Vite, React Router, TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth + Auto-generated API)
- **Authentication**: Supabase Auth (JWT-based)
- **Data Security**: Row Level Security (RLS) policies

## Features

- User registration and authentication
- Contact management (create, read, update, delete)
- Company management (create, read, update, delete)
- Link contacts to companies
- Activity/interaction logging (calls, emails, meetings, notes)
- Search and filter contacts/companies
- Pagination for list views
- Dashboard with summary stats
- Responsive design

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier available at [supabase.com](https://supabase.com))

### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the Supabase Dashboard
3. Run the schema migration:
   - Copy the contents of `supabase/migrations/001_initial_schema.sql`
   - Paste and execute in the SQL Editor
4. Go to **Settings > API** and copy your:
   - Project URL
   - `anon` public key

### 2. Environment Configuration

Create a `.env.local` file in the `client/` directory:

```bash
cd client
cp ../.env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Install and Run

```bash
# Install dependencies
cd client
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

## Project Structure

```
simple-crm/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # Supabase API functions
│   │   ├── components/    # Reusable components
│   │   ├── context/       # Auth context
│   │   ├── lib/           # Supabase client
│   │   └── pages/         # Page components
│   └── ...
├── supabase/
│   └── migrations/        # Database schema SQL
└── docs/
    └── ARCHITECTURE.md    # System architecture
```

## Database Schema

The application uses four main tables:

- **profiles** - User profile data (extends Supabase auth.users)
- **companies** - Company information
- **contacts** - Contact information with optional company link
- **interactions** - Activity log (calls, emails, meetings, notes)

All data is isolated per user through Row Level Security (RLS) policies.

## Security

- **Authentication**: Handled by Supabase Auth
- **Authorization**: Row Level Security ensures users can only access their own data
- **API Keys**: Only the `anon` key is used in the frontend (safe for browser)

## Development

```bash
# Start development server
cd client && npm run dev

# Build for production
cd client && npm run build

# Preview production build
cd client && npm run preview
```

## Deployment

The frontend can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy`
- **GitHub Pages**: Use the `dist/` folder after build

Set the environment variables in your hosting platform's dashboard.

## License

MIT
