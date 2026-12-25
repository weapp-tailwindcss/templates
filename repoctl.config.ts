import { defineMonorepoConfig } from 'repoctl'

export default defineMonorepoConfig({
  commands: {
    release: {
      hooks: {
        verify: ['templates:check-pnpm', 'templates:check'],
      },
    },
  },
})
