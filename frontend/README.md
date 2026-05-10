# Bischof Nkhata — Portfolio Website

Personal portfolio + blog for a System Developer, Cybersecurity Enthusiast, and Systems Administrator.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** (build tool)
- **Tailwind CSS** (styling + dark mode)
- **React Router DOM v6** (routing)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── assets/           # Images, icons, profile photo
├── components/       # Reusable UI components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── ProjectCard.tsx
│   ├── BlogCard.tsx
│   ├── LabCard.tsx
│   ├── SkeletonCard.tsx
│   ├── CategoryBadge.tsx
│   ├── ShareButtons.tsx
│   ├── FilterTabs.tsx
│   ├── SearchBar.tsx
│   ├── AdminSidebar.tsx
│   └── ProtectedRoute.tsx
├── pages/
│   ├── Home.tsx
│   ├── About.tsx
│   ├── Projects.tsx
│   ├── ProjectDetail.tsx
│   ├── Blog.tsx
│   ├── BlogDetail.tsx
│   ├── Labs.tsx
│   ├── LabDetail.tsx
│   ├── Contact.tsx
│   ├── NotFound.tsx
│   └── admin/
│       ├── AdminLogin.tsx
│       ├── AdminDashboard.tsx
│       ├── AdminProjects.tsx
│       ├── AdminBlogs.tsx
│       └── AdminLabs.tsx
├── data/             # Mock data — replace with API calls later
│   ├── projects.ts
│   ├── blogs.ts
│   ├── labs.ts
│   └── about.ts
├── types/
│   └── index.ts      # Shared TypeScript interfaces
├── utils/
│   ├── theme.ts      # Dark mode toggle logic
│   └── shareLinks.ts # Social share URL generators
├── App.tsx
├── main.tsx
└── index.css         # Tailwind + CSS variable definitions
```

## Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/about` | About |
| `/projects` | Projects listing |
| `/projects/:id` | Single project detail |
| `/blog` | Blog listing |
| `/blog/:id` | Single blog post |
| `/labs` | Labs listing |
| `/labs/:id` | Single lab detail |
| `/contact` | Contact |
| `/admin/login` | Admin login |
| `/admin` | Admin dashboard (protected) |
| `/admin/projects` | Manage projects (protected) |
| `/admin/blogs` | Manage blog posts (protected) |
| `/admin/labs` | Manage labs (protected) |
| `*` | 404 Not Found |

## Admin Panel

Navigate to `/admin/login` and use:
- **Username:** `admin`
- **Password:** `admin123`

> Replace with real JWT auth when backend is connected.

## Dark Mode

- Toggle via the sun/moon icon in the navbar
- Persisted in `localStorage` (key: `theme`)
- Applied via `class="dark"` on `<html>` element
- All colors are CSS variables that switch automatically

## Connecting a Backend

When your Node.js + Express + MongoDB backend is ready:

1. **Replace mock data imports** in each page with `useEffect` + `fetch`:
   ```ts
   // Before
   import { projects } from '../data/projects';

   // After
   const [projects, setProjects] = useState([]);
   useEffect(() => {
     fetch('/api/projects').then(r => r.json()).then(setProjects);
   }, []);
   ```

2. **Admin forms** — replace in-memory state with `POST`/`PUT` API calls.

3. **Auth** — replace `localStorage.isAuthenticated` flag with a JWT token from `/api/admin/login`.

All TypeScript interfaces in `/src/types/index.ts` remain unchanged — the backend should return objects matching those shapes exactly.

## Fonts

Loaded from Google Fonts:
- **Syne** (ExtraBold/Bold) — headings, hero
- **DM Sans** (Regular/Medium) — body text
- **JetBrains Mono** — code blocks, lab commands

## Profile Photo

Replace the "BN" placeholder in `About.tsx` with:
```tsx
<img src="/assets/profile.jpg" alt="Bischof Nkhata" className="w-72 h-72 rounded-2xl object-cover" />
```

Place the photo at `public/assets/profile.jpg`.
