import { computed, reactive, ref } from 'vue';

import { formatTemplate, getByPath, hasIcuParams } from './core';

import type { I18nOptions, MessageParams, MessageTree } from './types';

const createProxy = (
  resolve: (path: readonly string[]) => unknown,
  path: readonly string[],
  currentLocale: () => string,
): unknown =>
  new Proxy(
    {},
    {
      get(_target, key) {
        if (typeof key !== 'string') return undefined;
        const nextPath = [...path, key];
        const value = resolve(nextPath);
        if (value === undefined) return undefined;
        if (typeof value === 'string') {
          return hasIcuParams(value)
            ? (params: MessageParams = {}) => formatTemplate(value, params, currentLocale())
            : value;
        }
        return createProxy(resolve, nextPath, currentLocale);
      },
    },
  );

export const createVueI18n = <M extends object = Record<string, unknown>>(
  options: I18nOptions<M>,
) => {
  const fallbackLocale = options.fallbackLocale ?? options.locale;
  const messages = reactive({ ...options.messages }) as Record<string, MessageTree>;
  const locale = ref(options.locale);

  const resolve = (path: readonly string[]): unknown =>
    getByPath(messages[locale.value], path) ?? getByPath(messages[fallbackLocale], path);

  const i18n = createProxy(resolve, [], () => locale.value) as M;

  const setLocale = (next: string): void => {
    locale.value = next;
  };

  const loadLocale = async (next: string): Promise<void> => {
    if (!options.loader) return;
    messages[next] = (await options.loader(next)) as unknown as MessageTree;
  };

  const current = computed(() => messages[locale.value] ?? messages[fallbackLocale]);

  return { i18n, locale, setLocale, loadLocale, messages: current };
};
