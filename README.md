# Connect-ed: Enterprise-Grade Communication Platform

**Connect-ed** is a high-performance, real-time communication suite built for modern teams. Experience seamless, low-latency interaction through an optimized serverless architecture and a premium glassmorphic interface.

🚀 **Live Demo**: [connect-ed-delta.vercel.app](https://connect-ed-delta.vercel.app/)

---


## 🛠️ Technical Implementation

### Stack Architecture
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, React Server Components)
- **Data Layer**: [Convex](https://www.convex.dev/) (Transactional backend-as-a-service)
- **Identity**: [Clerk](https://clerk.com/) (Identity & User Management)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [Shadcn/ui](https://ui.shadcn.com/)

### Project Organization
```text
├── app/          # Type-safe Next.js pages and layouts
├── components/   # UI abstractions & shadcn implementation
├── convex/       # Backend mutations, queries, and schema definitions
├── hooks/        # Dedicated logic for global states & interactions
└── lib/          # Optimized utility functions & data formatters
```

## ⚙️ Development & Deployment

### Environment Configuration
Define the following in your `.env.local`:
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
CONVEX_DEPLOYMENT_URL=https://...
```

### Local Setup
1. **Dependencies**: `npm install`
2. **Backend Sync**: `npx convex dev`
3. **Application**: `npm run dev`

---

## 🚀 Core Capabilities

### Real-Time Infrastructure
- **Deterministic Synchronization**: Powered by the Convex synchronization engine for zero-lag messaging.
- **Bi-Directional Presence**: Integrated heartbeat mechanisms for precise user availability tracking.
- **Low-Latency Typing**: Real-time visual feedback loops for active message composition.

### Sophisticated UI/UX
- **Glassmorphic Aesthetic**: Premium interface featuring backdrop blurs, gradients, and reactive transitions.
- **Adaptive Theming**: Native support for system-synchronized Dark and Light modes.
- **Interactive Messaging**: Full support for emoji reactions, soft-message deletion, and group management.

### Security & Reliability
- **Enterprise Authentication**: Identity-first security layer managed by Clerk.
- **Data Integrity**: Soft-delete patterns ensure auditable history while maintaining privacy.
- **Optimistic UI**: Instantaneous state transitions for a fluid user experience.