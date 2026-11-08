import { createI18nCore, formatTemplate } from './core';

import type { I18nOptions, MessageParams, MessageTree } from './types';

export const createServerI18n = <M extends object = Record<string, unknown>>(options: I18nOptions<M>) => {
  const core = createI18nCore(options);
  return {
    format: (key: string, params?: MessageParams): string => core.format(key, params),
    formatTemplate: (template: string, params?: MessageParams, locale?: string): string =>
      formatTemplate(template, params, locale ?? core.locale),
    setLocale: (locale: string): void => core.setLocale(locale),
    getMessages: () => core.getMessages(),
  };
};

export { formatTemplate };
