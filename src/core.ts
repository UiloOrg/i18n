import { IntlMessageFormat } from 'intl-messageformat';

import type { I18nCore, I18nOptions, MessageParams, MessageTree } from './types';

const formatterCache = new Map<string, IntlMessageFormat>();

const formatterFor = (template: string, locale: string): IntlMessageFormat => {
  const key = `${locale}\u0000${template}`;
  const cached = formatterCache.get(key);
  if (cached) return cached;
  const formatter = new IntlMessageFormat(template, locale);
  formatterCache.set(key, formatter);
  return formatter;
};

export const hasIcuParams = (template: string): boolean => /\{[^{}]+\}/.test(template);

export const getByPath = (tree: MessageTree | undefined, path: readonly string[]): unknown => {
  let current: unknown = tree;
  for (const segment of path) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
};

export const formatTemplate = (
  template: string,
  params: MessageParams = {},
  locale = 'zh-CN',
): string => formatterFor(template, locale).format(params) as string;

export const createI18nCore = <M extends object = Record<string, unknown>>(
  options: I18nOptions<M>,
): I18nCore<M> => {
  const messages = { ...options.messages };
  const fallbackLocale = options.fallbackLocale ?? options.locale;
  let current = options.locale;

  const resolve = (locale: string): MessageTree | undefined =>
    messages[locale] ?? messages[fallbackLocale];

  return {
    get locale() {
      return current;
    },
    setLocale(locale) {
      current = locale;
    },
    getMessages(locale = current) {
      return (resolve(locale) ?? {}) as M;
    },
    formatTemplate(template, params, locale = current) {
      return formatTemplate(template, params, locale);
    },
    format(key, params) {
      const template =
        getByPath(resolve(current), key.split('.')) ??
        getByPath(resolve(fallbackLocale), key.split('.'));
      return typeof template === 'string' ? formatTemplate(template, params, current) : key;
    },
    async loadLocale(locale) {
      if (!options.loader) return;
      messages[locale] = (await options.loader(locale)) as unknown as MessageTree;
    },
  };
};
