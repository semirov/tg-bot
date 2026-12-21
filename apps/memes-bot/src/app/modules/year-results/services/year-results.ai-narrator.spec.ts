import { Logger } from '@nestjs/common';
import {
  UserYearStatistics,
  YearGeneralStatistics,
} from '../interfaces/year-statistics.interface';
import {
  YEAR_RESULTS_AI_ATTEMPTS,
  YearResultsAiNarrator,
} from './year-results.ai-narrator';

type UserAggregate = Pick<UserYearStatistics, 'totalProposed' | 'totalPublished' | 'totalCringe'>;

const NOW = new Date('2024-06-15T12:00:00.000Z');

function general(overrides: Partial<YearGeneralStatistics> = {}): YearGeneralStatistics {
  return {
    totalModeratedMessages: 0,
    totalMemes: 0,
    memesFromUsers: 0,
    memesFromObservatory: 0,
    totalProposedByUsers: 0,
    textMessagesToAdmin: 0,
    adminRepliedToMessages: 0,
    adminReplyPercentage: 0,
    cringeMemes: 0,
    duplicatesFound: 0,
    year: 2024,
    totalAuthors: 0,
    activeDaysWithMemes: 0,
    ...overrides,
  };
}

function fullGeneral(): YearGeneralStatistics {
  return general({
    year: 2024,
    totalMemes: 42,
    memesFromObservatory: 7,
    totalProposedByUsers: 20,
    memesFromUsers: 10,
    totalAuthors: 5,
    activeDaysWithMemes: 100,
    cringeMemes: 3,
    duplicatesFound: 2,
    duplicatesPercentage: 10,
    totalModeratedMessages: 50,
    textMessagesToAdmin: 4,
    adminRepliedToMessages: 2,
    adminReplyPercentage: 50,
    mostProductiveDay: new Date('2024-03-05'),
    mostProductiveDayCount: 4,
    mostActiveMonth: 'март',
    mostActiveMonthCount: 12,
    leastActiveMonth: 'июль',
    leastActiveMonthCount: 1,
    mostPopularPublicationMode: 'утро',
    averageTimeToModeration: 30,
    averageTimeFromModerationToPublication: 48,
    longestQueueDate: new Date('2024-05-01'),
    longestQueueLength: 6,
    topDuplicateUser: {
      username: 'x',
      firstName: 'y',
      lastName: 'z',
      duplicatesCount: 2,
      duplicatesPercentage: 20,
    },
  });
}

const FULL_USERS: UserAggregate[] = [
  { totalProposed: 20, totalPublished: 18, totalCringe: 1 },
  { totalProposed: 10, totalPublished: 1, totalCringe: 3 },
];

function personalUser(overrides: Partial<UserYearStatistics> = {}): UserYearStatistics {
  return {
    userId: 1,
    username: 'u1',
    firstName: 'Иван',
    lastName: 'Иванов',
    totalProposed: 10,
    totalPublished: 5,
    totalRejected: 2,
    totalCringe: 1,
    firstProposalDate: new Date('2024-01-01'),
    activeDays: 3,
    longestStreak: 2,
    mostProductiveDay: new Date('2024-02-01'),
    mostProductiveDayCount: 2,
    approvalRate: 50,
    averageTimeToPublication: 10,
    mostActiveTimeOfDay: 'утром',
    duplicatesCount: 1,
    duplicatesPercentage: 5,
    ...overrides,
  };
}

function generalNarration(overrides: Record<string, any> = {}): any {
  return {
    intro:
      'В **2024** году наш канал выпустил **42** поста: год получился тёплым, мемным и по-настоящему живым.',
    highlights: [
      '  Обсерватория\n\nнашла \t**7** постов: это **17%** всех публикаций года.  ',
      'Авторы предложили **20** постов, а в канал попало **10** из них.',
      'Самый активный месяц: **март**, **12** постов, а самый спокойный: **июль**.',
    ],
    outro:
      'Спасибо каждому, кто делился смехом: вместе мы сделали этот год ярче и добрее.',
    ...overrides,
  };
}

function personalNarration(overrides: Record<string, any> = {}): any {
  return {
    intro:
      'Твой **2024** год получился ярким: ты предложил **10** постов, и **5** из них попали в канал.',
    highlights: [
      'Ты был активен **3** дня, а самая длинная серия: **2** дня подряд.',
      'Процент одобрения: **50%**, а среднее время до публикации: **10** часов.',
      'Один пост попал в кринж, зато ты присылал идеи **утром** и почти не дублировал посты.',
    ],
    outro: 'Спасибо за тепло и юмор: с тобой канал стал по-настоящему живым и весёлым.',
    ...overrides,
  };
}

type ModeName = 'general' | 'personal';

function makeNarrator(
  completeJson: jest.Mock,
  config: { yearResultsAiEnabled?: boolean } = { yearResultsAiEnabled: true }
): YearResultsAiNarrator {
  return new YearResultsAiNarrator({ completeJson }, config);
}

const MODES: Array<{
  name: ModeName;
  label: string;
  maxTokensCeiling: number;
  temperature: number;
  valid: () => any;
  run: (narrator: YearResultsAiNarrator) => Promise<string | null>;
}> = [
  {
    name: 'general',
    label: 'year-results:general',
    maxTokensCeiling: 1200,
    temperature: 0.7,
    valid: () => generalNarration(),
    run: (narrator) => narrator.composeGeneral(fullGeneral(), FULL_USERS),
  },
  {
    name: 'personal',
    label: 'year-results:personal',
    maxTokensCeiling: 700,
    temperature: 0.8,
    valid: () => personalNarration(),
    run: (narrator) => narrator.composePersonal(personalUser(), 2024, 90, 10, NOW),
  },
];

function replaceAllFields(raw: any, fn: (text: string) => string): any {
  return {
    ...raw,
    intro: fn(raw.intro),
    highlights: raw.highlights.map(fn),
    outro: fn(raw.outro),
  };
}

function englishNarration(mode: ModeName): any {
  if (mode === 'general') {
    return {
      intro:
        'In **2024** the channel published **42** posts and the year felt warm and lively.',
      highlights: [
        'The observatory found **7** posts, which is **17%** of all publications.',
        'Authors proposed **20** posts and **10** of them reached the channel.',
        'The most active month was **March** and the calmest was **July**.',
      ],
      outro: 'Thank you to everyone who shared memes and made this year brighter.',
    };
  }
  return {
    intro:
      'Your **2024** year was bright: you proposed **10** posts and **5** of them were published.',
    highlights: [
      'You were active for **3** days and your longest streak was **2** days in a row.',
      'Your approval rate was **50%** and average time to publication was **10** hours.',
      'One post went to cringe, but you kept sending ideas in the morning.',
    ],
    outro: 'Thank you for the warmth and humour: the channel became livelier with you.',
  };
}

function digitsOnlyNarration(mode: ModeName): any {
  if (mode === 'general') {
    return {
      intro: '2024 42 7',
      highlights: ['17 20 10', '12 3 1', '2 50 5'],
      outro: '6 4 30',
    };
  }
  return {
    intro: '2024 10 5',
    highlights: ['3 2 50', '1 90 10', '5 2 3'],
    outro: '50 90 1',
  };
}

function tooLongNarration(mode: ModeName): any {
  if (mode === 'general') {
    return {
      intro: `В 2024 году канал выпустил 42 поста. ${'а'.repeat(1400)}`,
      highlights: ['а', 'б', 'в', 'г', 'д', 'е'].map((letter) => letter.repeat(200)),
      outro: 'ж'.repeat(1400),
    };
  }
  return {
    intro: `Ты предложил 10 постов, и 5 попали в канал. ${'а'.repeat(800)}`,
    highlights: ['б', 'в', 'г', 'д', 'е', 'ж'].map((letter) => letter.repeat(200)),
    outro: 'з'.repeat(600),
  };
}

function missingRequiredNarration(mode: ModeName): any {
  const raw = mode === 'general' ? generalNarration() : personalNarration();
  const target = mode === 'general' ? '42' : '10';
  const pattern = new RegExp(`\\b${target}\\b`, 'g');
  return replaceAllFields(raw, (text) => text.replace(pattern, 'много'));
}

const TINY_NARRATION = {
  intro: 'Привет',
  highlights: ['Раз', 'Два', 'Три'],
  outro: 'Пока',
};

function warnText(spy: jest.SpyInstance): string {
  return spy.mock.calls.map((call) => String(call[0])).join(' | ');
}

beforeEach(() => {
  jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe.each(MODES)('YearResultsAiNarrator [$name]', (mode) => {
  it('собирает валидный текст с детерминированными шапкой/хвостом', async () => {
    const completeJson = jest.fn().mockResolvedValue(mode.valid());
    const narrator = makeNarrator(completeJson);

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    if (mode.name === 'general') {
      expect(text!.startsWith('<b>Итоги 2024 года</b>\n\n')).toBe(true);
      expect(text).toContain('<b>Главное за год</b>');
      expect(text).toContain('• Обсерватория нашла <b>7</b> постов: это <b>17%</b> всех публикаций года');
      expect(text).toContain('• Авторы предложили <b>20</b> постов, а в канал попало <b>10</b> из них');
      expect(text).toContain('В <b>2024</b> году наш канал выпустил <b>42</b> поста');
      expect(text!.endsWith('#итоги_года')).toBe(true);
    } else {
      expect(text!.startsWith('<b>Твои итоги 2024 года</b>\n\n')).toBe(true);
      expect(text).toContain('<b>Главное за год</b>');
      expect(text).toContain('• Ты был активен <b>3</b> дня, а самая длинная серия: <b>2</b> дня подряд');
      expect(text).toContain('• Процент одобрения: <b>50%</b>, а среднее время до публикации: <b>10</b> часов');
      expect(text!.endsWith('Спасибо, что был со мной в этом году')).toBe(true);
    }
  });

  it('убирает завершающие точки из полей модели, сохраняя точки внутри предложений', async () => {
    const base = mode.valid();
    const twoSentenceIntro =
      mode.name === 'general'
        ? 'В **2024** году наш канал выпустил **42** поста. Год получился тёплым, мемным и живым.  '
        : 'Твой **2024** год получился ярким. Ты предложил **10** постов, и **5** из них попали в канал.  ';
    const completeJson = jest.fn().mockResolvedValue({
      ...base,
      intro: twoSentenceIntro,
      highlights: base.highlights.map((line: string) => `${line}...  `),
      outro: `${base.outro}. .  `,
    });
    const narrator = makeNarrator(completeJson);

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    if (mode.name === 'general') {
      expect(text).toContain(
        'В <b>2024</b> году наш канал выпустил <b>42</b> поста. Год получился тёплым, мемным и живым\n'
      );
    } else {
      expect(text).toContain(
        'Твой <b>2024</b> год получился ярким. Ты предложил <b>10</b> постов, и <b>5</b> из них попали в канал\n'
      );
    }
    for (const line of text!.split('\n')) {
      expect(line.trimEnd().endsWith('.')).toBe(false);
    }
  });

  it('передаёт опции вызова и не переопределяет модель', async () => {
    const completeJson = jest.fn().mockResolvedValue(mode.valid());
    const narrator = makeNarrator(completeJson);

    await mode.run(narrator);

    expect(completeJson).toHaveBeenCalledTimes(1);
    const [system, user, options] = completeJson.mock.calls[0];
    expect(system).toContain('**...**');
    expect(system).toContain('ТОЛЬКО факты');
    expect(user).toContain('"year":2024');
    expect(options.label).toBe(mode.label);
    expect(options.temperature).toBe(mode.temperature);
    expect(options.maxTokens).toBeGreaterThanOrEqual(300);
    expect(options.maxTokens).toBeLessThanOrEqual(mode.maxTokensCeiling);
    expect(options).not.toHaveProperty('model');
  });

  it('считает отсутствующий флаг включённым', async () => {
    const completeJson = jest.fn().mockResolvedValue(mode.valid());
    const narrator = makeNarrator(completeJson, {});

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(1);
  });

  it('возвращает null при выключенном флаге и не зовёт модель', async () => {
    const completeJson = jest.fn();
    const narrator = makeNarrator(completeJson, { yearResultsAiEnabled: false });

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(completeJson).not.toHaveBeenCalled();
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
  ])('возвращает null при пустом ответе (%s)', async (_name, raw) => {
    const completeJson = jest.fn().mockResolvedValue(raw);
    const narrator = makeNarrator(completeJson);

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(1);
  });

  it('возвращает null при ошибке DeepSeek', async () => {
    const completeJson = jest.fn().mockRejectedValue(new Error('network down'));
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(1);
    expect(warnText(warnSpy)).toContain('failed');
  });

  it('никогда не бросает наружу непредвиденную ошибку', async () => {
    const completeJson = jest.fn();
    const narrator = makeNarrator(completeJson);
    jest.spyOn(narrator as any, 'generate').mockRejectedValue(new Error('unexpected'));
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(warnText(warnSpy)).toContain('failed');
  });

  it('повторяет генерацию после ошибки валидации и возвращает валидный ответ', async () => {
    const completeJson = jest
      .fn()
      .mockResolvedValueOnce(TINY_NARRATION)
      .mockResolvedValueOnce(mode.valid());
    const narrator = makeNarrator(completeJson);

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(2);
    expect(completeJson.mock.calls[1][1]).toContain('отклонён');
    expect(completeJson.mock.calls[1][1]).toContain('too-short');
    expect(completeJson.mock.calls[1][2]).toEqual(
      expect.objectContaining({ label: mode.label })
    );
  });

  it('возвращает null после исчерпания попыток', async () => {
    const completeJson = jest.fn().mockResolvedValue(TINY_NARRATION);
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(YEAR_RESULTS_AI_ATTEMPTS);
    expect(warnText(warnSpy)).toContain(`attempt ${YEAR_RESULTS_AI_ATTEMPTS}/${YEAR_RESULTS_AI_ATTEMPTS}`);
  });

  it('повторяет генерацию после эмодзи в ответе и возвращает валидный текст', async () => {
    const withEmoji = { ...mode.valid(), outro: `${mode.valid().outro} 🔥` };
    const completeJson = jest.fn().mockResolvedValueOnce(withEmoji).mockResolvedValueOnce(mode.valid());
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(2);
    expect(completeJson.mock.calls[1][1]).toContain('emoji:outro');
    expect(warnText(warnSpy)).toContain('emoji:outro');
  });

  it('повторяет генерацию после длинного тире и возвращает валидный текст', async () => {
    const withDash = { ...mode.valid(), outro: `${mode.valid().outro} — вот так.` };
    const completeJson = jest.fn().mockResolvedValueOnce(withDash).mockResolvedValueOnce(mode.valid());
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(2);
    expect(completeJson.mock.calls[1][1]).toContain('dash:outro');
    expect(warnText(warnSpy)).toContain('dash:outro');
  });

  it('повторяет генерацию после клише и возвращает валидный текст', async () => {
    const withCliche = { ...mode.valid(), outro: `${mode.valid().outro} Спойлер: год был ярким.` };
    const completeJson = jest.fn().mockResolvedValueOnce(withCliche).mockResolvedValueOnce(mode.valid());
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    const text = await mode.run(narrator);

    expect(text).not.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(2);
    expect(completeJson.mock.calls[1][1]).toContain('cliche:outro');
    expect(warnText(warnSpy)).toContain('cliche:outro');
  });

  it('возвращает null, если клише повторяется в обеих попытках', async () => {
    const withCliche = { ...mode.valid(), outro: `${mode.valid().outro} Пора подвести итоги.` };
    const completeJson = jest.fn().mockResolvedValue(withCliche);
    const narrator = makeNarrator(completeJson);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn');

    await expect(mode.run(narrator)).resolves.toBeNull();
    expect(completeJson).toHaveBeenCalledTimes(YEAR_RESULTS_AI_ATTEMPTS);
    expect(warnText(warnSpy)).toContain('cliche:outro');
  });

  describe('валидация ответа модели', () => {
    const base = () => (mode.name === 'general' ? generalNarration() : personalNarration());

    async function expectRejected(raw: any, code: string): Promise<void> {
      const completeJson = jest.fn().mockResolvedValue(raw);
      const narrator = makeNarrator(completeJson);
      const warnSpy = jest.spyOn(Logger.prototype, 'warn');

      await expect(mode.run(narrator)).resolves.toBeNull();
      expect(warnText(warnSpy)).toContain(code);
    }

    it('отклоняет не-объект', () => expectRejected('oops', 'shape'));
    it('отклоняет пустой intro', () =>
      expectRejected({ ...base(), intro: '   ' }, 'empty-field'));
    it('отклоняет отсутствующий outro', () =>
      expectRejected({ ...base(), outro: undefined }, 'shape:outro'));
    it('отклоняет нестроковый outro', () =>
      expectRejected({ ...base(), outro: 42 }, 'shape:outro'));
    it('отклоняет highlights не массив', () =>
      expectRejected({ ...base(), highlights: 'нет' }, 'shape:highlights'));
    it('отклоняет меньше 3 пунктов', () =>
      expectRejected({ ...base(), highlights: base().highlights.slice(0, 2) }, 'shape:highlights-count'));
    it('отклоняет больше 6 пунктов', () =>
      expectRejected(
        {
          ...base(),
          highlights: [
            ...base().highlights,
            'Пункт четвёртый',
            'Пункт пятый',
            'Пункт шестой',
            'Пункт седьмой',
          ],
        },
        'shape:highlights-count'
      ));
    it('отклоняет нестроковый пункт', () =>
      expectRejected({ ...base(), highlights: [42, ...base().highlights.slice(1)] }, 'shape:highlight'));
    it('отклоняет пустой пункт', () =>
      expectRejected(
        { ...base(), highlights: [' \n\t ', ...base().highlights.slice(1)] },
        'empty-field:highlight'
      ));
    it('отклоняет слишком длинный пункт', () =>
      expectRejected(
        {
          ...base(),
          highlights: ['а'.repeat(201), ...base().highlights.slice(1)],
        },
        'field-length:highlight'
      ));
    it('отклоняет слишком длинный intro', () =>
      expectRejected(
        { ...base(), intro: 'а'.repeat(mode.name === 'general' ? 1501 : 901) },
        'field-length:intro'
      ));
    it('отклоняет слишком длинный outro', () =>
      expectRejected(
        { ...base(), outro: 'а'.repeat(mode.name === 'general' ? 1501 : 601) },
        'field-length:outro'
      ));
    it('отклоняет лишнее поле', () =>
      expectRejected({ ...base(), extra: 'лишнее' }, 'unexpected-field'));

    // Длина
    it('отклоняет слишком короткий текст', () => expectRejected(TINY_NARRATION, 'too-short'));
    it('отклоняет слишком длинный текст', () =>
      expectRejected(tooLongNarration(mode.name), 'too-long'));

    // Числовая привязка
    it('отклоняет выдуманное число', () =>
      expectRejected(
        { ...base(), outro: `${base().outro} и ещё 999 постов.` },
        'unknown-number:999'
      ));
    it('отклоняет процент, которого нет в фактах', () =>
      expectRejected(
        { ...base(), outro: `${base().outro} Это **77%** успеха.` },
        'unknown-number:77'
      ));
    it('требует обязательные числа из фактов', () =>
      expectRejected(missingRequiredNarration(mode.name), 'missing-required-number'));

    // HTML / markdown / упоминания / хэштеги
    it('отклоняет сырой HTML', () =>
      expectRejected(
        { ...base(), outro: `${base().outro} <script>alert('x')</script>` },
        'raw-html'
      ));
    it('отклоняет незакрытый **', () =>
      expectRejected({ ...base(), outro: `${base().outro} **незакрыто` }, 'markdown'));
    it('отклоняет ## заголовок', () =>
      expectRejected({ ...base(), outro: `${base().outro} ## Заголовок` }, 'markdown:heading'));
    it('отклоняет markdown-ссылку', () =>
      expectRejected(
        { ...base(), outro: `${base().outro} [текст](https://example.com)` },
        'markdown:link'
      ));
    it.each(['http://example.com', 'https://example.com', 't.me/channel', 'www.example.com'])(
      'отклоняет url %s',
      (url) => expectRejected({ ...base(), outro: `${base().outro} ${url}` }, 'markdown:url')
    );
    it('отклоняет @упоминание', () =>
      expectRejected({ ...base(), outro: `${base().outro} @vasya` }, 'mention'));
    it('отклоняет хэштег', () =>
      expectRejected({ ...base(), outro: `${base().outro} #мемы` }, 'hashtag'));
    it('отклоняет *** и более', () =>
      expectRejected({ ...base(), outro: `${base().outro} ***` }, 'markdown'));
    it.each([
      ['эмодзи-пиктограмму', '🔥'],
      ['variation selector', '\uFE0F'],
      ['ZWJ-последовательность', '👩\u200D💻'],
    ])('отклоняет %s в выводе модели', (_name, emoji) =>
      expectRejected({ ...base(), outro: `${base().outro} ${emoji}` }, 'emoji:outro'));
    it('отклоняет эмодзи в пункте highlights', () =>
      expectRejected(
        { ...base(), highlights: [`${base().highlights[0]} 🔥`, ...base().highlights.slice(1)] },
        'emoji:highlight-1'
      ));
    it.each([
      ['длинное тире (em dash)', '\u2014'],
      ['среднее тире (en dash)', '\u2013'],
    ])('отклоняет %s в выводе модели', (_name, dash) =>
      expectRejected({ ...base(), outro: `${base().outro} ${dash} вот так.` }, 'dash:outro'));
    it.each([
      ['уютный уголок', 'Наш уютный уголок стал ярче.'],
      ['спойлер', 'Спойлер: мемов было много.'],
      ['год подходит к концу', 'Год подходит к концу.'],
      ['пора подвести итоги', 'Пора подвести итоги.'],
      ['год пролетел незаметно', 'Год пролетел незаметно.'],
      ['как один день', 'Год пролетел как один день.'],
      ['давайте вспомним', 'Давайте вспомним этот год.'],
    ])('отклоняет штамп %s в выводе модели', (_name, phrase) =>
      expectRejected({ ...base(), outro: `${base().outro} ${phrase}` }, 'cliche:outro'));

    // Заглушки
    it.each(['{имя}', 'undefined', 'null', 'NaN', '...'])(
      'отклоняет заглушку %s',
      (token) =>
        expectRejected({ ...base(), outro: `${base().outro} ${token} конец` }, 'placeholder')
    );

    // Язык и санитария
    it('отклоняет нерусский текст', () =>
      expectRejected(englishNarration(mode.name), 'language'));
    it('отклоняет текст без букв', () =>
      expectRejected(digitsOnlyNarration(mode.name), 'language'));
    it('отклоняет управляющий символ (bell)', () =>
      expectRejected({ ...base(), intro: `${base().intro}\u0007` }, 'control-characters'));
    it('отклоняет управляющий символ (DEL)', () =>
      expectRejected({ ...base(), intro: `${base().intro}\u007f` }, 'control-characters'));
    it('отклоняет дубликаты абзацев', () =>
      expectRejected({ ...base(), outro: base().intro }, 'duplicates'));
    it('отклоняет перебор ЗАГЛАВНЫХ слов', () =>
      expectRejected({ ...base(), outro: `${base().outro} ЭТО ОЧЕНЬ КРУТО` }, 'caps'));
  });
});

describe('YearResultsAiNarrator факты промпта', () => {
  it('общий промпт содержит агрегаты лидеров и не содержит имён', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);
    const usersWithNames = [
      { ...FULL_USERS[0], username: 'vasya', firstName: 'Вася' },
      FULL_USERS[1],
    ] as UserAggregate[];

    await narrator.composeGeneral(fullGeneral(), usersWithNames);

    const prompt = completeJson.mock.calls[0][1];
    expect(prompt).toContain('"postsPublishedInChannel":42');
    expect(prompt).toContain('"leaderTopPublisherPublished":18');
    expect(prompt).toContain('"leaderTopCringeCount":3');
    expect(prompt).toContain('"bestSynergyRatioPercentage":90');
    expect(prompt).toContain('"mostPersistentRatioPercentage":10');
    expect(prompt).toContain('"mostProductiveDay":"5 марта"');
    expect(prompt).not.toContain('vasya');
    expect(prompt).not.toContain('Вася');
  });

  it('личный промпт содержит статистику, процентиль и даты, но не имя/id', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);
    const user = personalUser({
      userId: 777,
      username: 'secret_user',
      firstName: 'Секрет',
      lastName: 'Фамилия',
    });

    await narrator.composePersonal(user, 2024, 90, 10, NOW);

    const system = completeJson.mock.calls[0][0];
    const prompt = completeJson.mock.calls[0][1];
    expect(system).toContain('Не используй слово «процентиль»');
    expect(system).toContain('Поля, оканчивающиеся на Text');
    expect(system).toContain('не называй большое время «мгновенно»');
    expect(system).toContain('Числа пиши без пробелов между разрядами');
    expect(system).toContain('Не подменяй значения месяцев, времени суток и режимов публикации');
    expect(system).toContain('Не используй эмодзи и смайлики');
    expect(system).toContain('Не используй длинные тире');
    expect(system).toContain('лёгкие шутки');
    expect(system).toContain('расслабленный');
    expect(system).toContain('Пиши как живой человек');
    expect(system).toContain('Запрещены штампы');
    expect(system).toContain('уютный уголок');
    expect(system).toContain('спойлер');
    expect(system).toContain('год подходит к концу');
    expect(system).toContain('пора подвести итоги');
    expect(system).toContain('год пролетел незаметно');
    expect(system).toContain('как один день');
    expect(system).toContain('давайте вспомним');
    expect(system).toContain('сон админа');
    expect(system).toContain('ирония над самими цифрами');
    expect(system).toContain('Не ставь точку в конце пунктов и абзацев');
    expect(prompt).toContain('"totalProposed":10');
    expect(prompt).toContain('"totalPublished":5');
    expect(prompt).toContain('"firstProposalDate":"1 января"');
    expect(prompt).toContain('"mostProductiveDay":"1 февраля"');
    expect(prompt).toContain('"averageTimeToPublicationText":"10 часов"');
    expect(prompt).not.toContain('"averageTimeToPublication":');
    expect(prompt).not.toContain('"percentile"');
    expect(prompt).not.toContain('"totalUsers"');
    expect(prompt).not.toContain('secret_user');
    expect(prompt).not.toContain('Секрет');
    expect(prompt).not.toContain('Фамилия');
    expect(prompt).not.toContain('"userId"');
  });

  it('передаёт длительности готовыми русскими строками без сырых минут/часов', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);

    await narrator.composeGeneral(
      general({
        year: 2024,
        totalMemes: 42,
        averageTimeToModeration: 30,
        averageTimeFromModerationToPublication: 48,
      }),
      []
    );
    expect(completeJson.mock.calls[0][1]).toContain('"averageTimeToModerationText":"30 минут"');
    expect(completeJson.mock.calls[0][1]).toContain(
      '"averageTimeFromModerationToPublicationText":"2 дня"'
    );
    expect(completeJson.mock.calls[0][1]).not.toContain('averageTimeToModerationMinutes');
    expect(completeJson.mock.calls[0][1]).not.toContain(
      'averageTimeFromModerationToPublicationHours'
    );

    completeJson.mockClear();
    await narrator.composeGeneral(
      general({
        year: 2024,
        totalMemes: 42,
        averageTimeToModeration: 90,
        averageTimeFromModerationToPublication: 84,
      }),
      []
    );
    expect(completeJson.mock.calls[0][1]).toContain('"averageTimeToModerationText":"2 часа"');
    expect(completeJson.mock.calls[0][1]).toContain(
      '"averageTimeFromModerationToPublicationText":"3 дня 12 часов"'
    );

    completeJson.mockClear();
    await narrator.composePersonal(
      personalUser({ averageTimeToPublication: 226 }),
      2024,
      90,
      10,
      NOW
    );
    expect(completeJson.mock.calls[0][1]).toContain(
      '"averageTimeToPublicationText":"9 дней 10 часов"'
    );
    expect(completeJson.mock.calls[0][1]).not.toContain('"averageTimeToPublication":');

    // Дробные значения округляются до целых до склонения/остатка
    completeJson.mockClear();
    await narrator.composeGeneral(
      general({
        year: 2024,
        totalMemes: 42,
        averageTimeToModeration: 59.6,
        averageTimeFromModerationToPublication: 49.6,
      }),
      []
    );
    expect(completeJson.mock.calls[0][1]).toContain('"averageTimeToModerationText":"1 час"');
    expect(completeJson.mock.calls[0][1]).toContain(
      '"averageTimeFromModerationToPublicationText":"2 дня 2 часа"'
    );

    completeJson.mockClear();
    await narrator.composePersonal(
      personalUser({ averageTimeToPublication: 226.4 }),
      2024,
      90,
      10,
      NOW
    );
    expect(completeJson.mock.calls[0][1]).toContain(
      '"averageTimeToPublicationText":"9 дней 10 часов"'
    );
  });

  it('принимает общий текст модели без года: год даёт детерминированная шапка', async () => {
    const withoutYear = generalNarration({
      intro:
        'В этом году наш канал выпустил **42** поста: год получился тёплым, мемным и по-настоящему живым.',
    });
    const completeJson = jest.fn().mockResolvedValue(withoutYear);
    const narrator = makeNarrator(completeJson);

    const text = await narrator.composeGeneral(fullGeneral(), FULL_USERS);

    expect(text).not.toBeNull();
    expect(text).toContain('<b>Итоги 2024 года</b>');
    expect(text).toContain('В этом году наш канал выпустил <b>42</b> поста');
    // Год встречается только в шапке, но не в полях модели
    expect(text!.match(/2024/g)).toHaveLength(1);
    expect(completeJson).toHaveBeenCalledTimes(1);
  });

  it('не отдаёт NEXT_INTERVAL в факты общего промпта', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);

    await narrator.composeGeneral(
      general({ year: 2024, totalMemes: 42, mostPopularPublicationMode: 'NEXT_INTERVAL' }),
      []
    );

    expect(completeJson.mock.calls[0][1]).not.toContain('NEXT_INTERVAL');
  });

  it('передаёт лидеров только выше порогов', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);

    await narrator.composeGeneral(general({ year: 2024, totalMemes: 42 }), [
      { totalProposed: 10, totalPublished: 8, totalCringe: 0 },
    ]);
    expect(completeJson.mock.calls[0][1]).toContain('"bestSynergyRatioPercentage":80');
    expect(completeJson.mock.calls[0][1]).not.toContain('mostPersistentRatioPercentage');

    completeJson.mockClear();
    await narrator.composeGeneral(general({ year: 2024, totalMemes: 42 }), [
      { totalProposed: 10, totalPublished: 1, totalCringe: 0 },
    ]);
    expect(completeJson.mock.calls[0][1]).not.toContain('bestSynergyRatioPercentage');
    expect(completeJson.mock.calls[0][1]).toContain('"mostPersistentRatioPercentage":10');
  });

  it('не падает на невалидной или отсутствующей дате первого поста', async () => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);

    await expect(
      narrator.composePersonal(
        personalUser({ firstProposalDate: new Date('invalid') }),
        2024,
        90,
        10,
        NOW
      )
    ).resolves.toBeNull();
    expect(completeJson.mock.calls[0][1]).not.toContain('"firstProposalDate"');
    expect(completeJson.mock.calls[0][1]).not.toContain('"daysSinceFirstPost"');

    completeJson.mockClear();
    await expect(
      narrator.composePersonal(
        personalUser({
          firstProposalDate: undefined as any,
          mostProductiveDay: undefined as any,
          averageTimeToPublication: undefined,
        }),
        2024,
        90,
        10,
        NOW
      )
    ).resolves.toBeNull();
    expect(completeJson.mock.calls[0][1]).not.toContain('"firstProposalDate"');
    expect(completeJson.mock.calls[0][1]).not.toContain('"mostProductiveDay"');
    expect(completeJson.mock.calls[0][1]).not.toContain('"averageTimeToPublicationText"');
  });

  it.each(MODES)('промпт [$name] требует живой текст без штампов и выдуманных деталей', async (mode) => {
    const completeJson = jest.fn().mockResolvedValue(null);
    const narrator = makeNarrator(completeJson);

    await mode.run(narrator);

    const system = completeJson.mock.calls[0][0];
    expect(system).toContain('Пиши как живой человек');
    expect(system).toContain('Запрещены штампы');
    expect(system).toContain('сон админа');
    expect(system).toContain('ирония над самими цифрами');
    expect(system).toContain('Не используй длинные тире');
    expect(system).toContain('Не ставь точку в конце пунктов и абзацев');
  });

  it('экранирует & в тексте модели перед bold-разметкой', async () => {
    const completeJson = jest.fn().mockResolvedValue(
      generalNarration({
        outro:
          'Спасибо за смех & тепло: вместе мы сделали этот год ярче, добрее и веселее для всех.',
      })
    );
    const narrator = makeNarrator(completeJson);

    const text = await narrator.composeGeneral(fullGeneral(), FULL_USERS);

    expect(text).not.toBeNull();
    expect(text).toContain('смех &amp; тепло');
  });
});
