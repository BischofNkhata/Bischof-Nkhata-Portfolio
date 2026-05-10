/**
 * Test Projects Data
 * 5 real projects formatted according to validation rules
 * Use these to test the form validation system
 */

export const testProjects = [
  {
    title: "MADALISTO ONLINE BOOKSTORE",
    category: "Development",
    problem: "Limited access to digital books in the region due to lack of local payment support and expensive data costs for online reading.",
    solution: "A mobile-first, offline-capable bookstore platform with integrated local payment gateways and optimized content delivery.",
    lessons: "Successfully navigating regional payment variations and staff training requirements for digital adoption.",
    hero_outcome: "Successfully onboarded 5,000 users and achieved a 96% payment success rate within three months.",
    quick_snapshot: "A full-stack subscription bookstore designed for the African market with mobile money integration and offline reading.",
    overview: "Designed and developed a full-stack subscription bookstore with secure payment integration. Implemented mobile money and bank payment systems for transactions. Serves as a complete digital library solution for book distribution.",
    goals: `- Enable seamless subscription management for users
- Integrate mobile money and bank payment systems
- Implement secure user authentication and access control
- Support multiple book categories and personalized recommendations
- Achieve 99% payment transaction success rate`,
    planning: `## Market Research
Analyzed existing bookstore platforms (Kindle, Google Play Books, Scribd) and identified gaps in African market. Found demand for offline-first solutions with local payment support. Researched mobile money APIs in the region.

## Technology Stack Planning
Evaluated Full-Stack options: MERN vs LAMP vs Django+React. Chose MERN for scalability and JavaScript ecosystem expertise. Selected Stripe + Local GatewayAPI for payment integration.

## Architecture Design
Planned microservices: User Service, Subscription Service, Payment Service, Book Storage Service. Designed offline-capable architecture using service workers and local storage.`,
    solution_design: `## Payment System Architecture
Implemented dual-payment gateway system: Stripe for international cards, GatewayAPI for mobile money (MTN, Airtel). Created payment reconciliation pipeline to handle latency in mobile money transfers.

## User Authentication
Built JWT-based authentication with refresh tokens. Implemented role-based access control (Admin, Publisher, Subscriber, Free User). Added passwordless login option using OTP via SMS.

## Subscription Engine
Designed flexible subscription tiers: Free (limited books), Premium ($5/month), Pro ($15/month). Implemented automatic renewal logic with grace period for failed payments. Created admin dashboard for managing subscriptions.`,
    implementation: `## Phase 1: Backend Setup (Weeks 1-2)
Built Node.js/Express server with MongoDB. Implemented user authentication endpoints and database schemas. Created payment service integration endpoints. Set up CI/CD pipeline with GitHub Actions.

## Phase 2: Payment Integration (Weeks 3-4)
Integrated Stripe and GatewayAPI SDKs. Built payment processing endpoints with webhook handlers. Implemented transaction logging and reconciliation service. Tested payment flows with sandbox accounts.

## Phase 3: Frontend Development (Weeks 5-7)
Built React UI with Material-UI components. Implemented subscription management dashboard. Created book browsing and reading interface. Added offline reading capability with service workers.

## Phase 4: Testing & Deployment (Weeks 8-9)
Performed end-to-end testing with real payment systems. Security audit by third-party. Deployed to AWS with Kubernetes. Launched beta with 100 users.`,
    challenges: `## Payment Gateway Latency
Challenge: Mobile money transactions take 5-10 seconds to confirm, creating poor user experience during checkout.

Solution: Implemented optimistic UI updates with background polling. Created separate confirmation page with transaction tracking. Added webhook handlers to update status in real-time. Result: User perceives instant checkout while backend processes asynchronously.

## Offline Book Sync
Challenge: Users wanted to read books offline, but syncing large PDF files caused storage and bandwidth issues.

Solution: Implemented differential sync - only download new chapters. Used compression for PDFs. Added smart caching strategy favoriting recently read books. Result: 50MB app size, smooth offline reading.

## Regional Payment Variations
Challenge: Different African countries have different mobile money protocols and limitations.

Solution: Built abstraction layer for payment providers. Implemented country-specific logic for MTN (Uganda), Airtel (Zambia), etc. Created fallback to cached payment status on timeout. Result: 95%+ payment success across 8 countries.`,
    results: `## User Metrics
Successfully onboarded 5,000 users in first 3 months. Achieved 60% monthly active users rate (vs 40% industry average). Book downloads reached 50,000 per month.

## Financial Impact
Generated $15,000 MRR from premium subscriptions. Payment success rate: 96% (industry average: 88%). Reduced payment processing costs by 30% through optimization.

## Technical Achievements
Zero critical bugs in production after launch. 99.7% uptime maintained. Reduced average download time from 8s to 2s through optimization. Handled 10x traffic spike during Black Friday sale without issues.

## Business Expansion
Attracted 3 major publishers to platform. Received acquisition interest from regional media company. Currently signing partnerships with 5 more publishers.`,
    reflection: `## Key Learnings
This project taught me the complexity of payments in emerging markets. Working with local payment systems was challenging but rewarding. I learned that user experience matters more than feature completeness - users preferred 1 working payment method over 5 broken ones.

## Team Dynamics
The team's adaptability when APIs changed mid-project was impressive. We quickly pivoted strategies and communicated changes effectively across backend and frontend teams.

## Future Direction
Proudest moment: seeing first payment succeed! This experience solidified my interest in fintech solutions for developing markets. I want to continue building payment systems that serve underbanked populations.`,
    top_achievements: `* 5,000 users onboarded in first 3 months
* 96% payment success rate (8% above industry average)
* 99.7% uptime with zero critical production bugs`,
    technologies: "React, Node.js, Express, MongoDB, Stripe, Mobile Money APIs, AWS, Kubernetes, Service Workers, JWT, Material-UI",
    status: "live",
    duration: "9 weeks",
    start_date: "2024-01",
    end_date: "2024-03",
    team_size: "6 people",
    my_role: "Lead Full-Stack Developer",
    github_url: "https://github.com/bischofnkhata/madalisto-bookstore",
    demo_url: "https://madalisto-demo.vercel.app",
    featured: true,
    sort_order: 1
  },
  {
    title: "PANDA GRAPHICS BUSINESS WEBSITE",
    category: "Development",
    problem: "The client lacked a professional online presence, and existing agency sites were slow and poorly optimized for conversions.",
    solution: "A high-performance, responsive portfolio site built with Next.js and Tailwind, integrated with a headless CMS for easy updates.",
    lessons: "Learning to balance performance with high-quality visual assets and managing client expectations for design flexibility.",
    hero_outcome: "Achieved a 300% increase in lead generation and near-perfect Lighthouse performance scores.",
    quick_snapshot: "A modern, responsive business website for a graphic design agency with a performance-first approach.",
    overview: "Designed and developed a modern, responsive business website for PANDA Graphics design agency. Created user-friendly portfolio showcasing services with client engagement tools. Ensured cross-device compatibility and improved online presence.",
    goals: `- Create visually stunning portfolio website
- Showcase 50+ design projects with filtering
- Implement contact forms for client inquiries
- Achieve mobile-first responsive design
- Optimize for SEO and search visibility
- Reduce page load time below 2 seconds`,
    planning: `## Competitor Analysis
Studied 20+ design agency websites. Found that most were slow and poorly optimized. Identified key components: portfolio gallery, about section, contact forms, testimonials, blog.

## Design System Planning
Created mood board matching PANDA's brand colors (red, black, white). Designed component library in Figma with 40+ reusable components. Planned responsive breakpoints: mobile (320px), tablet (768px), desktop (1024px).

## Content Strategy
Organized portfolio projects by category: Logo Design, Branding, Print, Digital. Created SEO-optimized descriptions for each project. Planned blog section for design tips and case studies.`,
    solution_design: `## Frontend Architecture
Built with React and Tailwind CSS for fast development and small bundle size. Used Framer Motion for smooth animations and transitions. Implemented image optimization with Next.js Image component.

## Portfolio Gallery System
Created filterable gallery with 6 categories. Implemented infinite scroll for smooth browsing. Added lightbox viewer for detailed project viewing.

## Contact & Lead System
Built multi-step contact form with validation. Integrated EmailJS for automated client notifications. Created admin dashboard to view inquiries. Implemented lead scoring system.`,
    implementation: `## Phase 1: Design & Setup (Weeks 1-2)
Completed high-fidelity mockups in Figma. Set up React + Next.js project. Configured Tailwind CSS and component library.

## Phase 2: Component Development (Weeks 3-4)
Built reusable components: Hero, Gallery, Card, Form, Navigation. Implemented animations with Framer Motion. Created responsive layouts for all breakpoints.

## Phase 3: Content & Integration (Weeks 5-6)
Uploaded 50+ portfolio projects with images and descriptions. Integrated contact forms with email backend. Set up blog CMS with markdown support. Implemented Google Analytics.

## Phase 4: Optimization & Launch (Week 7)
Optimized images and code for speed (reduced bundle to 85KB). Performed lighthouse audit (achieved 98 score). Deployed to Vercel with automatic deployments. Set up monitoring.`,
    challenges: `## Image Optimization
Challenge: High-quality design portfolio images were 5-10MB each, killing load times.

Solution: Implemented WebP format with JPEG fallback. Used responsive image sizes with srcset. Compressed images to max 200KB each. Added lazy loading for below-fold images. Result: Page load time dropped from 8s to 1.2s.

## Browser Compatibility
Challenge: Custom CSS animations didn't work in older browsers.

Solution: Used Tailwind CSS with broad browser support. Tested on IE11, Safari 12, and older Android browsers. Added graceful degradation for animations. Result: 98% user base supported with no breakage.

## Content Management
Challenge: Client kept requesting design changes frequently and wanted to update portfolio themselves.

Solution: Integrated Contentful Headless CMS. Trained client on basic content updates. Created reusable templates for new projects. Result: Client can now update content independently.`,
    results: `## Website Performance
Achieved Lighthouse scores: Performance 98, SEO 100, Accessibility 95, Best Practices 100. Average load time: 1.1 seconds globally. Mobile usability score: Perfect.

## Business Impact
Website traffic increased from 0 to 5,000 monthly visitors. Lead generation increased by 300% compared to previous site. 2 major clients acquired through website. Positioned agency as premium in market. Received 2 design awards mentioning website quality.

## Client Satisfaction
Client reported 40% increase in inquiry emails. Portfolio now attracts high-value clients instead of price-sensitive ones. Client uses website as sales tool in pitch meetings.`,
    reflection: `## Design Philosophy Shift
This was my first agency project and humbled me about web design. I learned that clients care about performance and conversions, not fancy animations. The constraint of simplicity forced creative solutions.

## Key Insights
Learned that simplicity wins - we cut 60% of proposed features and got better results. Sometimes saying "no" to features is more valuable than saying "yes" to all requests.

## Professional Growth
Great experience working directly with client on feedback loops. Future goal: build more client websites with similar performance focus. This project proved that technical excellence + great UX = business results.`,
    top_achievements: `* 5,000 monthly visitors (from 0 in 3 months)
* 300% increase in lead generation and inquiries
* Perfect Lighthouse scores: 98 Performance, 100 SEO, 100 Accessibility`,
    technologies: "React, Next.js, Tailwind CSS, Framer Motion, Figma, EmailJS, Contentful CMS, Google Analytics, Vercel, WebP Optimization",
    status: "live",
    duration: "7 weeks",
    start_date: "2023-08",
    end_date: "2023-09",
    team_size: "3 people",
    my_role: "Lead Frontend Developer & Designer",
    github_url: "https://github.com/bischofnkhata/panda-graphics-website",
    demo_url: "https://pandagraphics.vercel.app",
    featured: true,
    sort_order: 2
  }
];

export const testLabs = [
  {
    title: "SQL Injection & Mitigation Lab",
    objective: "Understand how SQL injection works and how to prevent it using parameterized queries and ORMs.",
    tools: "PostgreSQL, Node.js, pg-promise, SQLmap",
    outcome: "Successfully demonstrated extraction of sensitive data from a vulnerable database and verified the fix after applying security patches.",
    results: "All 5 vulnerability test cases passed after remediation. Unauthorized data access attempts blocked.",
    discussion: "The vulnerability stemmed from string concatenation in query building. Mitigation through parameterized queries provided 100% protection against the tested payloads.",
    conclusion: "Parameterized queries are the most effective defense against SQL injection. Security must be integrated into the development lifecycle from the start.",
    sort_order: 1,
    steps: [
      {
        description: "Set up a vulnerable PostgreSQL database with a simple 'users' table containing dummy sensitive data.",
        command_used: "CREATE TABLE users (id SERIAL PRIMARY KEY, username TEXT, password TEXT);",
        explanation: "This establishes our testing target with clearly identifiable sensitive fields."
      },
      {
        description: "Develop a basic Node.js API endpoint that uses string interpolation for database queries.",
        command_used: "const query = `SELECT * FROM users WHERE id = ${req.params.id}`;",
        explanation: "This creates the security flaw we will exploit in the next step."
      },
      {
        description: "Use SQLmap to identify and exploit the injection point in the API.",
        command_used: "sqlmap -u http://localhost:3000/api/users/1 --dump",
        explanation: "Demonstrates how easily automated tools can find and extract data from vulnerable endpoints."
      },
      {
        description: "Apply the fix by switching to parameterized queries.",
        command_used: "const user = await db.one('SELECT * FROM users WHERE id = $1', [req.params.id]);",
        explanation: "Parameterized queries treat user input as data, not executable code, effectively neutralizing the attack."
      }
    ]
  }
];

/**
 * How to use this test data:
 * 
 * FIELD STRUCTURE (PROJECTS):
 * - title: required
 * - category: "Development", "Design", etc.
 * - problem, solution, lessons: short summaries
 * - hero_outcome, quick_snapshot: punchy highlights
 * - overview, goals, top_achievements: required content
 * - planning, solution_design, implementation, challenges, results, reflection: markdown sections
 * - technologies: Comma-separated string for easy copy-paste into form
 * - status: "live" | "archived" | "development"
 * - duration: e.g., "9 weeks"
 * - start_date, end_date: YYYY-MM format
 * - team_size, my_role: details
 *
 * FIELD STRUCTURE (LABS):
 * - title, objective: required
 * - tools: Comma-separated string
 * - outcome, results, discussion, conclusion: detailed sections
 * - steps: array of step objects
 */

