import { Logger } from '@nestjs/common';
import { differenceInDays, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { DeepSeekOptions } from '../../llm/interfaces/deepseek.interface';
import {
  UserYearStatistics,
  YearGeneralStatistics,
} from '../interfaces/year-statistics.interface';
import {
  NarrationContent,
  NarrationLimits,
  validateAndAssembleNarration,
} from './year-results.narration-validator';
import { YearResultsFormatter } from './year-results.formatter';

/** Настройка, нужная нарратору: выключатель AI-текста итогов года. */
export interface YearResultsAiConfig {
  readonly yearResultsAiEnabled?: boolean;
}

/**
 * Минимальный контракт LLM-клиента: хватает `completeJson`.
 * Позволяет тестировать нарратор без реального DeepSeekService.
 */
export interface YearResultsLlmClient {
  completeJson<T>(system: string, user: string, options?: DeepSeekOptions): Promise<T | null>;
}

/** Срез пользовательской статистики для обезличенных фактов о лидерах. */
type UserAggregate = Pick<UserYearStatistics, 'totalProposed' | 'totalPublished' | 'totalCringe'>;

/** Число попыток сгенерировать валидный текст (постоянная, юнит-тестируемая). */
export const YEAR_RESULTS_AI_ATTEMPTS = 2;

const GENERAL_LABEL = 'year-results:general';
const PERSONAL_LABEL = 'year-results:personal';

const GENERAL_MAX_TOKENS = 1000;
const PERSONAL_MAX_TOKENS = 700;
const GENERAL_TEMPERATURE = 0.7;
const PERSONAL_TEMPERATURE = 0.8;

const GENERAL_LIMITS: NarrationLimits = {
  maxIntroLength: 1500,
  maxOutroLength: 1500,
  maxHighlightLength: 200,
  maxMessageLength: 3800,
  minMessageLength: 300,
};

const PERSONAL_LIMITS: NarrationLimits = {
  maxIntroLength: 900,
  maxOutroLength: 600,
  maxHighlightLength: 200,
  maxMessageLength: 2500,
  minMessageLength: 180,
};

const QUALITY_RULES = [
  'Используй ТОЛЬКО факты и числа из переданного JSON: не придумывай новые факты и числа.',
  'Пиши как живой человек: без клише, воды и шаблонных вступлений.',
  'Начинай intro с конкретного факта или числа из JSON либо с неожиданного поворота, а не с общих фраз.',
  'Запрещены штампы: «уютный уголок», «спойлер», «год подходит к концу», «пора подвести итоги», «год пролетел незаметно», «как один день», «давайте вспомним».',
  'Шутки и ирония должны опираться ТОЛЬКО на факты и числа из JSON: не выдумывай людей, события и утверждения, которых нет в JSON (например, про сон админа, лайки, комментарии или подписчиков, если их нет в фактах). Лёгкая ирония над самими цифрами приветствуется: рекордный день, тихий месяц, доля обсерватории, архив кринжа.',
  'Поля, оканчивающиеся на Text, - готовые русские формулировки: копируй их как есть и не пересчитывай единицы (минуты/часы/дни).',
  'Не преувеличивай и не придумывай интерпретации, противоречащие числам (например, не называй большое время «мгновенно»): факты и оценки должны быть нейтрально-тёплыми и короткими, шутки не должны спорить с цифрами.',
  'Поля с Percentage / Rate означают проценты.',
  'Числа пиши без пробелов между разрядами (например, 12400, а не 12 400).',
  'Не подменяй значения месяцев, времени суток и режимов публикации: используй значения из фактов как есть.',
  'Не используй длинные тире (em dash U+2014 и en dash U+2013): пиши двоеточие, запятую или обычный дефис.',
  'Для выделения чисел и ключевых фраз используй **...** (двойные звёздочки).',
  'Не используй HTML-теги, ссылки, упоминания (@), хэштеги и заголовки markdown.',
  'Не используй эмодзи и смайлики.',
  'Пиши по-русски короткими предложениями, без канцелярита и без слов ЗАГЛАВНЫМИ буквами.',
  'Не ставь точку в конце пунктов и абзацев.',
  'Ответ строго в виде JSON:',
  '{"intro":"1-2 коротких предложения-вступления","highlights":["3-6 коротких пунктов о главном за год"],"outro":"1-2 коротких предложения-финала"}',
  'В highlights должно быть от 3 до 6 пунктов, каждый - одна короткая фраза (до 200 символов) без переносов строк.',
];

const GENERAL_SYSTEM_PROMPT = [
  'Ты пишешь поздравительный пост-итоги года для Telegram-канала с мемами.',
  'Тон: расслабленный, весёлый, тёплый, без пафоса и канцелярита.',
  'Добавь одну или две лёгкие шутки или ироничные фразы про мемы и статистику.',
  'Шутка должна опираться на факты и числа из JSON: не выдумывай новые факты, события и людей, не противоречь числам и не шути зло или обидно.',
  ...QUALITY_RULES,
].join('\n');

const PERSONAL_SYSTEM_PROMPT = [
  'Ты пишешь персональные итоги года для подписчика Telegram-канала с мемами.',
  'Обращайся на «ты», тон дружелюбный, расслабленный и весёлый.',
  'Добавь одну или две лёгкие шутки или ироничные фразы про мемы и статистику, которые опираются на факты и числа из JSON.',
  'Юмор должен подходить и для скромной статистики: не подшучивай над пользователем, особенно над низкими числами и дубликатами.',
  'Не выдумывай новые факты, события и людей и не противоречь числам.',
  'Не используй слово «процентиль» и не придумывай место в рейтинге или проценты:',
  'если сомневаешься, как описать положение пользователя, просто не упоминай рейтинг.',
  'Финальную благодарность не пиши: она добавится автоматически.',
  ...QUALITY_RULES,
].join('\n');

interface GenerateParams {
  label: string;
  system: string;
  basePrompt: string;
  facts: Record<string, unknown>;
  requiredNumbers: string[];
  limits: NarrationLimits;
  maxTokens: number;
  temperature: number;
  assemble: (rendered: NarrationContent) => string;
}

/**
 * AI-нарратор итогов года: общего поста канала и персональных сообщений.
 *
 * Собирает компактный JSON фактов из уже посчитанной статистики, просит
 * DeepSeek написать вступление, 3–6 тезисов и финал, затем общий валидатор
 * проверяет форму, длину, числовую привязку к фактам, разметку, язык и
 * дубликаты, а детерминированные шапка/хвост добавляются самим нарратором.
 * При ошибке проверки делается до двух попыток (вторая — с подсказкой об
 * ошибках). Любой сбой (флаг выключен, модель молчит/ошиблась, обе попытки
 * невалидны) возвращает `null` — вызывающий код публикует детерминированный
 * шаблон. Наружу нарратор никогда не бросает исключений.
 *
 * Модель не переопределяется: вызов идёт через главную модель DeepSeek
 * (`deepseek-v4-pro` при `DEEPSEEK_USE_PRO_MODEL=true`, по умолчанию).
 */
export class YearResultsAiNarrator {
  private readonly logger = new Logger(YearResultsAiNarrator.name);

  constructor(
    private readonly llm: YearResultsLlmClient,
    private readonly config: YearResultsAiConfig
  ) {}

  /**
   * Собирает AI-текст общего поста итогов года.
   *
   * @param general общие показатели за год
   * @param users обезличенный срез пользовательской статистики
   * @returns готовый Telegram-HTML или `null`, если нужен шаблон
   */
  public async composeGeneral(
    general: YearGeneralStatistics,
    users: UserAggregate[]
  ): Promise<string | null> {
    try {
      if (this.config.yearResultsAiEnabled === false) {
        return null;
      }
      const facts = this.buildGeneralFacts(general, users);
      return await this.generate({
        label: GENERAL_LABEL,
        system: GENERAL_SYSTEM_PROMPT,
        basePrompt: this.buildUserPrompt(facts),
        facts,
        // Год всегда есть в детерминированной шапке, поэтому в тексте модели
        // его не требуем — иначе модель закономерно его опускает и падает проверка.
        requiredNumbers: [String(general.totalMemes)],
        limits: GENERAL_LIMITS,
        maxTokens: GENERAL_MAX_TOKENS,
        temperature: GENERAL_TEMPERATURE,
        assemble: (rendered) => this.renderGeneral(general.year, rendered),
      });
    } catch (error) {
      this.logger.warn(`Year results AI narration failed (general): ${String(error)}`);
      return null;
    }
  }

  /**
   * Собирает AI-текст персонального сообщения пользователю.
   *
   * @param user персональная статистика
   * @param year отчётный год
   * @param _percentile процентиль (в факты не передаётся, чтобы модель не сочиняла рейтинг)
   * @param _totalUsers всего пользователей (в факты не передаётся по той же причине)
   * @param now текущий момент для «сколько дней с первого поста»
   * @returns готовый Telegram-HTML или `null`, если нужен шаблон
   */
  public async composePersonal(
    user: UserYearStatistics,
    year: number,
    _percentile: number,
    _totalUsers: number,
    now: Date
  ): Promise<string | null> {
    try {
      if (this.config.yearResultsAiEnabled === false) {
        return null;
      }
      const facts = this.buildPersonalFacts(user, year, now);
      return await this.generate({
        label: PERSONAL_LABEL,
        system: PERSONAL_SYSTEM_PROMPT,
        basePrompt: this.buildUserPrompt(facts),
        facts,
        requiredNumbers: [String(user.totalProposed), String(user.totalPublished)],
        limits: PERSONAL_LIMITS,
        maxTokens: PERSONAL_MAX_TOKENS,
        temperature: PERSONAL_TEMPERATURE,
        assemble: (rendered) => this.renderPersonal(year, rendered),
      });
    } catch (error) {
      this.logger.warn(`Year results AI narration failed (personal): ${String(error)}`);
      return null;
    }
  }

  /** Общий цикл генерации с валидацией и повтором при ошибках проверки. */
  private async generate(params: GenerateParams): Promise<string | null> {
    let previousIssues: string[] = [];

    for (let attempt = 1; attempt <= YEAR_RESULTS_AI_ATTEMPTS; attempt += 1) {
      const userPrompt =
        previousIssues.length > 0
          ? `${params.basePrompt}\n\nПредыдущий ответ отклонён проверкой: ${previousIssues.join(
              ', '
            )}. Исправь ошибки и верни строго JSON.`
          : params.basePrompt;

      let raw: unknown;
      try {
        raw = await this.llm.completeJson<NarrationContent>(params.system, userPrompt, {
          label: params.label,
          maxTokens: params.maxTokens,
          temperature: params.temperature,
        });
      } catch (error) {
        this.logger.warn(`Year results AI narration failed (${params.label}): ${String(error)}`);
        return null;
      }

      if (!raw) {
        return null;
      }

      const outcome = validateAndAssembleNarration(
        raw,
        { facts: params.facts, requiredNumbers: params.requiredNumbers, limits: params.limits },
        params.assemble
      );
      if (outcome.message) {
        return outcome.message;
      }

      previousIssues = outcome.issues;
      this.logger.warn(
        `Year results AI narration rejected (${params.label}, attempt ${attempt}/${YEAR_RESULTS_AI_ATTEMPTS}): ${previousIssues.join(
          ', '
        )}`
      );
    }

    return null;
  }

  /** Компактный JSON фактов общего поста (без имён пользователей). */
  private buildGeneralFacts(
    general: YearGeneralStatistics,
    users: UserAggregate[]
  ): Record<string, unknown> {
    const topPublisherPublished = users.reduce(
      (max, user) => Math.max(max, user.totalPublished),
      0
    );
    const topCringeCount = users.reduce((max, user) => Math.max(max, user.totalCringe), 0);

    const synergy = users
      .filter((u) => u.totalProposed >= 10)
      .map((u) => ({ ratio: (u.totalPublished / u.totalProposed) * 100 }))
      .sort((a, b) => b.ratio - a.ratio)[0];

    const persistent = users
      .filter((u) => u.totalProposed >= 10 && u.totalPublished > 0)
      .map((u) => ({ ratio: (u.totalPublished / u.totalProposed) * 100 }))
      .sort((a, b) => a.ratio - b.ratio)[0];

    return {
      year: general.year,
      postsPublishedInChannel: general.totalMemes,
      observatoryPostsPublished: general.memesFromObservatory,
      observatorySharePercentage: Math.round(
        (general.memesFromObservatory / Math.max(1, general.totalMemes)) * 100
      ),
      postsProposedByUsers: general.totalProposedByUsers,
      postsPublishedFromUsers: general.memesFromUsers,
      userPostsPublishSharePercentage: Math.round(
        (general.memesFromUsers / Math.max(1, general.totalProposedByUsers)) * 100
      ),
      userPostsChannelSharePercentage: Math.round(
        (general.memesFromUsers / Math.max(1, general.totalMemes)) * 100
      ),
      authorsCount: general.totalAuthors,
      activeDays: general.activeDaysWithMemes,
      cringePosts: general.cringeMemes,
      duplicatesFound: general.duplicatesFound,
      duplicatesPercentage: general.duplicatesPercentage,
      textMessagesToAdmin: general.textMessagesToAdmin,
      adminReplies: general.adminRepliedToMessages,
      adminReplyPercentage: general.adminReplyPercentage,
      moderatedMessages: general.totalModeratedMessages,
      averageTimeToModerationText: this.formatMinutesText(general.averageTimeToModeration),
      averageTimeFromModerationToPublicationText: this.formatHoursText(
        general.averageTimeFromModerationToPublication
      ),
      mostProductiveDay: this.formatDay(general.mostProductiveDay),
      mostProductiveDayCount: general.mostProductiveDayCount,
      mostActiveMonth: general.mostActiveMonth,
      mostActiveMonthCount: general.mostActiveMonthCount,
      leastActiveMonth: general.leastActiveMonth,
      leastActiveMonthCount: general.leastActiveMonthCount,
      mostPopularPublicationMode:
        general.mostPopularPublicationMode === 'NEXT_INTERVAL'
          ? undefined
          : general.mostPopularPublicationMode,
      longestQueueDay: this.formatDay(general.longestQueueDate),
      longestQueueLength: general.longestQueueLength,
      topDuplicateAuthorDuplicatesCount: general.topDuplicateUser?.duplicatesCount,
      topDuplicateAuthorDuplicatesPercentage: general.topDuplicateUser?.duplicatesPercentage,
      leaderTopPublisherPublished: topPublisherPublished,
      leaderTopCringeCount: topCringeCount,
      bestSynergyRatioPercentage:
        synergy && synergy.ratio >= 70 ? Math.round(synergy.ratio) : undefined,
      mostPersistentRatioPercentage:
        persistent && persistent.ratio < 50 ? Math.round(persistent.ratio) : undefined,
      usersWithPersonalResults: users.length,
    };
  }

  /** Компактный JSON фактов персонального сообщения (без userId/username/имени). */
  private buildPersonalFacts(
    user: UserYearStatistics,
    year: number,
    now: Date
  ): Record<string, unknown> {
    return {
      year,
      totalProposed: user.totalProposed,
      totalPublished: user.totalPublished,
      totalRejected: user.totalRejected,
      totalCringe: user.totalCringe,
      activeDays: user.activeDays,
      longestStreak: user.longestStreak,
      approvalRate: user.approvalRate,
      averageTimeToPublicationText: this.formatHoursText(user.averageTimeToPublication),
      mostActiveTimeOfDay: user.mostActiveTimeOfDay,
      duplicatesCount: user.duplicatesCount,
      duplicatesPercentage: user.duplicatesPercentage,
      firstProposalDate: this.formatDay(user.firstProposalDate),
      mostProductiveDay: this.formatDay(user.mostProductiveDay),
      mostProductiveDayCount: user.mostProductiveDayCount,
      daysSinceFirstPost: this.daysSinceFirstPost(user.firstProposalDate, now),
    };
  }

  /**
   * Готовая русская строка для среднего времени модерации (минуты → часы).
   */
  private formatMinutesText(minutes?: number): string | undefined {
    if (minutes === undefined) {
      return undefined;
    }
    const roundedMinutes = Math.round(minutes);
    if (roundedMinutes < 60) {
      return `${roundedMinutes} ${YearResultsFormatter.getMinutesWord(roundedMinutes)}`;
    }
    const hours = Math.round(roundedMinutes / 60);
    return `${hours} ${YearResultsFormatter.getHoursWord(hours)}`;
  }

  /**
   * Готовая русская строка для среднего времени (часы → дни и часы).
   * Без «и» — пример: «9 дней 10 часов», «3 дня 12 часов», «5 часов».
   */
  private formatHoursText(hours?: number): string | undefined {
    if (hours === undefined) {
      return undefined;
    }
    const totalHours = Math.round(hours);
    if (totalHours < 24) {
      return `${totalHours} ${YearResultsFormatter.getHoursWord(totalHours)}`;
    }
    const days = Math.floor(totalHours / 24);
    const remaining = totalHours % 24;
    const daysText = `${days} ${YearResultsFormatter.getDaysWord(days)}`;
    if (remaining > 0) {
      return `${daysText} ${remaining} ${YearResultsFormatter.getHoursWord(remaining)}`;
    }
    return daysText;
  }

  /** Дата в читаемом виде (`5 марта`), либо undefined при отсутствии/невалидности. */
  private formatDay(day?: Date | string): string | undefined {
    if (!day) {
      return undefined;
    }
    const parsed = new Date(day);
    if (Number.isNaN(parsed.getTime())) {
      return undefined;
    }
    return format(parsed, 'd MMMM', { locale: ru });
  }

  /** Сколько дней прошло с первого поста, либо undefined при отсутствии/невалидности. */
  private daysSinceFirstPost(firstDate: Date | undefined, now: Date): number | undefined {
    if (!firstDate) {
      return undefined;
    }
    const parsed = new Date(firstDate);
    if (Number.isNaN(parsed.getTime())) {
      return undefined;
    }
    return differenceInDays(now, parsed);
  }

  /** Текст запроса с компактным JSON фактов. */
  private buildUserPrompt(facts: Record<string, unknown>): string {
    return `Факты об итогах года (JSON):\n${JSON.stringify(facts)}\n\nСобери по ним короткий пост.`;
  }

  /** Собирает общий пост с детерминированными шапкой и хэштегом. */
  private renderGeneral(year: number, narration: NarrationContent): string {
    const lines: string[] = [];
    lines.push(`<b>Итоги ${year} года</b>`);
    lines.push('');
    lines.push(narration.intro);
    lines.push('');
    lines.push('<b>Главное за год</b>');
    for (const highlight of narration.highlights) {
      lines.push(`• ${highlight}`);
    }
    lines.push('');
    lines.push(narration.outro);
    lines.push('');
    lines.push('#итоги_года');
    return lines.join('\n');
  }

  /** Собирает персональное сообщение с детерминированными шапкой и благодарностью. */
  private renderPersonal(year: number, narration: NarrationContent): string {
    const lines: string[] = [];
    lines.push(`<b>Твои итоги ${year} года</b>`);
    lines.push('');
    lines.push(narration.intro);
    lines.push('');
    lines.push('<b>Главное за год</b>');
    for (const highlight of narration.highlights) {
      lines.push(`• ${highlight}`);
    }
    lines.push('');
    lines.push(narration.outro);
    lines.push('');
    lines.push('Спасибо, что был со мной в этом году');
    return lines.join('\n');
  }
}
