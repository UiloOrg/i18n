import { effect } from 'vue';
import { describe, expect, it } from 'vitest';

import { createVueI18n } from '../src/vue';

interface Messages {
  launcher: { title: string; installed: (params: { version: string }) => string };
}

const messages = {
  'zh-CN': {
    launcher: {
      title: '应用中心',
      installed: '已安装 {version}',
    },
  },
  'en-US': {
    launcher: {
      title: 'App Center',
      installed: 'Installed {version}',
    },
  },
};

describe('createVueI18n', () => {
  it('对象访问与函数叶子', () => {
    const { i18n } = createVueI18n<Messages>({
      messages,
      locale: 'zh-CN',
      fallbackLocale: 'zh-CN',
    });
    expect(i18n.launcher.title).toBe('应用中心');
    expect(i18n.launcher.installed({ version: '1.0.0' })).toBe('已安装 1.0.0');
  });

  it('切换语言后响应式更新', () => {
    const { i18n, setLocale } = createVueI18n<Messages>({
      messages,
      locale: 'zh-CN',
      fallbackLocale: 'zh-CN',
    });
    let value = '';
    const stop = effect(() => {
      value = String(i18n.launcher.title);
    });
    expect(value).toBe('应用中心');
    setLocale('en-US');
    expect(value).toBe('App Center');
    stop();
  });
});
