import { config } from 'dotenv';
import { resolve } from 'path';
import bcrypt from 'bcrypt';
import {
  PrismaClient,
  UserRole,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
} from '@prisma/client';

config({ path: resolve(__dirname, '../../../../.env') });

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = 'Password123!';

async function main() {
  console.log('Seeding database...');

  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      firstName: 'Alex',
      lastName: 'Admin',
      email: 'admin@projecttracker.com',
      password: passwordHash,
      role: UserRole.ADMIN,
      avatar: null,
      isActive: true,
    },
  });

  const members = await Promise.all(
    [
      { firstName: 'Sam', lastName: 'Song', email: 'sam@projecttracker.com' },
      { firstName: 'Jordan', lastName: 'Lee', email: 'jordan@projecttracker.com' },
      { firstName: 'Taylor', lastName: 'Morgan', email: 'taylor@projecttracker.com' },
    ].map((member) =>
      prisma.user.create({
        data: {
          ...member,
          password: passwordHash,
          role: UserRole.MEMBER,
          isActive: true,
        },
      }),
    ),
  );

  const [sam, jordan, taylor] = members;

  const projects = await Promise.all([
    prisma.project.create({
      data: {
        name: 'Website Redesign',
        description: 'Modernize the company website with a new design system.',
        color: '#3B82F6',
        status: ProjectStatus.ACTIVE,
        startDate: new Date('2026-01-15'),
        endDate: new Date('2026-06-30'),
        createdById: admin.id,
      },
    }),
    prisma.project.create({
      data: {
        name: 'Mobile App MVP',
        description: 'Build the first version of the mobile application.',
        color: '#8B5CF6',
        status: ProjectStatus.PLANNING,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-09-30'),
        createdById: admin.id,
      },
    }),
    prisma.project.create({
      data: {
        name: 'API Platform',
        description: 'Develop a scalable REST API for third-party integrations.',
        color: '#10B981',
        status: ProjectStatus.ACTIVE,
        startDate: new Date('2025-11-01'),
        endDate: new Date('2026-05-31'),
        createdById: sam.id,
      },
    }),
    prisma.project.create({
      data: {
        name: 'Internal Tools',
        description: 'Automation tools for internal operations and reporting.',
        color: '#F59E0B',
        status: ProjectStatus.ON_HOLD,
        startDate: new Date('2026-02-01'),
        endDate: null,
        createdById: jordan.id,
      },
    }),
    prisma.project.create({
      data: {
        name: 'Customer Portal',
        description: 'Self-service portal for customer account management.',
        color: '#EF4444',
        status: ProjectStatus.COMPLETED,
        startDate: new Date('2025-06-01'),
        endDate: new Date('2025-12-15'),
        createdById: admin.id,
      },
    }),
  ]);

  const [website, mobile, api, internal, portal] = projects;

  const membershipData = [
    { projectId: website.id, userId: admin.id },
    { projectId: website.id, userId: sam.id },
    { projectId: website.id, userId: jordan.id },
    { projectId: mobile.id, userId: admin.id },
    { projectId: mobile.id, userId: taylor.id },
    { projectId: api.id, userId: sam.id },
    { projectId: api.id, userId: jordan.id },
    { projectId: api.id, userId: taylor.id },
    { projectId: internal.id, userId: jordan.id },
    { projectId: internal.id, userId: taylor.id },
    { projectId: portal.id, userId: admin.id },
    { projectId: portal.id, userId: sam.id },
  ];

  await prisma.projectMember.createMany({ data: membershipData });

  const taskData = [
  {
    title: 'Design homepage mockups',
    description: 'Create wireframes and high-fidelity mockups for the new homepage.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.DONE,
    dueDate: new Date('2026-02-15'),
    assignedToId: sam.id,
    projectId: website.id,
  },
  {
    title: 'Implement responsive navigation',
    description: 'Build mobile-first navigation component with dropdown menus.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-03-20'),
    assignedToId: jordan.id,
    projectId: website.id,
  },
  {
    title: 'Set up CI/CD pipeline',
    description: 'Configure automated testing and deployment for the website.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.TODO,
    dueDate: new Date('2026-04-01'),
    assignedToId: admin.id,
    projectId: website.id,
  },
  {
    title: 'Content migration plan',
    description: 'Document strategy for migrating existing content to the new CMS.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.REVIEW,
    dueDate: new Date('2026-03-10'),
    assignedToId: sam.id,
    projectId: website.id,
  },
  {
    title: 'Define app requirements',
    description: 'Gather and document MVP feature requirements from stakeholders.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-03-25'),
    assignedToId: taylor.id,
    projectId: mobile.id,
  },
  {
    title: 'Create user flow diagrams',
    description: 'Map out primary user journeys for onboarding and core features.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.TODO,
    dueDate: new Date('2026-04-05'),
    assignedToId: admin.id,
    projectId: mobile.id,
  },
  {
    title: 'Research push notification providers',
    description: 'Evaluate FCM, APNs, and third-party notification services.',
    priority: TaskPriority.LOW,
    status: TaskStatus.TODO,
    dueDate: new Date('2026-04-15'),
    assignedToId: taylor.id,
    projectId: mobile.id,
  },
  {
    title: 'Design authentication endpoints',
    description: 'Define JWT-based auth flow with refresh token rotation.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.DONE,
    dueDate: new Date('2026-01-30'),
    assignedToId: sam.id,
    projectId: api.id,
  },
  {
    title: 'Implement rate limiting',
    description: 'Add per-IP and per-user rate limiting middleware.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-03-18'),
    assignedToId: jordan.id,
    projectId: api.id,
  },
  {
    title: 'Write API documentation',
    description: 'Generate OpenAPI spec and publish developer docs.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.REVIEW,
    dueDate: new Date('2026-04-10'),
    assignedToId: taylor.id,
    projectId: api.id,
  },
  {
    title: 'Set up database connection pooling',
    description: 'Configure PgBouncer for production database connections.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.DONE,
    dueDate: new Date('2026-02-01'),
    assignedToId: sam.id,
    projectId: api.id,
  },
  {
    title: 'Build reporting dashboard',
    description: 'Create internal dashboard for weekly operations metrics.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.TODO,
    dueDate: new Date('2026-05-01'),
    assignedToId: jordan.id,
    projectId: internal.id,
  },
  {
    title: 'Automate invoice generation',
    description: 'Script monthly invoice creation from billing data.',
    priority: TaskPriority.LOW,
    status: TaskStatus.TODO,
    dueDate: null,
    assignedToId: taylor.id,
    projectId: internal.id,
  },
  {
    title: 'Migrate legacy scripts',
    description: 'Port existing Python automation scripts to TypeScript.',
    priority: TaskPriority.LOW,
    status: TaskStatus.TODO,
    dueDate: new Date('2026-06-01'),
    assignedToId: jordan.id,
    projectId: internal.id,
  },
  {
    title: 'User registration flow',
    description: 'Implement sign-up with email verification.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.DONE,
    dueDate: new Date('2025-08-15'),
    assignedToId: sam.id,
    projectId: portal.id,
  },
  {
    title: 'Account settings page',
    description: 'Allow users to update profile and notification preferences.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.DONE,
    dueDate: new Date('2025-09-30'),
    assignedToId: admin.id,
    projectId: portal.id,
  },
  {
    title: 'Billing integration',
    description: 'Connect Stripe for subscription management.',
    priority: TaskPriority.HIGH,
    status: TaskStatus.DONE,
    dueDate: new Date('2025-10-31'),
    assignedToId: sam.id,
    projectId: portal.id,
  },
  {
    title: 'Performance audit',
    description: 'Run Lighthouse audits and fix critical performance issues.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.DONE,
    dueDate: new Date('2025-11-15'),
    assignedToId: jordan.id,
    projectId: portal.id,
  },
  {
    title: 'Accessibility compliance review',
    description: 'Ensure WCAG 2.1 AA compliance across all portal pages.',
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.DONE,
    dueDate: new Date('2025-12-01'),
    assignedToId: taylor.id,
    projectId: portal.id,
  },
  {
    title: 'SEO optimization',
    description: 'Add meta tags, sitemap, and structured data for public pages.',
    priority: TaskPriority.LOW,
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-03-30'),
    assignedToId: sam.id,
    projectId: website.id,
  },
  ];

  const tasks = await Promise.all(
    taskData.map((task) => prisma.task.create({ data: task })),
  );

  const commentData = [
    {
      message: 'Mockups approved by the design team. Ready for development.',
      userId: admin.id,
      taskId: tasks[0].id,
    },
    {
      message: 'Added mobile breakpoints for all navigation states.',
      userId: jordan.id,
      taskId: tasks[1].id,
    },
    {
      message: 'Can we use GitHub Actions for the deployment pipeline?',
      userId: sam.id,
      taskId: tasks[2].id,
    },
    {
      message: 'Migration plan reviewed. Minor updates needed for image assets.',
      userId: admin.id,
      taskId: tasks[3].id,
    },
    {
      message: 'Stakeholder interviews scheduled for next week.',
      userId: taylor.id,
      taskId: tasks[4].id,
    },
    {
      message: 'JWT refresh token rotation implemented and tested.',
      userId: sam.id,
      taskId: tasks[7].id,
    },
    {
      message: 'Rate limit set to 100 requests per 15 minutes per IP.',
      userId: jordan.id,
      taskId: tasks[8].id,
    },
    {
      message: 'OpenAPI spec generated. Publishing to docs site tomorrow.',
      userId: taylor.id,
      taskId: tasks[9].id,
    },
    {
      message: 'PgBouncer configured with 25 max connections.',
      userId: sam.id,
      taskId: tasks[10].id,
    },
    {
      message: 'On hold until billing integration is finalized.',
      userId: jordan.id,
      taskId: tasks[12].id,
    },
    {
      message: 'Registration flow deployed to production successfully.',
      userId: admin.id,
      taskId: tasks[14].id,
    },
    {
      message: 'Stripe webhooks configured for subscription events.',
      userId: sam.id,
      taskId: tasks[16].id,
    },
    {
      message: 'Lighthouse score improved from 72 to 94.',
      userId: jordan.id,
      taskId: tasks[17].id,
    },
    {
      message: 'All public pages pass WCAG 2.1 AA automated checks.',
      userId: taylor.id,
      taskId: tasks[18].id,
    },
    {
      message: 'Meta descriptions added for all landing pages.',
      userId: sam.id,
      taskId: tasks[19].id,
    },
  ];

  await prisma.comment.createMany({ data: commentData });

  console.log('Seed completed successfully:');
  console.log(`  Users:           4 (1 admin, 3 members)`);
  console.log(`  Projects:        5`);
  console.log(`  Project Members: ${membershipData.length}`);
  console.log(`  Tasks:           ${tasks.length}`);
  console.log(`  Comments:        ${commentData.length}`);
  console.log(`\nDefault password for all users: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
