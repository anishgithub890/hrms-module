# Super Admin Frontend

This is the Super Admin frontend application for managing the HRMS & CRM System. This is a separate application from the client frontend, designed specifically for super administrators who own and manage the entire system.

## Features

- **API Key Management**: Generate and manage API keys for companies
- **Company Management**: View and manage all companies in the system
- **System Settings**: Configure system-wide settings
- **Dashboard**: Overview of system statistics

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3015/api/v1
```

3. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3016`

### Build for Production

```bash
npm run build
npm start
```

## Port Configuration

The super admin frontend runs on port **3016** by default (different from the client frontend which runs on port 3000).

## Authentication

Only users with `isSuperAdmin: true` can access this portal. The login page will reject non-super admin users.

## Project Structure

```
super-admin-frontend/
├── app/                    # Next.js app directory
│   ├── api-keys/          # API key management
│   ├── companies/         # Company management
│   ├── dashboard/          # Dashboard
│   ├── login/              # Login page
│   └── settings/           # Settings
├── components/             # React components
│   ├── layout/             # Layout components
│   └── ui/                 # UI components
├── lib/                    # Utilities and API clients
│   ├── api/                # API client functions
│   ├── store/              # State management
│   └── utils/              # Utility functions
└── public/                 # Static assets
```

