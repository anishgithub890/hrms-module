# HRMS & CRM Module

A comprehensive **multi-tenant SaaS platform** combining Human Resource Management System (HRMS) and Customer Relationship Management (CRM) capabilities. Built as a scalable full-stack application supporting multiple companies with role-based access control, real-time features, and comprehensive analytics.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MySQL 8.0+
- Redis
- Docker (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/anishgithub890/hrms-module.git
   cd hrms-module
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your database credentials
   npm run prisma:generate
   npm run prisma:migrate
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   # Edit .env.local with your API URL
   npm run dev
   ```

4. **Super Admin Frontend Setup**
   ```bash
   cd super-admin-frontend
   npm install
   cp .env.example .env.local
   # Edit .env.local with your API URL
   npm run dev
   ```

## 📁 Project Structure

```
hrms-module/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API routes
│   │   └── middleware/      # Auth, RBAC, etc.
│   └── prisma/             # Database schema & migrations
├── frontend/               # Next.js main application
│   ├── app/               # Pages & routes
│   ├── components/        # React components
│   └── lib/               # Utilities & API clients
└── super-admin-frontend/   # Next.js super admin panel
    ├── app/
    └── components/
```

## 🛠️ Technology Stack

**Backend:** Node.js, TypeScript, Express.js, MySQL, Prisma ORM, Redis, Socket.io  
**Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui  
**Infrastructure:** Docker, RESTful APIs, WebSocket

## ✨ Key Features

### HRMS Module
- Employee lifecycle management
- Recruitment & onboarding
- Attendance & leave management
- Payroll with multi-currency support
- Performance management
- Learning & development

### CRM Module
- Lead management & scoring
- Contact & account management
- Deal pipeline & forecasting
- Sales process automation
- Product catalog & pricing
- Campaign management

### Platform Features
- Multi-tenant architecture
- Role-based access control (RBAC)
- Real-time notifications
- Custom dashboards
- Data import/export
- Audit logging

## 📚 Documentation

- [Backend Setup Guide](./backend/SETUP.md)
- [Frontend Setup Guide](./frontend/SETUP.md)
- [Architecture Overview](./backend/ARCHITECTURE.md)
- [Project Description](./PROJECT_DESCRIPTION.md)

## 🔐 Security

- JWT authentication with refresh tokens
- Role-based access control (100+ permissions)
- Two-factor authentication (2FA)
- Rate limiting
- Input validation & sanitization
- Secure file uploads

## 📝 License

This project is private and proprietary.

## 👤 Author

Anish Mahato

---

For detailed project description and technical achievements, see [PROJECT_DESCRIPTION.md](./PROJECT_DESCRIPTION.md)

