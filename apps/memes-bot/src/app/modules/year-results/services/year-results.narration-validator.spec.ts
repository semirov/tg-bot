import {
  escapeTelegramHtml,
  findHtmlIssues,
  normalizeNarrationContent,
  normalizeNarrationWhitespace,
  renderNarrationInline,
  validateAssembledMessage,
  validateNarrationContent,
} from './year-results.narration-validator';

const LIMITS = {
  maxIntroLength: 50,
  maxOutroLength: 50,
  maxHighlightLength: 20,
  maxMessageLength: 100,
  minMessageLength: 10,
};

describe('year-results.narration-validator helpers', () => {
  describe('escapeTelegramHtml / renderNarrationInline', () => {
    it('экранирует & < > и только потом превращает **...** в <b>', () => {
      expect(escapeTelegramHtml('a & b < c > d')).toBe('a &amp; b &lt; c &gt; d');
      expect(renderNarrationInline('a & b < c > d **жирный**')).toBe(
        'a &amp; b &lt; c &gt; d <b>жирный</b>'
      );
    });

    it('оставляет текст без ** как есть (после экранирования)', () => {
      expect(renderNarrationInline('обычный текст')).toBe('обычный текст');
    });
  });

  describe('normalizeNarrationWhitespace', () => {
    it('схлопывает пробелы/переносы/табы и убирает края', () => {
      expect(normalizeNarrationWhitespace('  a\n\n b\t c  ')).toBe('a b c');
    });

    it('заменяет управляющие символы пробелом', () => {
      expect(normalizeNarrationWhitespace('a\u0007b\u007fc')).toBe('a b c');
    });
  });

  describe('normalizeNarrationContent', () => {
    it.each([
      ['null', null],
      ['строка', 'oops'],
      ['массив', []],
      ['без highlights', { intro: 'a', outro: 'b' }],
    ])('отклоняет %s', (_name, raw) => {
      const result = normalizeNarrationContent(raw, LIMITS);
      expect(result.content).toBeNull();
      expect(result.issues.length).toBeGreaterThan(0);
    });

    it('отклоняет лишние поля', () => {
      const result = normalizeNarrationContent(
        { intro: 'a', highlights: ['a', 'b', 'c'], outro: 'b', extra: 1 },
        LIMITS
      );
      expect(result.content).toBeNull();
      expect(result.issues).toContain('unexpected-field:extra');
    });

    it('отклоняет пустое/нестроковое поле', () => {
      const empty = normalizeNarrationContent(
        { intro: '   ', highlights: ['a', 'b', 'c'], outro: 'b' },
        LIMITS
      );
      expect(empty.issues).toContain('empty-field:intro');
      const nonString = normalizeNarrationContent(
        { intro: 5, highlights: ['a', 'b', 'c'], outro: 'b' },
        LIMITS
      );
      expect(nonString.issues).toContain('shape:intro');
    });

    it('отклоняет неверное число пунктов и нестроковый пункт', () => {
      const two = normalizeNarrationContent(
        { intro: 'a', highlights: ['a', 'b'], outro: 'b' },
        LIMITS
      );
      expect(two.issues).toContain('shape:highlights-count');
      const nonString = normalizeNarrationContent(
        { intro: 'a', highlights: ['a', 1, 'b'], outro: 'b' },
        LIMITS
      );
      expect(nonString.issues).toContain('shape:highlight');
    });

    it('принимает корректную форму и нормализует пробелы', () => {
      const result = normalizeNarrationContent(
        { intro: '  Привет  ', highlights: [' раз ', 'два', 'три'], outro: 'Пока' },
        LIMITS
      );
      expect(result.issues).toEqual([]);
      expect(result.content).toEqual({
        intro: 'Привет',
        highlights: ['раз', 'два', 'три'],
        outro: 'Пока',
      });
    });

    it('срезает завершающие точки и пробелы, сохраняя внутренние точки', () => {
      const result = normalizeNarrationContent(
        {
          intro: 'Первое. Второе. .  ',
          highlights: ['Раз.', 'Два!', 'Три?  '],
          outro: 'Пока...',
        },
        LIMITS
      );
      expect(result.issues).toEqual([]);
      expect(result.content).toEqual({
        intro: 'Первое. Второе',
        highlights: ['Раз', 'Два!', 'Три?'],
        outro: 'Пока',
      });
    });

    it('отклоняет поле из одних точек как пустое', () => {
      const result = normalizeNarrationContent(
        { intro: '...', highlights: ['раз', 'два', 'три'], outro: 'Пока' },
        LIMITS
      );
      expect(result.issues).toContain('empty-field:intro');
      expect(result.content).toBeNull();
    });
  });

  describe('validateNarrationContent markdown leftovers', () => {
    it('отклоняет последовательность *** и более', () => {
      const issues = validateNarrationContent(
        {
          intro: 'Привет',
          highlights: ['Раз *** два', 'Три', 'Четыре'],
          outro: 'Пока',
        },
        { facts: {}, requiredNumbers: [], limits: LIMITS }
      );
      expect(issues).toContain('markdown:triple-asterisk:highlight-1');
    });

    it.each([
      ['em dash', '\u2014'],
      ['en dash', '\u2013'],
    ])('отклоняет %s', (_name, dash) => {
      const issues = validateNarrationContent(
        {
          intro: 'Привет',
          highlights: ['Раз', `Два ${dash} три`, 'Четыре'],
          outro: 'Пока',
        },
        { facts: {}, requiredNumbers: [], limits: LIMITS }
      );
      expect(issues).toContain('dash:highlight-2');
    });
  });

  describe('validateNarrationContent cliches', () => {
    it.each([
      ['уютный уголок', 'Наш уютный уголок стал ярче.'],
      ['уютного уголка', 'Для нашего уютного уголка это рекорд.'],
      ['спойлер', 'Спойлер: мемов было много.'],
      ['спойлер в верхнем регистре', 'СПОЙЛЕР: год был ярким.'],
      ['год подходит к концу', 'Год подходит к концу.'],
      ['пора подвести итоги', 'Пора подвести итоги.'],
      ['пора подводить итоги', 'Пора подводить итоги.'],
      ['год пролетел незаметно', 'Год пролетел незаметно.'],
      ['как один день', 'Год пролетел как один день.'],
      ['давайте вспомним', 'Давайте вспомним этот год.'],
      ['давай вспомним', 'Давай вспомним, что было.'],
    ])('отклоняет штамп %s', (_name, phrase) => {
      const issues = validateNarrationContent(
        {
          intro: 'Привет',
          highlights: ['Раз', 'Два', 'Три'],
          outro: phrase,
        },
        { facts: {}, requiredNumbers: [], limits: LIMITS }
      );
      expect(issues).toContain('cliche:outro');
    });

    it('не отклоняет слово «итоги» само по себе', () => {
      const issues = validateNarrationContent(
        {
          intro: 'Итоги года получились интересными.',
          highlights: ['Раз', 'Два', 'Три'],
          outro: 'Пока',
        },
        { facts: {}, requiredNumbers: [], limits: LIMITS }
      );
      expect(issues).not.toContain('cliche:intro');
    });
  });

  describe('findHtmlIssues', () => {
    it('пропускает только парные неностированные <b>', () => {
      expect(findHtmlIssues('<b>Итоги</b> и <b>ещё</b>')).toEqual([]);
    });

    it('ловит вложенные <b>', () => {
      expect(findHtmlIssues('<b><b>x</b></b>')).toContain('html-nested');
    });

    it('ловит закрывающий тег без открывающего', () => {
      expect(findHtmlIssues('x</b>')).toContain('html-unbalanced');
    });

    it('ловит неизвестный тег', () => {
      expect(findHtmlIssues('<i>x</i>')).toContain('html-unknown-tag');
    });

    it('ловит голый >', () => {
      expect(findHtmlIssues('a > b')).toContain('html-stray-gt');
    });

    it('ловит незакрытый <b>', () => {
      expect(findHtmlIssues('<b>x')).toContain('html-unclosed');
    });
  });

  describe('validateAssembledMessage', () => {
    const context = {
      facts: {},
      requiredNumbers: [],
      limits: LIMITS,
    };

    it('ловит слишком длинное и слишком короткое сообщение', () => {
      expect(validateAssembledMessage('x'.repeat(101), context)).toContain('too-long');
      expect(validateAssembledMessage('x', context)).toContain('too-short');
    });

    it('ловит оставшиеся ** в собранном сообщении', () => {
      expect(validateAssembledMessage('<b>ок</b> ****', context)).toContain(
        'markdown-leftover'
      );
    });

    it('ловит строки собранного сообщения с точкой в конце', () => {
      const message = '<b>Итоги 2024 года</b>\n\n• Строка с точкой.\nЕщё строка';
      expect(validateAssembledMessage(message, context)).toContain('trailing-period');
    });
  });
});
