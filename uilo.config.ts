import { defineUiloConfig } from '@uilo/config/docs';

export default defineUiloConfig({
  docs: {
    package: {
      kind: 'library',
      name: '@uilo/i18n',
      slug: 'i18n',
      siteId: 'platform',
      sitePath: 'packages/i18n',
      category: { 'zh-CN': '平台能力', 'en-US': 'Platform' },
    },
  },
});
