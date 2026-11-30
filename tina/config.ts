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
