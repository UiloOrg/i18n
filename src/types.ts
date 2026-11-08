export type Locale = string;

export type MessageValue = string;

export interface MessageTree {
  [key: string]: MessageValue | MessageTree;
}

export type MessageParams = Record<string, string | number | boolean | Date | undefined>;

export interface I18nOptions<M extends MessageTree = MessageTree> {
  messages: Record<Locale, MessageTree>;
  locale: Locale;
  fallbackLocale?: Locale;
  loader?: (locale: Locale) => Promise<M>;
}

export interface I18nCore<M extends MessageTree> {
  readonly locale: Locale;
  setLocale(locale: Locale): void;
  format(key: string, params?: MessageParams): string;
  formatTemplate(template: string, params?: MessageParams, locale?: Locale): string;
  loadLocale(locale: Locale): Promise<void>;
  getMessages(locale?: Locale): M;
}

export type ClientType = 'launcher' | 'app' | 'web' | 'cli' | 'server';
