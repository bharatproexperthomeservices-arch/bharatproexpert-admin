import { defineConfig } from 'tinacms'

const branch =
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.HEAD ||
  process.env.GITHUB_HEAD_REF ||
  'main'

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,
  build: {
    outputFolder: 'cms',
    publicFolder: 'public',
  },
  media: {
    tina: {
      publicFolder: 'public',
      mediaRoot: 'admin-content',
    },
  },
  schema: {
    collections: [
      {
        name: 'websiteContent',
        label: 'Website Content',
        path: 'content/website',
        format: 'json',
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          { type: 'string', name: 'title', label: 'Internal page name', isTitle: true, required: true },
          { type: 'string', name: 'heroTitle', label: 'Hero heading' },
          { type: 'string', name: 'heroSubtitle', label: 'Hero description' },
          { type: 'string', name: 'heroImage', label: 'Hero image (upload)', ui: { component: 'image' } },
          { type: 'string', name: 'heroImageUrl', label: 'External image URL', description: 'Optional HTTPS image URL. Use either an uploaded image or an external URL.' },
          { type: 'string', name: 'heroImageAlt', label: 'Image alternative text' },
          { type: 'string', name: 'heroCtaLabel', label: 'Button text' },
          { type: 'string', name: 'heroCtaUrl', label: 'Button link' },
          { type: 'rich-text', name: 'body', label: 'Page content', isBody: true },
        ],
      },
      {
        name: 'adminHelp',
        label: 'Admin Help & Support',
        path: 'content/help',
        format: 'md',
        fields: [
          { type: 'string', name: 'title', label: 'Title', isTitle: true, required: true },
          { type: 'string', name: 'summary', label: 'Summary' },
          { type: 'rich-text', name: 'body', label: 'Help content', isBody: true },
        ],
      },
      {
        name: 'playbooks',
        label: 'Operations Playbooks',
        path: 'content/playbooks',
        format: 'md',
        fields: [
          { type: 'string', name: 'title', label: 'Title', isTitle: true, required: true },
          {
            type: 'string',
            name: 'audience',
            label: 'Audience',
            options: ['Super Admin', 'Operations', 'Support', 'Partner Manager'],
          },
          { type: 'rich-text', name: 'body', label: 'Playbook', isBody: true },
        ],
      },
    ],
  },
})
