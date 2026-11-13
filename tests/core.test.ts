import { describe, expect, it } from 'vitest';

import { createI18nCore, formatTemplate } from '../src';

const messages = {
  'zh-CN': {
    launcher: {
      title: '应用中心',
      installed: '已安装 {version}',
      count: '{count, plural, one {# 个应用} other {# 个应用}}',
    },
  },
  'en-US': {
    launcher: {
      title: 'App Center',
    },
  },
};

describe('formatTemplate', () => {
  it('格式化插值与复数', () => {
    expect(formatTemplate('已安装 {version}', { version: '1.0.0' }, 'zh-CN')).toBe('已安装 1.0.0');
    expect(
      formatTemplate('{count, plural, one {# 个应用} other {# 个应用}}', { count: 2 }, 'zh-CN'),
    ).toBe('2 个应用');
  });
});

describe('createI18nCore', () => {
  it('按 key 取文案并回退', () => {
    const i18n = createI18nCore({ messages, locale: 'en-US', fallbackLocale: 'zh-CN' });
    expect(i18n.format('launcher.title')).toBe('App Center');
    expect(i18n.format('launcher.installed', { version: '2.0.0' })).toBe('已安装 2.0.0');
  });
});
