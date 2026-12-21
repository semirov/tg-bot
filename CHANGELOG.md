## [0.43.1](https://github.com/semirov/tg-bot/compare/v0.43.0...v0.43.1) (2026-12-21)


### Bug Fixes

* **year-results:** apply final wording style checks (TGB-131) ([49236bd](https://github.com/semirov/tg-bot/commit/49236bd8ca365f7ad30cfe71cb59f0e272787992))

# [0.43.0](https://github.com/semirov/tg-bot/compare/v0.42.5...v0.43.0) (2026-12-21)


### Features

* **year-results:** readable emoji-free texts and pro AI narration with strict validation (TGB-131) ([2f9e36d](https://github.com/semirov/tg-bot/commit/2f9e36d3ec0ba929fe82e765bfd219a71ffcb3e6))

## [0.42.5](https://github.com/semirov/tg-bot/compare/v0.42.4...v0.42.5) (2026-12-09)


### Bug Fixes

* **bot:** TGB-129 - ack callbacks while they wait in the per-chat lane ([91b4a32](https://github.com/semirov/tg-bot/commit/91b4a3225de51a5eeec1d74eeb85b5950bfce125))

## [0.42.4](https://github.com/semirov/tg-bot/compare/v0.42.3...v0.42.4) (2026-11-09)


### Bug Fixes

* **parser:** TGB-128 pre-check media size and bound the download to the cap ([a697332](https://github.com/semirov/tg-bot/commit/a6973325171b5103533caac9c8ae8613d8dddfb1))

## [0.42.3](https://github.com/semirov/tg-bot/compare/v0.42.2...v0.42.3) (2026-10-29)


### Bug Fixes

* **parser:** TGB-125 - collection MTProto budget + rotating sweep/stats slices (daily 24h FLOOD_WAIT) ([3182eed](https://github.com/semirov/tg-bot/commit/3182eedcbf2ac15439255c7103879d0a20921341))

## [0.42.2](https://github.com/semirov/tg-bot/compare/v0.42.1...v0.42.2) (2026-10-25)


### Bug Fixes

* **parser:** TGB-124 - bounded forced-delivery attempts, file-reference refresh, no head-of-line block ([b2bfe84](https://github.com/semirov/tg-bot/commit/b2bfe841aa41e897f0a764de2e6249ef1119f249))

## [0.42.1](https://github.com/semirov/tg-bot/compare/v0.42.0...v0.42.1) (2026-10-25)


### Bug Fixes

* **parser:** TGB-123 - never evict the entity store, heal via bounded getDialogs, per-peer backoff ([90b0758](https://github.com/semirov/tg-bot/commit/90b075853f8bd4f74505067a77e8f4ed76cba273))

# [0.42.0](https://github.com/semirov/tg-bot/compare/v0.41.6...v0.42.0) (2026-10-25)


### Features

* **memory:** TGB-121 - memory watchdog, publish grace, bounded metric labels ([f65eab6](https://github.com/semirov/tg-bot/commit/f65eab65ec59c616f70dbcfccb36fc040a42b6c9))

## [0.41.6](https://github.com/semirov/tg-bot/compare/v0.41.5...v0.41.6) (2026-10-25)


### Bug Fixes

* **parser:** TGB-118 - honour MTProto FLOOD_WAIT, entity backoff, own-channel skip ([69d7b00](https://github.com/semirov/tg-bot/commit/69d7b0040116ea3bf268df665196f7db5facba33))
* **publish:** TGB-117 - atomic publish claim, idempotent manual publish, answered callbacks ([0b2bf8f](https://github.com/semirov/tg-bot/commit/0b2bf8fdb242fdab7967fe9a6e864acdfce16f78))

## [0.41.5](https://github.com/semirov/tg-bot/compare/v0.41.4...v0.41.5) (2026-10-22)


### Bug Fixes

* **ops:** TGB-114 - raise memes-bot mem_limit to 512m (RSS peak 375 MB vs 384m cap) ([#105](https://github.com/semirov/tg-bot/issues/105)) ([6d1e0fb](https://github.com/semirov/tg-bot/commit/6d1e0fb164776d2f7dd740925e89a405c5a04ee8))

## [0.41.4](https://github.com/semirov/tg-bot/compare/v0.41.3...v0.41.4) (2026-10-13)


### Bug Fixes

* **parser:** rank proposal-queue candidates and cap auto-delivery at 200/day (TGB-110) ([c30fa99](https://github.com/semirov/tg-bot/commit/c30fa99254d10770d44343b88a730441a64e4499))

## [0.41.3](https://github.com/semirov/tg-bot/compare/v0.41.2...v0.41.3) (2026-10-11)


### Bug Fixes

* **parser:** drop the «источник» service caption from published posts (TGB-108) ([7e8bc3a](https://github.com/semirov/tg-bot/commit/7e8bc3a4267d08ecb46a22ed04edf2fcae0b8a10))

## [0.41.2](https://github.com/semirov/tg-bot/compare/v0.41.1...v0.41.2) (2026-10-09)


### Bug Fixes

* **conversations:** render menus explicitly so user cards survive the captcha flow (TGB-107) ([d023182](https://github.com/semirov/tg-bot/commit/d023182a8317faa3384aed61b6156188248a5280))

## [0.41.1](https://github.com/semirov/tg-bot/compare/v0.41.0...v0.41.1) (2026-10-09)


### Bug Fixes

* **release:** release refactor commits as patch so they reach prod ([938375c](https://github.com/semirov/tg-bot/commit/938375c4d93490f9187d8848d1ac2291b60ec25b))

# [0.41.0](https://github.com/semirov/tg-bot/compare/v0.40.3...v0.41.0) (2026-10-09)


### Bug Fixes

* **vision:** обрезка описания медиа по границе поля/слова + маркер (TRL-409) ([89ada8c](https://github.com/semirov/tg-bot/commit/89ada8cf31db2de27026ae16add29495c801d945))


### Features

* **parser:** auto-fill proposal queue, relax thresholds/ERR, unify dedup threshold ([88582f5](https://github.com/semirov/tg-bot/commit/88582f5d2e0d54a9cca1ff25b9f2d45fee559e46))

## [0.40.3](https://github.com/semirov/tg-bot/compare/v0.40.2...v0.40.3) (2026-09-26)


### Bug Fixes

* **parser:** вернуть порог published-duplicate 0.85 в main ([7fb557b](https://github.com/semirov/tg-bot/commit/7fb557bc6cb087dca97f198edc48ecee863dfc0c))

## [0.40.2](https://github.com/semirov/tg-bot/compare/v0.40.1...v0.40.2) (2026-09-26)


### Bug Fixes

* **troll:** стикер/картинка без описания — честно «не вижу», а не выдумывать ([9fb3993](https://github.com/semirov/tg-bot/commit/9fb3993e717531187385bdf498d3b299fee3d9c4))

## [0.40.1](https://github.com/semirov/tg-bot/compare/v0.40.0...v0.40.1) (2026-09-26)


### Bug Fixes

* **troll:** уточнить промпт ревизора — рецепты/вопросы не брак ([1321f6e](https://github.com/semirov/tg-bot/commit/1321f6e51364befc7f81ffa97aadcd3f83f4a6c4))

# [0.40.0](https://github.com/semirov/tg-bot/compare/v0.39.0...v0.40.0) (2026-09-26)


### Features

* **troll:** «живость» (8 фич) + распознавание стикеров ([841f912](https://github.com/semirov/tg-bot/commit/841f912ca34f743c2c67336d36d534183e1f2211))
* **troll:** обида на грубость и тормоз на код/математику ([a27d631](https://github.com/semirov/tg-bot/commit/a27d6314134e9dc8323096bb9788d50ab44a0a0c))
* **troll:** осмысленные реакции, извлечение имён и разнообразие зачинов тегов ([b46e2ed](https://github.com/semirov/tg-bot/commit/b46e2ed92395c1d6ff238f72990da106d613d082))

# [0.39.0](https://github.com/semirov/tg-bot/compare/v0.38.0...v0.39.0) (2026-09-25)


### Bug Fixes

* **bio:** ослабить гайки генерации биографий ([c510d73](https://github.com/semirov/tg-bot/commit/c510d73eb2ac3a7babdd79fcd9fe64f360b824a5))
* **bio:** усилить guard-промпты против раскрытия фактов ([a44a618](https://github.com/semirov/tg-bot/commit/a44a618e137d750d8a6387dfee05f2032a6bf4ee))
* **troll:** убрать примеры концовок из суммаризации для предотвращения копирования ([66b7b77](https://github.com/semirov/tg-bot/commit/66b7b7793604bae9dcd4697bc17fefdd67030e83))


### Features

* **troll:** внедрить персонаж Батчера во все промпты и улучшить суммаризацию ([474f739](https://github.com/semirov/tg-bot/commit/474f739a6fc5b09cce4b356c0f0b7b2ec2e03c72))
* **troll:** внедрить персонаж Батчера во все промпты и улучшить суммаризацию ([66b7d9c](https://github.com/semirov/tg-bot/commit/66b7d9c0ce51d74291ef0c378596d9bb458224da))
* **troll:** добавить обязательную концовку-шутку в суммаризацию ([de81050](https://github.com/semirov/tg-bot/commit/de810505632a6dbb9a812d29d10457e79d4260e2))

# [0.38.0](https://github.com/semirov/tg-bot/compare/v0.37.2...v0.38.0) (2026-09-25)


### Features

* **troll:** vision в чатах — картинки, вопросы, тумблер модели pro/flash, суточный отчёт (21:00 МСК) ([efc27ad](https://github.com/semirov/tg-bot/commit/efc27addccfff1ea19f0d2d30374fe2e525a6f5d)), closes [#102](https://github.com/semirov/tg-bot/issues/102)

## [0.37.2](https://github.com/semirov/tg-bot/compare/v0.37.1...v0.37.2) (2026-09-23)


### Bug Fixes

* **troll:** теги участников снова нарекаются ([d84a4c1](https://github.com/semirov/tg-bot/commit/d84a4c1be554744113f835777a1362b15dabf34a))

## [0.37.1](https://github.com/semirov/tg-bot/compare/v0.37.0...v0.37.1) (2026-09-23)


### Bug Fixes

* **troll:** досье собираются по истории (бэкфилл), а не только после 20 новых реплик ([9bb62bf](https://github.com/semirov/tg-bot/commit/9bb62bfb4f2333e6231f49bd5c0d5543d0734612))
* **troll:** на старте бэкфилл досье берёт больше участников за раз ([fc274b3](https://github.com/semirov/tg-bot/commit/fc274b30890ef16b319ae8e765f9de00cc94d5ff))
* **troll:** фильтр мусора на рендере досье и добор хвостов реплик ([50c048e](https://github.com/semirov/tg-bot/commit/50c048e8ef0f482b7fe6d30d894a71c3fc2019cb))

# [0.37.0](https://github.com/semirov/tg-bot/compare/v0.36.2...v0.37.0) (2026-09-23)


### Features

* **scheduler:** пользовательские посты вставляются в ближайшие зазоры сетки ([a2b62fc](https://github.com/semirov/tg-bot/commit/a2b62fc624fee2a30effa64433ff0e58fc3bb9d8))

## [0.36.2](https://github.com/semirov/tg-bot/compare/v0.36.1...v0.36.2) (2026-09-23)


### Bug Fixes

* **troll:** не сохранять разовые действия и реакции в досье ([8f0dd04](https://github.com/semirov/tg-bot/commit/8f0dd04fbd749932eea588f9fcad1abf66a5a104))

## [0.36.1](https://github.com/semirov/tg-bot/compare/v0.36.0...v0.36.1) (2026-09-22)


### Bug Fixes

* **troll:** био — отсев доказательств из скопированного текста ([0bc77fb](https://github.com/semirov/tg-bot/commit/0bc77fb25e999e13dd3c228e136304e308c059b8))
* **troll:** био — только личные факты, отсев тем/цитат/третьих лиц ([db14261](https://github.com/semirov/tg-bot/commit/db14261d54c21cc0577d0d6e0aa85b39ce5caae7))

# [0.36.0](https://github.com/semirov/tg-bot/compare/v0.35.0...v0.36.0) (2026-09-22)


### Features

* **troll:** внутренние биографии участников и учёт свежести диалога ([7dba622](https://github.com/semirov/tg-bot/commit/7dba622b97115a18e253b50fd9a1432052875ff8))

# [0.35.0](https://github.com/semirov/tg-bot/compare/v0.34.1...v0.35.0) (2026-09-22)


### Features

* **troll:** теги участников событийно — на каждое 10-е сообщение ([#101](https://github.com/semirov/tg-bot/issues/101)) ([100433b](https://github.com/semirov/tg-bot/commit/100433ba690e52dd1101c23bef5ffaa3821cc9b9))

## [0.34.1](https://github.com/semirov/tg-bot/compare/v0.34.0...v0.34.1) (2026-09-22)


### Bug Fixes

* **troll:** не нарекать повторно из-за строковых bigint-id ([#100](https://github.com/semirov/tg-bot/issues/100)) ([0e786a8](https://github.com/semirov/tg-bot/commit/0e786a835054b913c6351cd12c65b95f32c30a54))

# [0.34.0](https://github.com/semirov/tg-bot/compare/v0.33.0...v0.34.0) (2026-09-22)


### Features

* **troll:** смешные теги участников — редко, по делу, с торжественным наречением ([#98](https://github.com/semirov/tg-bot/issues/98)) ([199c583](https://github.com/semirov/tg-bot/commit/199c58347e753cd0049dc628888eadaa924a617e))

# [0.33.0](https://github.com/semirov/tg-bot/compare/v0.32.0...v0.33.0) (2026-09-22)


### Features

* **cron,troll:** алерт о пустеющей очереди + публичные команды и полное окно саммари ([#96](https://github.com/semirov/tg-bot/issues/96)) ([eb67ba5](https://github.com/semirov/tg-bot/commit/eb67ba53ac9c234ee1c06f1cb5b2a3bf8f838408))

# [0.32.0](https://github.com/semirov/tg-bot/compare/v0.31.2...v0.32.0) (2026-09-22)


### Features

* **conversations:** v2 + авторизация на session-state ([4a86651](https://github.com/semirov/tg-bot/commit/4a86651125da078081f37ade15c842bbf7e5535f))

## [0.31.2](https://github.com/semirov/tg-bot/compare/v0.31.1...v0.31.2) (2026-09-22)


### Bug Fixes

* **post-management:** дата запланированного дубля в МСК ([91145e9](https://github.com/semirov/tg-bot/commit/91145e9480230841cdf507c4976380b68494bb49))

## [0.31.1](https://github.com/semirov/tg-bot/compare/v0.31.0...v0.31.1) (2026-09-22)


### Bug Fixes

* **parser:** 64-символьные хеши, побитовый дедуп, peer по username ([56e98b4](https://github.com/semirov/tg-bot/commit/56e98b409faea19dfcf3cf3014dd0a4292cd411c))

# [0.31.0](https://github.com/semirov/tg-bot/compare/v0.30.0...v0.31.0) (2026-09-22)


### Features

* **troll:** стриминг черновиками диагностики (пилот) ([0666d75](https://github.com/semirov/tg-bot/commit/0666d75d7da3f37f4cc973830771ad5fbd54709a))

# [0.30.0](https://github.com/semirov/tg-bot/compare/v0.29.0...v0.30.0) (2026-09-22)


### Features

* **troll:** ephemeral-ответы /stat и /sumarize ([4911707](https://github.com/semirov/tg-bot/commit/49117077e3c8baf31f67cd056e3191cead7740d1))

# [0.29.0](https://github.com/semirov/tg-bot/compare/v0.28.0...v0.29.0) (2026-09-22)


### Features

* **ux:** force_reply в диалогах ([8b32bee](https://github.com/semirov/tg-bot/commit/8b32beeb5c3fff7f9a252284da20e90e59113e4b))

# [0.28.0](https://github.com/semirov/tg-bot/compare/v0.27.0...v0.28.0) (2026-09-22)


### Features

* **resilience:** auto-retry и transformer-throttler ([0f06a08](https://github.com/semirov/tg-bot/commit/0f06a08a27f368485b9af2c20c2bc048b5c1b40b))

# [0.27.0](https://github.com/semirov/tg-bot/compare/v0.26.3...v0.27.0) (2026-09-21)


### Features

* **ui:** цветные стили кнопок и disabled-статусы (Bot API 10.3) ([9214dd8](https://github.com/semirov/tg-bot/commit/9214dd8ecf68649b78a5b1b572aa434020d67513))

## [0.26.3](https://github.com/semirov/tg-bot/compare/v0.26.2...v0.26.3) (2026-09-21)


### Bug Fixes

* **deps:** явная зависимость form-data ([2205703](https://github.com/semirov/tg-bot/commit/2205703bfbc1ab9c6ef10d755e0763b6a807e7f6))

## [0.26.2](https://github.com/semirov/tg-bot/compare/v0.26.1...v0.26.2) (2026-09-21)


### Bug Fixes

* **admin:** «Обсерватория» не дублирует старый парсер ([21bcfc5](https://github.com/semirov/tg-bot/commit/21bcfc5ef378e3ba110da821f0bee963e4f30e9c))

## [0.26.1](https://github.com/semirov/tg-bot/compare/v0.26.0...v0.26.1) (2026-09-21)


### Bug Fixes

* **parser:** не залипает меню карточки при повторных кликах ([5e766ca](https://github.com/semirov/tg-bot/commit/5e766ca41334bfbf2f992d95abf9714030a4d729))

# [0.26.0](https://github.com/semirov/tg-bot/compare/v0.25.0...v0.26.0) (2026-09-21)


### Features

* **schedule:** ночные слоты кринжа и статус расписания со снятием ([3258fe7](https://github.com/semirov/tg-bot/commit/3258fe7b4861ddbe3554ac37fcdc5214f71da374))

# [0.25.0](https://github.com/semirov/tg-bot/compare/v0.24.0...v0.25.0) (2026-09-21)


### Features

* убран механизм голосования подписчиков по постам ([5559b0e](https://github.com/semirov/tg-bot/commit/5559b0eb59fe833248bcb1ead32e68812cc07ed9))

# [0.24.0](https://github.com/semirov/tg-bot/compare/v0.23.2...v0.24.0) (2026-09-21)


### Features

* **admin:** подменю, фильтр сетки, итоги года кнопкой ([71ccb47](https://github.com/semirov/tg-bot/commit/71ccb47a409a165922b9867976925c7a12dfa865))

## [0.23.2](https://github.com/semirov/tg-bot/compare/v0.23.1...v0.23.2) (2026-09-21)


### Bug Fixes

* **troll:** пересказ больше не обрезает хвост ([6ab8ea6](https://github.com/semirov/tg-bot/commit/6ab8ea68f2dc575cb2cd30a33095bb92d0beb8b0))

## [0.23.1](https://github.com/semirov/tg-bot/compare/v0.23.0...v0.23.1) (2026-09-21)


### Bug Fixes

* **admin:** сетка показывает просроченные неопубликованные посты ([6f0d652](https://github.com/semirov/tg-bot/commit/6f0d65241617f62aa3e04955276b003b628dfd18))

# [0.23.0](https://github.com/semirov/tg-bot/compare/v0.22.1...v0.23.0) (2026-09-21)


### Features

* **admin:** снятие с публикации, пагинированная сетка, списки ([ce5b769](https://github.com/semirov/tg-bot/commit/ce5b769972ba9c59442c640b2fee52d4302d313c))

## [0.22.1](https://github.com/semirov/tg-bot/compare/v0.22.0...v0.22.1) (2026-09-21)


### Bug Fixes

* **parser:** строгий кап 3/канал, убран boost, синонимы /more ([07728c7](https://github.com/semirov/tg-bot/commit/07728c78d8ff207dbc1a4c463efb07c296cacb22))

# [0.22.0](https://github.com/semirov/tg-bot/compare/v0.21.0...v0.22.0) (2026-09-21)


### Features

* **parser:** разнообразие выдачи и остывание положительного рейтинга ([ca2692c](https://github.com/semirov/tg-bot/commit/ca2692c25a5c149f29f3efcec070d3b86b68a2c9))

# [0.21.0](https://github.com/semirov/tg-bot/compare/v0.20.0...v0.21.0) (2026-09-20)


### Features

* **parser:** режим по требованию, авто-discovery, интерес из модерации, blacklist и форс ([a1aeac4](https://github.com/semirov/tg-bot/commit/a1aeac4c62281bbe8aec662b5592a9e71821ae41))

# [0.20.0](https://github.com/semirov/tg-bot/compare/v0.19.0...v0.20.0) (2026-09-20)


### Features

* **observability:** Prometheus-метрики бота и /metrics endpoint ([9e471d1](https://github.com/semirov/tg-bot/commit/9e471d13f295a7c03d23120f6988ea113c23e24c))

# [0.19.0](https://github.com/semirov/tg-bot/compare/v0.18.1...v0.19.0) (2026-09-20)


### Features

* **best:** постоянный дедуп канала «Лучшее» ([#72](https://github.com/semirov/tg-bot/issues/72)) ([5a9d87a](https://github.com/semirov/tg-bot/commit/5a9d87a3d203e7337bc08a14db8dd1fd7fd68d1d))

## [0.18.1](https://github.com/semirov/tg-bot/compare/v0.18.0...v0.18.1) (2026-09-20)


### Bug Fixes

* **scoring:** аудит «лучших» — score, реакции, пустой список, кнопка канала ([#71](https://github.com/semirov/tg-bot/issues/71)) ([1e18dde](https://github.com/semirov/tg-bot/commit/1e18ddeace3fa06376d64dc67d1033423fa98335))

# [0.18.0](https://github.com/semirov/tg-bot/compare/v0.17.3...v0.18.0) (2026-09-20)


### Features

* **parser:** карточки кандидатов со ссылками/метриками + перепроверка ([#70](https://github.com/semirov/tg-bot/issues/70)) ([b3c4015](https://github.com/semirov/tg-bot/commit/b3c4015204f7ec29d6b2991577b20fbf5c544bf7))

## [0.17.3](https://github.com/semirov/tg-bot/compare/v0.17.2...v0.17.3) (2026-09-20)


### Bug Fixes

* **ci:** ручной деплой через workflow_dispatch ([#69](https://github.com/semirov/tg-bot/issues/69)) ([cbd3908](https://github.com/semirov/tg-bot/commit/cbd3908400f72982a22701445eebc9e80d27f2a0))

## [0.17.2](https://github.com/semirov/tg-bot/compare/v0.17.1...v0.17.2) (2026-09-20)


### Bug Fixes

* **parser:** gramJS peer — marked id вместо raw ([#66](https://github.com/semirov/tg-bot/issues/66)) ([be16c76](https://github.com/semirov/tg-bot/commit/be16c7655b8ae890ea6500b5164c9b8dd81a9a03))

## [0.17.1](https://github.com/semirov/tg-bot/compare/v0.17.0...v0.17.1) (2026-09-20)


### Bug Fixes

* **parser:** разорвать круг базлайна — seed из истории + views при сборе ([#65](https://github.com/semirov/tg-bot/issues/65)) ([7dd0beb](https://github.com/semirov/tg-bot/commit/7dd0beb2079b777d5662c690db6510a441987616))

# [0.17.0](https://github.com/semirov/tg-bot/compare/v0.16.1...v0.17.0) (2026-09-20)


### Features

* **parser:** параллельный умный парсер — Source Registry, отбор, discovery, квоты, кринж ([#64](https://github.com/semirov/tg-bot/issues/64)) ([04030eb](https://github.com/semirov/tg-bot/commit/04030eb961407cf4809228c30a8dac91ab8ed7fc))

## [0.16.1](https://github.com/semirov/tg-bot/compare/v0.16.0...v0.16.1) (2026-09-19)


### Bug Fixes

* **observatory:** ставить меню до обработчика парсера ([#62](https://github.com/semirov/tg-bot/issues/62)) ([b677100](https://github.com/semirov/tg-bot/commit/b677100df77aa0338c1608f6e991bb5fa28d902f))
* **parser:** логи адресата форварда и решений парсера ([#61](https://github.com/semirov/tg-bot/issues/61)) ([f040c85](https://github.com/semirov/tg-bot/commit/f040c850bfb57adb1ec073d4f34d76fd22f62fff))

# [0.16.0](https://github.com/semirov/tg-bot/compare/v0.15.0...v0.16.0) (2026-09-19)


### Features

* **observatory:** парсер шлёт посты напрямую боту, без канала-коллектора ([#59](https://github.com/semirov/tg-bot/issues/59)) ([ab1a6d8](https://github.com/semirov/tg-bot/commit/ab1a6d806044f6eeadc43c91c49f5cfcbecfce6e))

# [0.15.0](https://github.com/semirov/tg-bot/compare/v0.14.5...v0.15.0) (2026-09-19)


### Features

* **observatory:** политика ссылок и атрибуция источника поста ([74d3479](https://github.com/semirov/tg-bot/commit/74d3479f8e306412d58db47cbd80661787abe297))
* **observatory:** политика ссылок и атрибуция источника поста ([#57](https://github.com/semirov/tg-bot/issues/57)) ([17f30a5](https://github.com/semirov/tg-bot/commit/17f30a5bccf81d6f8279ba32b2309d01195b9545))

## [0.14.5](https://github.com/semirov/tg-bot/compare/v0.14.4...v0.14.5) (2026-09-19)


### Bug Fixes

* **config:** секрет Mattermost + getNumber('') ([#55](https://github.com/semirov/tg-bot/issues/55)) ([333a30f](https://github.com/semirov/tg-bot/commit/333a30ff1b4efbfad082a1e329745dc96b6a6aaa))
* **config:** убрать захардкоженный Mattermost-секрет и починить getNumber('') ([4545a47](https://github.com/semirov/tg-bot/commit/4545a478f5b064f7d5147bafaf56a144cac4d8ab))

## [0.14.4](https://github.com/semirov/tg-bot/compare/v0.14.3...v0.14.4) (2026-09-18)


### Bug Fixes

* **ci:** release-job на хост-Node ([#41](https://github.com/semirov/tg-bot/issues/41)) ([a735797](https://github.com/semirov/tg-bot/commit/a735797bdfa4a8f5eb4c878b76eb3b7ff2bb3805))
* **ci:** release-job на хост-Node (bind-mount /home/filipp/dev не виден docker-демону из раннера) ([3d189e4](https://github.com/semirov/tg-bot/commit/3d189e48233f5d172cd3e0b654c0433efeb048f8))


### Performance Improvements

* **ci:** ускорить сборку и деплой ([4476dce](https://github.com/semirov/tg-bot/commit/4476dcefce715112bf59e32275622669178e844d))
* **ci:** ускорить сборку и деплой ([#40](https://github.com/semirov/tg-bot/issues/40)) ([85d329e](https://github.com/semirov/tg-bot/commit/85d329ea8807d5a80165b7bbd53a0ba89d407df3))

## [0.14.3](https://github.com/semirov/tg-bot/compare/v0.14.2...v0.14.3) (2026-09-18)


### Bug Fixes

* **e2e:** валидный jest-e2e конфиг и mock axios (ESM) ([b34d7ef](https://github.com/semirov/tg-bot/commit/b34d7ef245c74f562f9568ec25c1a7036398d2ca))


### Performance Improvements

* **ci:** базовый образ зависимостей + fix(e2e) конфиг ([#39](https://github.com/semirov/tg-bot/issues/39)) ([65606ea](https://github.com/semirov/tg-bot/commit/65606ea5f3c6a6501fb0e9ebb1d6ee78ec875df7))
* **ci:** базовый образ зависимостей и сборка только кода ([4c7778c](https://github.com/semirov/tg-bot/commit/4c7778ce5d25383625819283ced82c770d9e55ce))

## [0.14.2](https://github.com/semirov/tg-bot/compare/v0.14.1...v0.14.2) (2026-09-18)


### Bug Fixes

* **ci:** askpass через DISPLAY для OpenSSH < 8.4 ([#38](https://github.com/semirov/tg-bot/issues/38)) ([70b7e2f](https://github.com/semirov/tg-bot/commit/70b7e2f436eab6c6a94ecf193fdce8e71252323e))
* **ci:** askpass через DISPLAY для OpenSSH < 8.4 в раннере ([f78ec90](https://github.com/semirov/tg-bot/commit/f78ec90f27cdd3c9441647afbdd06a0897cb45c1))

## [0.14.1](https://github.com/semirov/tg-bot/compare/v0.14.0...v0.14.1) (2026-09-18)


### Bug Fixes

* **ci:** writable DOCKER_CONFIG при деплое ([#37](https://github.com/semirov/tg-bot/issues/37)) ([1d6eed3](https://github.com/semirov/tg-bot/commit/1d6eed38f1e5bc488c97d3b182c2e98be0a9c0ef))
* **ci:** writable DOCKER_CONFIG при деплое (read-only /deploy-secrets) ([2615aca](https://github.com/semirov/tg-bot/commit/2615aca7c62883f94d0d4eca0d7e51d8ebc40575))

# [0.14.0](https://github.com/semirov/tg-bot/compare/v0.13.4...v0.14.0) (2026-09-18)


### Bug Fixes

* **build:** исключить test/ из сборки приложения ([e34425b](https://github.com/semirov/tg-bot/commit/e34425b85ac9af681595d3a706b0294d43fed9ce))
* **build:** исключить test/ из сборки приложения ([#35](https://github.com/semirov/tg-bot/issues/35)) ([0e0b1c9](https://github.com/semirov/tg-bot/commit/0e0b1c9edd3c021b74d5532f06f75841a3019751))
* **ci:** release-job на Node 22 ([#36](https://github.com/semirov/tg-bot/issues/36)) ([18aaeda](https://github.com/semirov/tg-bot/commit/18aaedac1b1dbc803a2975140a5b0bea6ce38470))
* **ci:** release-job на Node 22 (semantic-release требует >=22.14) ([547a3d0](https://github.com/semirov/tg-bot/commit/547a3d030bc2c45efc5acf2275bb85585f020758))


### Features

* **bot:** уведомление админу о старте с версией ([d06f104](https://github.com/semirov/tg-bot/commit/d06f104ba8950811a2db31d8fe0d0605206d48ea))
* **bot:** уведомление о старте + CI/CD и docker-тесты ([#34](https://github.com/semirov/tg-bot/issues/34)) ([457abe9](https://github.com/semirov/tg-bot/commit/457abe9c0c084e1acbbd7ce5882f0c41ae44b5e5))
