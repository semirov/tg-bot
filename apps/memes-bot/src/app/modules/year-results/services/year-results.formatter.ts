import { differenceInDays, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { formatUserName as formatDisplayName } from '../../../shared/display-name';
import { pluralizeRu } from '../../../shared/russian-plural';
import {
  UserYearStatistics,
  YearGeneralStatistics,
  YearResultsPreview,
} from '../interfaces/year-statistics.interface';

/**
 * Чистый форматтер итогов года.
 *
 * Все методы детерминированы, не обращаются к сети/БД и не хранят состояние:
 * собирают HTML-тексты итогов из переданных аргументов. Логика вынесена из
 * god-class `YearResultsService`, который оставляет у себя тонкие делегирующие
 * обёртки. Единственная внешняя зависимость - момент времени `now` для
 * `formatPersonalMessage`; он передаётся аргументом и не привязывает класс к
 * конкретным часам.
 */
export class YearResultsFormatter {
  /**
   * Форматирует общую статистику для публикации.
   *
   * Текст разбит на короткие разделы с жирными заголовками и пунктами `•`,
   * чтобы длинные показатели читались с первого взгляда. Метод остаётся
   * детерминированным шаблоном (и запасным вариантом для AI-нарратора).
   *
   * @param general общие показатели за год
   * @param users срез пользовательских показателей для обезличенных лидеров
   * @returns HTML-текст общей статистики
   */
  public formatGeneralStatistics(
    general: YearGeneralStatistics,
    users: Pick<UserYearStatistics, 'totalProposed' | 'totalPublished' | 'totalCringe'>[]
  ): string {
    const year = general.year;
    const sections: string[] = [`<b>Итоги ${year} года</b>`];

    // Раздел «Канал за год»: публикации, авторы, активность, кринж и дубликаты
    const channelLines: string[] = [];
    channelLines.push(
      `Опубликовано <b>${general.totalMemes}</b> ${YearResultsFormatter.getPostsWord(
        general.totalMemes
      )}.`
    );

    // Статистика по обсерватории
    if (general.memesFromObservatory > 0) {
      const observatoryPercent = Math.round(
        (general.memesFromObservatory / general.totalMemes) * 100
      );
      channelLines.push(
        `Из них <b>${general.memesFromObservatory}</b> ${YearResultsFormatter.getPostsWord(
          general.memesFromObservatory
        )} (<b>${observatoryPercent}%</b>) ${
          general.memesFromObservatory === 1 ? 'был найден' : 'были найдены'
        } обсерваторией.`
      );
    }

    // Статистика по пользовательским постам
    if (general.totalProposedByUsers > 0) {
      channelLines.push(
        `Пользователи предложили <b>${general.totalProposedByUsers}</b> ${YearResultsFormatter.getPostsWord(
          general.totalProposedByUsers
        )}.`
      );

      if (general.memesFromUsers > 0) {
        const userPublishedPercent = Math.round(
          (general.memesFromUsers / general.totalProposedByUsers) * 100
        );
        const userFromTotalPercent = Math.round(
          (general.memesFromUsers / general.totalMemes) * 100
        );

        channelLines.push(
          `Опубликовано <b>${general.memesFromUsers}</b> из них (<b>${userPublishedPercent}%</b>): это <b>${userFromTotalPercent}%</b> всех постов канала.`
        );
      }
    }

    // Количество авторов
    if (general.totalAuthors > 0) {
      channelLines.push(
        `<b>${general.totalAuthors}</b> ${YearResultsFormatter.getAuthorsWord(
          general.totalAuthors
        )} ${general.totalAuthors === 1 ? 'создавал' : 'создавали'} контент для канала.`
      );
    }

    // Активные дни
    if (general.activeDaysWithMemes > 0) {
      channelLines.push(
        `Посты предлагали в течение <b>${general.activeDaysWithMemes}</b> ${YearResultsFormatter.getDaysWord(
          general.activeDaysWithMemes
        )}.`
      );
    }

    // Кринж и дубликаты
    const hasCringeOrDuplicates = general.cringeMemes > 0 || general.duplicatesFound > 0;

    if (hasCringeOrDuplicates) {
      let line = '';
      if (general.cringeMemes > 0) {
        line = `<b>${general.cringeMemes}</b> ${YearResultsFormatter.getPostsWord(
          general.cringeMemes
        )} ${general.cringeMemes === 1 ? 'попал' : 'попали'} в кринж`;

        if (general.duplicatesFound > 0) {
          line += `, а система нашла <b>${general.duplicatesFound}</b> ${YearResultsFormatter.getDuplicatesWord(
            general.duplicatesFound
          )}`;
        }
      } else if (general.duplicatesFound > 0) {
        line = `Система нашла <b>${general.duplicatesFound}</b> ${YearResultsFormatter.getDuplicatesWord(
          general.duplicatesFound
        )}`;
      }
      channelLines.push(`${line}.`);
    }

    // Статистика по доле дубликатов
    if (general.duplicatesPercentage !== undefined && general.duplicatesPercentage > 0) {
      let line = `<b>${general.duplicatesPercentage}%</b> предложенных постов ${
        general.duplicatesPercentage === 1 ? 'оказался дубликатом' : 'оказались дубликатами'
      }`;

      if (general.topDuplicateUser && general.topDuplicateUser.duplicatesCount > 0) {
        line += `, у одного автора доля дубликатов: <b>${general.topDuplicateUser.duplicatesPercentage}%</b>`;
      }
      channelLines.push(`${line}.`);
    }

    // Самый продуктивный день
    if (general.mostProductiveDay && general.mostProductiveDayCount) {
      const productiveDate = format(new Date(general.mostProductiveDay), 'd MMMM', {
        locale: ru,
      });
      channelLines.push(
        `Самым продуктивным днём стало <b>${productiveDate}</b>: ${
          general.mostProductiveDayCount === 1 ? 'предложен' : 'предложено'
        } <b>${general.mostProductiveDayCount}</b> ${YearResultsFormatter.getPostsWord(
          general.mostProductiveDayCount
        )}.`
      );
    }

    // Статистика по месяцам
    if (general.mostActiveMonth && general.mostActiveMonthCount) {
      channelLines.push(
        `Самый активный месяц: <b>${general.mostActiveMonth}</b>, <b>${general.mostActiveMonthCount}</b> ${YearResultsFormatter.getPostsWord(
          general.mostActiveMonthCount
        )}.`
      );

      if (general.leastActiveMonth && general.leastActiveMonthCount) {
        channelLines.push(
          `Самый спокойный месяц: <b>${general.leastActiveMonth}</b>, <b>${general.leastActiveMonthCount}</b> ${YearResultsFormatter.getPostsWord(
            general.leastActiveMonthCount
          )}.`
        );
      }
    }

    // Популярный режим публикации (кроме NEXT_INTERVAL)
    if (
      general.mostPopularPublicationMode &&
      general.mostPopularPublicationMode !== 'NEXT_INTERVAL'
    ) {
      channelLines.push(
        `Чаще всего посты публиковались в режиме <b>${general.mostPopularPublicationMode}</b>.`
      );
    }

    sections.push(
      [`<b>Канал за год</b>`, ...YearResultsFormatter.formatBulletLines(channelLines)].join('\n')
    );

    // Раздел «Обращения и модерация»
    const moderationLines: string[] = [];

    if (general.textMessagesToAdmin > 0) {
      let line = `Админу написали <b>${general.textMessagesToAdmin}</b> ${YearResultsFormatter.getTimesWord(
        general.textMessagesToAdmin
      )}`;

      if (general.adminRepliedToMessages > 0) {
        line += `, на <b>${general.adminRepliedToMessages}</b> ${
          general.adminRepliedToMessages === 1
            ? 'обращение'
            : YearResultsFormatter.getAppealWord(general.adminRepliedToMessages)
        } админ дал ответ (<b>${general.adminReplyPercentage}%</b>)`;
      }
      moderationLines.push(`${line}.`);
    }

    if (general.totalModeratedMessages > 0) {
      moderationLines.push(
        `Через модерацию прошло <b>${general.totalModeratedMessages}</b> ${YearResultsFormatter.getPostsWord(
          general.totalModeratedMessages
        )}: ваши обращения, предложенные посты и посты обсерватории.`
      );
    }

    if (general.averageTimeToModeration !== undefined) {
      const minutes = general.averageTimeToModeration;
      if (minutes < 60) {
        moderationLines.push(
          `Админ в среднем принимал решение за <b>${minutes}</b> ${YearResultsFormatter.getMinutesWord(
            minutes
          )}.`
        );
      } else {
        const hours = Math.round(minutes / 60);
        moderationLines.push(
          `Админ в среднем принимал решение за <b>${hours}</b> ${YearResultsFormatter.getHoursWord(
            hours
          )}.`
        );
      }
    }

    if (general.averageTimeFromModerationToPublication !== undefined) {
      const hours = general.averageTimeFromModerationToPublication;
      if (hours < 24) {
        moderationLines.push(
          `От решения до публикации в среднем проходило <b>${hours}</b> ${YearResultsFormatter.getHoursWord(
            hours
          )}.`
        );
      } else {
        const days = Math.floor(hours / 24);
        const remainingHours = hours % 24;
        let line = `От решения до публикации в среднем проходило <b>${days}</b> ${YearResultsFormatter.getDaysWord(
          days
        )}`;
        if (remainingHours > 0) {
          line += ` и <b>${remainingHours}</b> ${YearResultsFormatter.getHoursWord(remainingHours)}`;
        }
        moderationLines.push(`${line}.`);
      }
    }

    // Самая длинная очередь
    if (general.longestQueueDate && general.longestQueueLength) {
      const queueDate = format(new Date(general.longestQueueDate), 'd MMMM', { locale: ru });
      moderationLines.push(
        `Самая длинная очередь была <b>${queueDate}</b>: <b>${general.longestQueueLength}</b> ${YearResultsFormatter.getPostsWord(
          general.longestQueueLength
        )} ${general.longestQueueLength === 1 ? 'ожидал' : 'ожидали'} своей очереди.`
      );
    }

    if (moderationLines.length > 0) {
      sections.push(
        [
          `<b>Обращения и модерация</b>`,
          ...YearResultsFormatter.formatBulletLines(moderationLines),
        ].join('\n')
      );
    }

    // Обезличенные данные о лидерах
    const leaderLines: string[] = [];
    if (users.length > 0) {
      // Лидер по публикациям
      const topPublisher = users.reduce((max, user) =>
        user.totalPublished > max.totalPublished ? user : max
      );
      if (topPublisher.totalPublished > 0) {
        leaderLines.push(
          `Есть настоящий мемный мастер: <b>${
            topPublisher.totalPublished
          }</b> ${YearResultsFormatter.getPostsWord(topPublisher.totalPublished)} от одного автора ${
            topPublisher.totalPublished === 1 ? 'был опубликован' : 'были опубликованы'
          }!`
        );
      }

      // Лидер по кринжу
      const topCringe = users.reduce((max, user) =>
        user.totalCringe > max.totalCringe ? user : max
      );
      if (topCringe.totalCringe > 0) {
        leaderLines.push(
          `Есть настоящий кринж-кинг: <b>${
            topCringe.totalCringe
          }</b> ${YearResultsFormatter.getPostsWord(topCringe.totalCringe)} от одного автора ${
            topCringe.totalCringe === 1 ? 'попал' : 'попали'
          } в кринж.`
        );
      }

      // Автор в синергии (лучшее соотношение публикаций к предложенным)
      const synergy = users
        .filter((u) => u.totalProposed >= 10) // Минимум 10 постов для статистики
        .map((u) => ({
          user: u,
          ratio: (u.totalPublished / u.totalProposed) * 100,
        }))
        .sort((a, b) => b.ratio - a.ratio)[0];

      if (synergy && synergy.ratio >= 70) {
        leaderLines.push(
          `Есть автор, который попал в настоящую синергию с каналом: <b>${Math.round(
            synergy.ratio
          )}%</b> его ${YearResultsFormatter.getPostsWord(synergy.user.totalProposed)} ${
            synergy.user.totalProposed === 1 ? 'попадает' : 'попадают'
          } в публикацию!`
        );
      }

      // Самый упорный (наихудшее соотношение публикаций к предложенным)
      const persistent = users
        .filter((u) => u.totalProposed >= 10 && u.totalPublished > 0) // Минимум 10 постов и хотя бы 1 опубликован
        .map((u) => ({
          user: u,
          ratio: (u.totalPublished / u.totalProposed) * 100,
        }))
        .sort((a, b) => a.ratio - b.ratio)[0];

      if (persistent && persistent.ratio < 50) {
        leaderLines.push(
          `Есть очень упорный подписчик: только <b>${Math.round(
            persistent.ratio
          )}%</b> его ${YearResultsFormatter.getPostsWord(persistent.user.totalProposed)} ${
            persistent.user.totalPublished === 1 ? 'публикуется' : 'публикуются'
          }, но он не сдаётся и продолжает!`
        );
      }

      // Информация о персональных итогах
      leaderLines.push(
        `<b>${users.length}</b> ${
          users.length === 1 ? 'человеку были' : 'людям были'
        } отправлены персональные итоги года через бота.`
      );
    }

    if (leaderLines.length > 0) {
      sections.push(
        [`<b>Герои года</b>`, ...YearResultsFormatter.formatBulletLines(leaderLines)].join('\n')
      );
    }

    sections.push(
      'Спасибо вам, что провели этот год с мемами! Без вас этот год был бы гораздо хуже'
    );

    return `${sections.join('\n\n')}\n\n#итоги_года`;
  }

  /**
   * Форматирует предпросмотр результатов для админа.
   *
   * @param preview сгенерированные общие и персональные итоги
   * @returns HTML-текст предпросмотра
   */
  public formatPreviewMessage(preview: YearResultsPreview): string {
    let text = `<b>Предпросмотр итогов ${preview.general.year} года</b>\n\n`;

    text += `<b>Общая статистика:</b>\n`;
    text += `• Всего постов: ${preview.general.totalMemes}\n`;
    text += `• Постов от людей: ${preview.general.memesFromUsers}\n`;
    text += `• Попало в кринж: ${preview.general.cringeMemes}\n`;
    text += `• Найдено дубликатов: ${preview.general.duplicatesFound}\n\n`;

    text += `<b>Пользователи (${preview.users.length}):</b>\n`;
    for (let i = 0; i < Math.min(preview.users.length, 10); i++) {
      const user = preview.users[i];
      text += `${i + 1}. ${this.formatUserName(user)} - ${user.totalProposed} постов\n`;
    }

    if (preview.users.length > 10) {
      text += `... и еще ${preview.users.length - 10} пользователей\n`;
    }

    return text;
  }

  /**
   * Форматирует детальную информацию о пользователе.
   *
   * @param user персональная статистика
   * @param year отчётный год
   * @returns HTML-текст с деталями
   */
  public formatUserDetailMessage(user: UserYearStatistics, year: number): string {
    let text = `<b>${this.formatUserName(user)}</b>\n\n`;
    text += `<b>Статистика за ${year} год:</b>\n`;
    text += `• Предложено постов: ${user.totalProposed}\n`;
    text += `• Опубликовано: ${user.totalPublished}\n`;
    text += `• Отклонено: ${user.totalRejected}\n`;
    text += `• Попало в кринж: ${user.totalCringe}\n`;
    text += `• Активных дней: ${user.activeDays}\n`;
    text += `• Самая длинная серия: ${user.longestStreak} ${YearResultsFormatter.getDaysWord(
      user.longestStreak
    )}\n`;

    // Проверяем что дата валидна
    if (user.firstProposalDate && !isNaN(new Date(user.firstProposalDate).getTime())) {
      text += `• Первый пост: ${format(new Date(user.firstProposalDate), 'd MMMM yyyy', {
        locale: ru,
      })}\n`;
    }

    return text;
  }

  /**
   * Форматирует персональное сообщение для пользователя.
   *
   * Сообщение собирается короткими разделами и пунктами, без длинных
   * «простыней». Все ветки (первый пост, кринж, одобрение, скорость, дубликаты)
   * сохранены. Это детерминированный шаблон и запасной вариант: AI-нарратор
   * персональных сообщений и кэширование готового AI-текста живут в
   * `YearResultsService` (`formatPersonalMessageWithAi`).
   *
   * @param user персональная статистика
   * @param year отчётный год
   * @param _percentile процентиль (не используется в тексте)
   * @param _totalUsers всего пользователей (не используется в тексте)
   * @param now текущий момент для расчёта «сколько прошло с первого поста»
   * @returns HTML-текст персонального сообщения
   */
  public formatPersonalMessage(
    user: UserYearStatistics,
    year: number,
    _percentile: number,
    _totalUsers: number,
    now: Date
  ): string {
    const sections: string[] = [`<b>Твои итоги ${year} года</b>`];

    // Раздел «Твоя активность»
    const activityLines: string[] = [];

    // Проверяем что дата валидна
    if (user.firstProposalDate && !isNaN(new Date(user.firstProposalDate).getTime())) {
      const firstDate = format(new Date(user.firstProposalDate), 'd MMMM', { locale: ru });
      const daysFromStart = differenceInDays(now, new Date(user.firstProposalDate));

      activityLines.push(`Первый пост ты предложил <b>${firstDate}</b>.`);
      activityLines.push(
        `С тех пор прошло <b>${daysFromStart}</b> ${YearResultsFormatter.getDaysWord(
          daysFromStart
        )}, за это время ты предложил <b>${user.totalProposed}</b> ${YearResultsFormatter.getPostsWord(
          user.totalProposed
        )}.`
      );
    } else {
      activityLines.push(
        `За этот год ты предложил <b>${user.totalProposed}</b> ${YearResultsFormatter.getPostsWord(
          user.totalProposed
        )}.`
      );
    }

    activityLines.push(
      `Из них <b>${user.totalPublished}</b> ${YearResultsFormatter.getPostsWord(
        user.totalPublished
      )} ${user.totalPublished === 1 ? 'был опубликован' : 'были опубликованы'}.`
    );

    // Добавляем информацию о кринже, если есть
    if (user.totalCringe > 0) {
      activityLines.push(
        `<b>${user.totalCringe}</b> ${YearResultsFormatter.getPostsWord(user.totalCringe)} ${
          user.totalCringe === 1 ? 'попал' : 'попали'
        } в кринж.`
      );
    }

    if (user.activeDays > 0) {
      activityLines.push(
        `Ты присылал посты <b>${user.activeDays}</b> ${YearResultsFormatter.getDaysWord(
          user.activeDays
        )}.`
      );

      if (user.longestStreak > 1) {
        activityLines.push(
          `Самая длинная серия: <b>${user.longestStreak}</b> ${YearResultsFormatter.getDaysWord(
            user.longestStreak
          )} подряд.`
        );
      }
    }

    // Самый продуктивный день
    if (user.mostProductiveDay && user.mostProductiveDayCount && user.mostProductiveDayCount > 1) {
      const productiveDate = format(new Date(user.mostProductiveDay), 'd MMMM', { locale: ru });
      activityLines.push(
        `Самый продуктивный день: <b>${productiveDate}</b>, ты предложил <b>${user.mostProductiveDayCount}</b> ${YearResultsFormatter.getPostsWord(
          user.mostProductiveDayCount
        )}.`
      );
    }

    sections.push(
      [`<b>Твоя активность</b>`, ...YearResultsFormatter.formatBulletLines(activityLines)].join('\n')
    );

    // Раздел «Твои результаты»
    const resultLines: string[] = [];

    // Процент одобрения (только если > 0)
    if (user.approvalRate !== undefined && user.approvalRate > 0) {
      let line = `Процент одобрения: <b>${user.approvalRate}%</b>`;
      if (user.approvalRate >= 70) {
        line += `, отличный результат!`;
      } else if (user.approvalRate >= 50) {
        line += `, неплохо!`;
      } else {
        line += `, но не расстраивайся: главное участие!`;
      }
      resultLines.push(line);
    }

    // Среднее время до публикации
    if (user.averageTimeToPublication !== undefined && user.averageTimeToPublication > 0) {
      const hours = user.averageTimeToPublication;
      if (hours < 24) {
        const roundedHours = Math.round(hours);
        resultLines.push(
          `В среднем твои посты публиковались через <b>${roundedHours}</b> ${YearResultsFormatter.getHoursWord(
            roundedHours
          )}.`
        );
      } else {
        const days = Math.round(hours / 24);
        resultLines.push(
          `В среднем твои посты публиковались через <b>${days}</b> ${YearResultsFormatter.getDaysWord(
            days
          )}.`
        );
      }
    }

    // Время суток
    if (user.mostActiveTimeOfDay) {
      resultLines.push(`Чаще всего ты предлагал посты <b>${user.mostActiveTimeOfDay}</b>.`);
    }

    // Дубликаты
    if (user.duplicatesCount !== undefined && user.duplicatesCount > 0) {
      const showPercentage = user.duplicatesPercentage && user.duplicatesPercentage >= 1;

      let line = `У тебя было <b>${user.duplicatesCount}</b> ${YearResultsFormatter.getPostsWord(
        user.duplicatesCount
      )}-${YearResultsFormatter.getDuplicatesWord(user.duplicatesCount)}`;

      if (showPercentage) {
        line += ` (<b>${user.duplicatesPercentage}%</b>)`;
      }

      if (user.duplicatesPercentage && user.duplicatesPercentage < 10) {
        line += `: ты хорошо следишь за уникальностью контента!`;
      } else if (user.duplicatesPercentage && user.duplicatesPercentage >= 50) {
        line += `: стоит проверять посты перед отправкой.`;
      } else {
        line += `.`;
      }
      resultLines.push(line);
    }

    if (resultLines.length > 0) {
      sections.push(
        [`<b>Твои результаты</b>`, ...YearResultsFormatter.formatBulletLines(resultLines)].join('\n')
      );
    }

    sections.push('Спасибо, что был со мной в этом году');

    return sections.join('\n\n');
  }

  /**
   * Собирает строки-пункты `•` без завершающей точки (и лишних пробелов).
   * Внутренние точки предложений и `!`/`?` в конце сохраняются.
   *
   * @param lines тексты пунктов
   * @returns строки с префиксом `• ` и без завершающей точки
   */
  private static formatBulletLines(lines: string[]): string[] {
    return lines.map((line) => `• ${line.replace(/[\s.]+$/, '')}`);
  }

  /**
   * Форматирует имя пользователя.
   *
   * @param user пользователь с полями имени
   * @returns `@username` либо «Имя Фамилия»
   */
  private formatUserName(user: UserYearStatistics): string {
    return formatDisplayName(user);
  }

  /**
   * Возвращает правильное склонение слова "час".
   *
   * @param count количество часов
   * @returns одна из форм слова
   */
  public static getHoursWord(count: number): string {
    return pluralizeRu(count, ['час', 'часа', 'часов']);
  }

  /**
   * Возвращает правильное склонение слова "день".
   *
   * @param count количество дней
   * @returns одна из форм слова
   */
  public static getDaysWord(count: number): string {
    return pluralizeRu(count, ['день', 'дня', 'дней']);
  }

  /**
   * Возвращает правильное склонение слова "пост".
   *
   * @param count количество постов
   * @returns одна из форм слова
   */
  public static getPostsWord(count: number): string {
    return pluralizeRu(count, ['пост', 'поста', 'постов']);
  }

  /**
   * Возвращает правильное склонение слова "минута".
   *
   * @param count количество минут
   * @returns одна из форм слова
   */
  public static getMinutesWord(count: number): string {
    return pluralizeRu(count, ['минуту', 'минуты', 'минут']);
  }

  /**
   * Возвращает правильное склонение слова "автор".
   *
   * @param count количество авторов
   * @returns одна из форм слова
   */
  public static getAuthorsWord(count: number): string {
    return pluralizeRu(count, ['автор', 'автора', 'авторов']);
  }

  /**
   * Возвращает правильное склонение слова "раз".
   *
   * @param count количество раз
   * @returns одна из форм слова
   */
  public static getTimesWord(count: number): string {
    return pluralizeRu(count, ['раз', 'раза', 'раз']);
  }

  /**
   * Возвращает правильное склонение слова "обращение".
   *
   * @param count количество обращений
   * @returns одна из форм слова
   */
  public static getAppealWord(count: number): string {
    return pluralizeRu(count, ['обращение', 'обращения', 'обращений']);
  }

  /**
   * Возвращает правильное склонение слова "дубликат".
   *
   * @param count количество дубликатов
   * @returns одна из форм слова
   */
  public static getDuplicatesWord(count: number): string {
    return pluralizeRu(count, ['дубликат', 'дубликата', 'дубликатов']);
  }
}
