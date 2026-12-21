/**
 * Общий валидатор AI-нарратива итогов года (общего и персонального).
 *
 * Модель возвращает строгий JSON `{ intro, highlights, outro }`. Валидатор
 * проверяет форму, длину, числовую привязку к фактам, безопасность разметки,
 * язык, дубликаты, капс и токены-заглушки, а затем собирает итоговый
 * Telegram-HTML: экранирует `& < >` до превращения `**...**` в `<b>...</b>`.
 * Любая проблема добавляется в список `issues`; при непустом списке сообщение
 * отклоняется (`message === null`).
 */

export interface NarrationContent {
  intro: string;
  highlights: string[];
  outro: string;
}

export interface NarrationLimits {
  maxIntroLength: number;
  maxOutroLength: number;
  maxHighlightLength: number;
  maxMessageLength: number;
  minMessageLength: number;
}

export interface NarrationValidationContext {
  facts: Record<string, unknown>;
  requiredNumbers: string[];
  limits: NarrationLimits;
}

export interface NarrationValidationOutcome {
  message: string | null;
  issues: string[];
}

const ALLOWED_KEYS = ['intro', 'highlights', 'outro'];
const MIN_HIGHLIGHTS = 3;
const MAX_HIGHLIGHTS = 6;
/** Все буквы Unicode (для доли кириллицы в тексте). */
const UNICODE_LETTER_PATTERN = new RegExp('\\p{L}', 'gu');
/** Эмодзи/пиктограммы, variation selectors и ZWJ-последовательности. */
const EMOJI_PATTERN = new RegExp('(?:\\p{Extended_Pictographic}|\\uFE0E|\\uFE0F|\\u200D|\\u20E3)', 'u');
/** Запрещённые штампы и клише в тексте модели (с учётом русских словоформ). */
const CLICHE_PATTERNS: RegExp[] = [
  /уютн[а-яё]*\s+угол(?:ок|к[а-яё]*)/,
  /спойлер[а-яё]*/,
  /подходит\s+к\s+концу/,
  /пора\s+под(?:вести|водить)\s+итоги/,
  /пролетел[а-яё]*\s+незаметно/,
  /как\s+один\s+день/,
  /дава(?:йте|й)\s+вспомним/,
];

/** Экранирует спецсимволы Telegram HTML. */
export function escapeTelegramHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Сначала экранирует HTML, затем превращает `**...**` в `<b>...</b>`. */
export function renderNarrationInline(text: string): string {
  return escapeTelegramHtml(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

/** Есть ли управляющие символы, кроме обычных пробельных (таб/перенос). */
function hasDisallowedControlChars(value: string): boolean {
  for (const char of Array.from(value)) {
    const code = char.charCodeAt(0);
    if (code === 127 || (code < 32 && code !== 9 && code !== 10 && code !== 13)) {
      return true;
    }
  }
  return false;
}

/** Приводит пробелы/переносы/управляющие символы к одному пробелу и обрезает края. */
export function normalizeNarrationWhitespace(value: string): string {
  let withoutControl = '';
  for (const char of Array.from(value)) {
    const code = char.charCodeAt(0);
    withoutControl += code < 32 || code === 127 ? ' ' : char;
  }
  return withoutControl.replace(/\s+/g, ' ').trim();
}

/** Проверяет парность `**` (незакрытая разметка). */
function hasUnbalancedBold(text: string): boolean {
  return (text.split('**').length - 1) % 2 !== 0;
}

/**
 * Проверяет JSON-ответ модели и нормализует поля; возвращает `issues` с кодами,
 * при пустом списке `content` готов к дальнейшим проверкам.
 */
export function normalizeNarrationContent(
  raw: unknown,
  limits: NarrationLimits
): { content: NarrationContent | null; issues: string[] } {
  const issues: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { content: null, issues: ['shape:not-object'] };
  }

  const record = raw as Record<string, unknown>;
  const extraKeys = Object.keys(record).filter((key) => !ALLOWED_KEYS.includes(key));
  if (extraKeys.length > 0) {
    issues.push(`unexpected-field:${extraKeys.join(',')}`);
  }

  const normalizeField = (value: unknown, maxLength: number, field: string): string | null => {
    if (typeof value !== 'string') {
      issues.push(`shape:${field}`);
      return null;
    }
    if (hasDisallowedControlChars(value)) {
      issues.push(`control-characters:${field}`);
    }
    // Точки в конце пунктов/абзацев не ставим: срезаем завершающие точки и
    // пробелы, внутренние точки предложений остаются.
    const normalized = normalizeNarrationWhitespace(value).replace(/[\s.]+$/, '');
    if (!normalized) {
      issues.push(`empty-field:${field}`);
      return null;
    }
    if (normalized.length > maxLength) {
      issues.push(`field-length:${field}`);
    }
    return normalized;
  };

  const intro = normalizeField(record.intro, limits.maxIntroLength, 'intro');
  const outro = normalizeField(record.outro, limits.maxOutroLength, 'outro');

  if (!Array.isArray(record.highlights)) {
    issues.push('shape:highlights');
    return { content: null, issues };
  }

  if (record.highlights.length < MIN_HIGHLIGHTS || record.highlights.length > MAX_HIGHLIGHTS) {
    issues.push('shape:highlights-count');
  }

  const highlights: string[] = [];
  for (const item of record.highlights) {
    const normalized = normalizeField(item, limits.maxHighlightLength, 'highlight');
    highlights.push(normalized ?? '');
  }

  if (intro === null || outro === null || issues.length > 0) {
    return { content: null, issues };
  }

  return { content: { intro, highlights, outro }, issues };
}

/**
 * Содержательные проверки нормализованного текста: разметка/остатки markdown,
 * язык, дубликаты, капс, заглушки и числовая привязка к фактам.
 */
export function validateNarrationContent(
  content: NarrationContent,
  context: NarrationValidationContext
): string[] {
  const issues: string[] = [];
  const fields: Array<{ label: string; text: string }> = [
    { label: 'intro', text: content.intro },
    ...content.highlights.map((text, index) => ({
      label: `highlight-${index + 1}`,
      text,
    })),
    { label: 'outro', text: content.outro },
  ];

  for (const { label, text } of fields) {
    // Сырые угловые скобки/теги не пропускаем; экранирование — вторая линия защиты.
    if (text.includes('<') || text.includes('>')) {
      issues.push(`raw-html:${label}`);
    }
    if (hasUnbalancedBold(text)) {
      issues.push(`markdown:unbalanced-bold:${label}`);
    }
    if (/\*{3,}/.test(text)) {
      issues.push(`markdown:triple-asterisk:${label}`);
    }
    if (/#{2,}/.test(text)) {
      issues.push(`markdown:heading:${label}`);
    }
    if (/\[[^\]]*\]\([^)]*\)/.test(text)) {
      issues.push(`markdown:link:${label}`);
    }
    if (/https?:\/\//i.test(text) || /t\.me\//i.test(text) || /www\./i.test(text)) {
      issues.push(`markdown:url:${label}`);
    }
    if (/@\S/.test(text)) {
      issues.push(`mention:${label}`);
    }
    if (/(^|\s)#[^\s#]+/.test(text)) {
      issues.push(`hashtag:${label}`);
    }
    if (/\{[^}]*\}|\bundefined\b|\bnull\b|\bNaN\b|\.\.\./.test(text)) {
      issues.push(`placeholder:${label}`);
    }
    if (EMOJI_PATTERN.test(text)) {
      issues.push(`emoji:${label}`);
    }
    if (/[\u2013\u2014]/.test(text)) {
      issues.push(`dash:${label}`);
    }
    const lowerText = text.toLowerCase();
    if (CLICHE_PATTERNS.some((pattern) => pattern.test(lowerText))) {
      issues.push(`cliche:${label}`);
    }
  }

  const fullText = [content.intro, ...content.highlights, content.outro].join('\n');

  const capsWords = fullText.match(/[A-ZА-ЯЁ]{2,}/g) || [];
  if (capsWords.length > 2) {
    issues.push('caps');
  }

  const allLetters = fullText.match(UNICODE_LETTER_PATTERN) || [];
  const cyrillicLetters = fullText.match(/[А-Яа-яЁё]/g) || [];
  if (
    allLetters.length === 0 ||
    cyrillicLetters.length / allLetters.length < 0.5
  ) {
    issues.push('language');
  }

  // Дубликаты пунктов/абзацев
  const seen = new Set<string>();
  let hasDuplicates = false;
  for (const block of [content.intro, ...content.highlights, content.outro]) {
    const key = block.toLowerCase();
    if (seen.has(key)) {
      hasDuplicates = true;
    }
    seen.add(key);
  }
  if (hasDuplicates) {
    issues.push('duplicates');
  }

  // Числа только из фактов; обязательные числа должны присутствовать
  const known = new Set<string>(JSON.stringify(context.facts).match(/\d+/g));
  const generated = new Set<string>(fullText.match(/\d+/g));
  for (const token of generated) {
    if (!known.has(token)) {
      issues.push(`unknown-number:${token}`);
      break;
    }
  }
  for (const required of context.requiredNumbers) {
    if (!generated.has(required)) {
      issues.push(`missing-required-number:${required}`);
    }
  }

  return issues;
}

/**
 * Проверяет HTML собранного сообщения: допустимы только парные неностированные
 * `<b>...</b>`, никаких других тегов и «голых» `<`/`>`.
 */
export function findHtmlIssues(message: string): string[] {
  const issues: string[] = [];
  let depth = 0;
  let index = 0;

  while (index < message.length) {
    const char = message[index];
    if (char === '<') {
      if (message.startsWith('<b>', index)) {
        if (depth > 0) {
          issues.push('html-nested');
        }
        depth += 1;
        index += 3;
      } else if (message.startsWith('</b>', index)) {
        if (depth === 0) {
          issues.push('html-unbalanced');
        } else {
          depth -= 1;
        }
        index += 4;
      } else {
        issues.push('html-unknown-tag');
        break;
      }
    } else if (char === '>') {
      issues.push('html-stray-gt');
      break;
    } else {
      index += 1;
    }
  }

  if (depth !== 0) {
    issues.push('html-unclosed');
  }
  return issues;
}

/** Проверяет длину собранного сообщения и безопасность HTML. */
export function validateAssembledMessage(
  message: string,
  context: NarrationValidationContext
): string[] {
  const issues: string[] = [];
  if (message.length > context.limits.maxMessageLength) {
    issues.push('too-long');
  }
  if (message.length < context.limits.minMessageLength) {
    issues.push('too-short');
  }
  issues.push(...findHtmlIssues(message));
  if (message.includes('**')) {
    issues.push('markdown-leftover');
  }
  for (const line of message.split('\n')) {
    if (line.trimEnd().endsWith('.')) {
      issues.push('trailing-period');
    }
  }
  return issues;
}

/**
 * Общий конвейер: нормализация → проверки контента → сборка через `assemble` →
 * проверки собранного сообщения. Возвращает готовый текст или null + issues.
 */
export function validateAndAssembleNarration(
  raw: unknown,
  context: NarrationValidationContext,
  assemble: (rendered: NarrationContent) => string
): NarrationValidationOutcome {
  const normalized = normalizeNarrationContent(raw, context.limits);
  if (!normalized.content || normalized.issues.length > 0) {
    return { message: null, issues: normalized.issues };
  }

  const issues = validateNarrationContent(normalized.content, context);
  const rendered: NarrationContent = {
    intro: renderNarrationInline(normalized.content.intro),
    highlights: normalized.content.highlights.map((item) => renderNarrationInline(item)),
    outro: renderNarrationInline(normalized.content.outro),
  };
  const message = assemble(rendered);
  issues.push(...validateAssembledMessage(message, context));
  return { message: issues.length > 0 ? null : message, issues };
}
