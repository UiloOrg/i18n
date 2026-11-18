import { describe, expect, it } from 'vitest';

import { createServerI18n } from '../src/server';

const messages = {
  'zh-CN': {
    auth: { title: '登录', welcome: '欢迎 {name}' },
    nested: { value: '值' },
  },
  'en-US': {
    auth: { title: 'Sign in', welcome: 'Welcome {name}' },
    nested: { value: 'value' },
  },
};

describe('createServerI18n', () => {
  it('按当前语言格式化 key', () => {
    const i18n = createServerI18n({ messages, locale: 'zh-CN' });
    expect(i18n.format('auth.title')).toBe('登录');
    expect(i18n.format('auth.welcome', { name: 'A' })).toBe('欢迎 A');
  });

  it('切换语言并回退缺失语言', () => {
    const i18n = createServerI18n({ messages, locale: 'zh-CN', fallbackLocale: 'zh-CN' });
    i18n.setLocale('ja-JP');
    expect(i18n.format('nested.value')).toBe('值');
  });

  it('格式化模板与读取语言包', () => {
    const i18n = createServerI18n({ messages, locale: 'en-US' });
    expect(i18n.formatTemplate('Hello {name}', { name: 'B' })).toBe('Hello B');
    expect(i18n.getMessages()).toEqual(messages['en-US']);
  });
});
