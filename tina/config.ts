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
          allowedActions: { create: false, delete: false },
        },
        fields: [
          { type: 'string', name: 'title', label: 'Internal page name', isTitle: true, required: true },
          { type: 'string', name: 'heroTitle', label: 'Hero heading' },
          { type: 'string', name: 'heroSubtitle', label: 'Hero description' },
          { type: 'image', name: 'heroImage', label: 'Hero image (upload)' },
          { type: 'string', name: 'heroImageUrl', label: 'External image URL', description: 'Optional HTTPS image URL. Use either an uploaded image or an external URL.' },
          { type: 'string', name: 'heroImageAlt', label: 'Image alternative text' },
          { type: 'string', name: 'heroCtaLabel', label: 'Button text' },
          { type: 'string', name: 'heroCtaUrl', label: 'Button link' },
          { type: 'rich-text', name: 'body', label: 'Page content', isBody: true },
        ],
      },
      {
        name: 'cleaningCategories',
        label: 'Cleaning Categories',
        path: 'content/catalog/categories',
        format: 'json',
        ui: {
          allowedActions: { create: true, delete: false },
        },
        fields: [
          { type: 'string', name: 'name', label: 'Category name', isTitle: true, required: true },
          { type: 'string', name: 'nameHi', label: 'Category name (Hindi)' },
          { type: 'string', name: 'emoji', label: 'Category icon / emoji' },
          { type: 'string', name: 'image', label: 'Category image URL' },
          { type: 'string', name: 'blurb', label: 'Category description' },
          { type: 'number', name: 'sortOrder', label: 'Display order' },
          { type: 'boolean', name: 'visible', label: 'Visible on website' },
          { type: 'string', name: 'seoTitle', label: 'SEO title' },
          { type: 'string', name: 'seoDescription', label: 'SEO description' },
        ],
      },
      {
        name: 'cleaningServices',
        label: 'Cleaning Services',
        path: 'content/catalog/services',
        format: 'json',
        ui: {
          allowedActions: { create: true, delete: false },
        },
        fields: [
          { type: 'string', name: 'serviceId', label: 'Existing service ID', required: true },
          { type: 'string', name: 'categoryId', label: 'Category ID', required: true },
          { type: 'string', name: 'name', label: 'Service name', isTitle: true, required: true },
          { type: 'string', name: 'nameHi', label: 'Service name (Hindi)' },
          { type: 'string', name: 'emoji', label: 'Service icon / emoji' },
          { type: 'string', name: 'image', label: 'Service image URL' },
          { type: 'number', name: 'price', label: 'Current price (INR)' },
          { type: 'number', name: 'mrp', label: 'Original price / MRP (INR)' },
          { type: 'number', name: 'duration', label: 'Duration (minutes)' },
          { type: 'number', name: 'rating', label: 'Displayed rating' },
          { type: 'number', name: 'reviews', label: 'Displayed review count' },
          { type: 'string', name: 'tag', label: 'Badge / tag' },
          { type: 'string', name: 'desc', label: 'Description', ui: { component: 'textarea' } },
          { type: 'string', name: 'includes', label: 'What is included', list: true },
          { type: 'string', name: 'excludes', label: 'Not included', list: true },
          {
            type: 'object',
            name: 'faqs',
            label: 'Frequently asked questions',
            list: true,
            fields: [
              { type: 'string', name: 'q', label: 'Question' },
              { type: 'string', name: 'a', label: 'Answer', ui: { component: 'textarea' } },
            ],
          },
          { type: 'number', name: 'sortOrder', label: 'Display order' },
          { type: 'boolean', name: 'visible', label: 'Visible on website' },
          { type: 'string', name: 'seoTitle', label: 'SEO title' },
          { type: 'string', name: 'seoDescription', label: 'SEO description' },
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



