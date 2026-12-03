# Полная предрелизная проверка Kaz AI — №50

Базовый снимок: `1f3f921c63dd448829b2833bd25638387c36b434`. Полное дерево Git: 148 файлов. После добавления этого реестра и теста ожидается 150 отслеживаемых файлов. Инвентаризация выполнена; автоматический структурный аудит и содержательная проверка ещё не подтверждены. Последний успешный CI исходной версии: №1082.

## Этапы и условия завершения

| Этап | Вес | Состояние |
|---|---:|---|
| Полный перечень всех файлов и критерии | 10% | Выполнено |
| Автоматическая структурная проверка каждого файла | 25% | Тест добавлен, CI не подтверждён |
| Содержательная проверка логики, безопасности, конфигурации, документации и ресурсов | 30% | Предстоит |
| Исправление подтверждённых дефектов и целевые регрессии | 20% | Предстоит; если дефектов нет, подтвердить обоснованно |
| Итоговый полный CI и фиксация результатов | 15% | Предстоит |

Каждый этап закрывается доказательствами. Сканер проверяет читаемость, типы и ограниченные структурные свойства; не является доказательством семантической корректности, отсутствия уязвимостей или визуального качества. Проверки существующих функций и workflow сохраняются. Не включать недоступные ручные устройства. При добавлении/удалении файла обновить реестр и не считать старый снимок актуальным.

## Пофайловый перечень

| № | Путь | Состояние содержательной проверки |
|---:|---|---|
| 1 | `.github/dependabot.yml` | Не подтверждена |
| 2 | `.github/workflows/publish-ai-fix.yml` | Не подтверждена |
| 3 | `.github/workflows/shell-check.yml` | Не подтверждена |
| 4 | `.github/workflows/verify-reasoning-live.yml` | Не подтверждена |
| 5 | `.github/workflows/verify-site-reasoning.yml` | Не подтверждена |
| 6 | `.gitignore` | Не подтверждена |
| 7 | `ACTIVE_PROGRESS.json` | Не подтверждена |
| 8 | `ACTIVE_PROGRESS.md` | Не подтверждена |
| 9 | `AGENTS2.md` | Не подтверждена |
| 10 | `ARCHITECTURE.md` | Не подтверждена |
| 11 | `PROGRESS.json` | Не подтверждена |
| 12 | `PROGRESS.md` | Не подтверждена |
| 13 | `README.md` | Не подтверждена |
| 14 | `REPOSITORY_AUDIT.md` | Не подтверждена |
| 15 | `ROADMAP.md` | Не подтверждена |
| 16 | `SEO_AUDIT.md` | Не подтверждена |
| 17 | `package.json` | Не подтверждена |
| 18 | `progress/2026-11-08-before-search-projects-export.json` | Не подтверждена |
| 19 | `progress/2026-11-08-milestone-1.json` | Не подтверждена |
| 20 | `progress/2026-11-08-milestone-2.json` | Не подтверждена |
| 21 | `progress/2026-11-08-milestone-before-same-tab.json` | Не подтверждена |
| 22 | `progress/2026-11-09-before-project-search-export.json` | Не подтверждена |
| 23 | `progress/2026-11-09-before-regeneration-localization.json` | Не подтверждена |
| 24 | `progress/2026-11-09-before-session-reliability.json` | Не подтверждена |
| 25 | `progress/2026-11-09-before-stop-retry-ci.json` | Не подтверждена |
| 26 | `progress/2026-11-09-before-text-tools-and-limits.json` | Не подтверждена |
| 27 | `progress/2026-11-10-before-21-i18n-iteration.json` | Не подтверждена |
| 28 | `progress/2026-11-10-before-about-export-reason-a11y.json` | Не подтверждена |
| 29 | `progress/2026-11-10-before-access-font-projects.json` | Не подтверждена |
| 30 | `progress/2026-11-10-before-active21-separation.json` | Не подтверждена |
| 31 | `progress/2026-11-10-before-calc-tool-retry.json` | Не подтверждена |
| 32 | `progress/2026-11-10-before-calculator-complete.json` | Не подтверждена |
| 33 | `progress/2026-11-10-before-chat-navigation-a11y.json` | Не подтверждена |
| 34 | `progress/2026-11-10-before-dynamic-localization-chat-status.json` | Не подтверждена |
| 35 | `progress/2026-11-10-before-multilingual-helpers.json` | Не подтверждена |
| 36 | `progress/2026-11-10-before-temporary-rating-stability.json` | Не подтверждена |
| 37 | `progress/2026-11-11-before-api-retry-locale.json` | Не подтверждена |
| 38 | `progress/2026-11-11-before-focus-search.json` | Не подтверждена |
| 39 | `progress/2026-11-11-before-locale-accessibility.json` | Не подтверждена |
| 40 | `progress/2026-11-11-before-unicode-stop-theme-font.json` | Не подтверждена |
| 41 | `progress/2026-11-12-before-accessible-labels.json` | Не подтверждена |
| 42 | `progress/2026-11-12-before-ai-timeout-unlock.json` | Не подтверждена |
| 43 | `progress/2026-11-12-before-cancellation-requests.json` | Не подтверждена |
| 44 | `progress/2026-11-12-before-chat-project-focus-emoji.json` | Не подтверждена |
| 45 | `progress/2026-11-12-before-project-export-security.json` | Не подтверждена |
| 46 | `progress/2026-11-13-before-helper-whitespace-ime-labels.json` | Не подтверждена |
| 47 | `progress/2026-11-13-before-ime-legacy-unicode.json` | Не подтверждена |
| 48 | `progress/2026-11-13-before-private-draft-navigation.json` | Не подтверждена |
| 49 | `progress/2026-11-13-before-temporary-draft-ime-escape.json` | Не подтверждена |
| 50 | `progress/2026-11-13-before-unicode-drafts-project.json` | Не подтверждена |
| 51 | `progress/2026-11-14-before-active-catalog-localization.json` | Не подтверждена |
| 52 | `progress/2026-11-14-before-home-temporary-navigation.json` | Не подтверждена |
| 53 | `progress/2026-11-14-before-language-accessibility.json` | Не подтверждена |
| 54 | `progress/2026-11-14-before-multilingual-tool-search.json` | Не подтверждена |
| 55 | `progress/2026-11-14-before-project-pin-fixes.json` | Не подтверждена |
| 56 | `progress/2026-11-15-before-access-retry-fix.json` | Не подтверждена |
| 57 | `progress/2026-11-15-before-bilingual-export-hardening.json` | Не подтверждена |
| 58 | `progress/2026-11-15-before-calculator-green-and-i18n.json` | Не подтверждена |
| 59 | `progress/2026-11-15-before-high-readiness-hardening.json` | Не подтверждена |
| 60 | `progress/2026-11-15-before-high-readiness-validation.json` | Не подтверждена |
| 61 | `progress/2026-11-15-before-project-unicode-ci-repair.json` | Не подтверждена |
| 62 | `progress/2026-11-15-before-quota-retry.json` | Не подтверждена |
| 63 | `progress/2026-11-15-before-search-export-high-readiness.json` | Не подтверждена |
| 64 | `progress/2026-11-15-before-search-export-unicode.json` | Не подтверждена |
| 65 | `progress/2026-11-15-before-segmented-export.json` | Не подтверждена |
| 66 | `progress/2026-11-16-before-fast-chat-title.json` | Не подтверждена |
| 67 | `progress/2026-11-16-before-invisible-project-export.json` | Не подтверждена |
| 68 | `progress/2026-11-16-before-project-render-optimization.json` | Не подтверждена |
| 69 | `progress/2026-11-16-before-visible-names-and-test-repair.json` | Не подтверждена |
| 70 | `progress/completed-1-name.svg` | Не подтверждена |
| 71 | `progress/completed-10-name.svg` | Не подтверждена |
| 72 | `progress/completed-13-name.svg` | Не подтверждена |
| 73 | `progress/completed-15-name.svg` | Не подтверждена |
| 74 | `progress/completed-16-name.svg` | Не подтверждена |
| 75 | `progress/completed-2-name.svg` | Не подтверждена |
| 76 | `progress/completed-22-name.svg` | Не подтверждена |
| 77 | `progress/completed-23-name.svg` | Не подтверждена |
| 78 | `progress/completed-24-name.svg` | Не подтверждена |
| 79 | `progress/completed-3-name.svg` | Не подтверждена |
| 80 | `progress/completed-4-name.svg` | Не подтверждена |
| 81 | `progress/completed-40-name.svg` | Не подтверждена |
| 82 | `progress/completed-41-name.svg` | Не подтверждена |
| 83 | `progress/completed-42-name.svg` | Не подтверждена |
| 84 | `progress/completed-43-name.svg` | Не подтверждена |
| 85 | `progress/completed-44-name.svg` | Не подтверждена |
| 86 | `progress/completed-45-name.svg` | Не подтверждена |
| 87 | `progress/completed-47-name.svg` | Не подтверждена |
| 88 | `progress/completed-48-name.svg` | Не подтверждена |
| 89 | `progress/completed-49-name.svg` | Не подтверждена |
| 90 | `progress/completed-5-name.svg` | Не подтверждена |
| 91 | `progress/completed-6-name.svg` | Не подтверждена |
| 92 | `progress/completed-7-name.svg` | Не подтверждена |
| 93 | `progress/completed-9-name.svg` | Не подтверждена |
| 94 | `progress/completed-calculator-100.svg` | Не подтверждена |
| 95 | `progress/completed-calculator-done.svg` | Не подтверждена |
| 96 | `progress/completed-calculator-name.svg` | Не подтверждена |
| 97 | `public/404.html` | Не подтверждена |
| 98 | `public/_headers` | Не подтверждена |
| 99 | `public/about/index.html` | Не подтверждена |
| 100 | `public/ai-chat/index.html` | Не подтверждена |
| 101 | `public/ai-images/index.html` | Не подтверждена |
| 102 | `public/app.js` | Не подтверждена |
| 103 | `public/calculator.js` | Не подтверждена |
| 104 | `public/capabilities/index.html` | Не подтверждена |
| 105 | `public/earth.webp` | Не подтверждена |
| 106 | `public/en/index.html` | Не подтверждена |
| 107 | `public/favicon-16-v2.png` | Не подтверждена |
| 108 | `public/favicon-32-v2.png` | Не подтверждена |
| 109 | `public/favicon-48-v2.png` | Не подтверждена |
| 110 | `public/favicon-v2.ico` | Не подтверждена |
| 111 | `public/favicon.ico` | Не подтверждена |
| 112 | `public/favicon.png` | Не подтверждена |
| 113 | `public/favicon.svg` | Не подтверждена |
| 114 | `public/format.js` | Не подтверждена |
| 115 | `public/help/index.html` | Не подтверждена |
| 116 | `public/i18n.js` | Не подтверждена |
| 117 | `public/index.html` | Не подтверждена |
| 118 | `public/info.css` | Не подтверждена |
| 119 | `public/internal-settings.js` | Не подтверждена |
| 120 | `public/kaz-ai-logo-20261116.png` | Не подтверждена |
| 121 | `public/kaz-ai-share.png` | Не подтверждена |
| 122 | `public/kk/index.html` | Не подтверждена |
| 123 | `public/preview.html` | Не подтверждена |
| 124 | `public/privacy/index.html` | Не подтверждена |
| 125 | `public/questions/index.html` | Не подтверждена |
| 126 | `public/session.js` | Не подтверждена |
| 127 | `public/styles.css` | Не подтверждена |
| 128 | `scripts/build-preview.mjs` | Не подтверждена |
| 129 | `scripts/check-http.mjs` | Не подтверждена |
| 130 | `scripts/verify-cloudflare-reasoning.mjs` | Не подтверждена |
| 131 | `scripts/verify-site-reasoning.mjs` | Не подтверждена |
| 132 | `seo/robots.txt` | Не подтверждена |
| 133 | `seo/sitemap.xml` | Не подтверждена |
| 134 | `src/exact-grid.mjs` | Не подтверждена |
| 135 | `src/index.js` | Не подтверждена |
| 136 | `tests/active-progress.test.mjs` | Не подтверждена |
| 137 | `tests/api.test.mjs` | Не подтверждена |
| 138 | `tests/browser.test.mjs` | Не подтверждена |
| 139 | `tests/calculator.test.mjs` | Не подтверждена |
| 140 | `tests/exact-grid.test.mjs` | Не подтверждена |
| 141 | `tests/helper-contract.test.mjs` | Не подтверждена |
| 142 | `tests/progress.test.mjs` | Не подтверждена |
| 143 | `tests/reasoning-live.test.mjs` | Не подтверждена |
| 144 | `tests/regression-browser.test.mjs` | Не подтверждена |
| 145 | `tests/repository-audit.test.mjs` | Не подтверждена |
| 146 | `tests/seo.test.mjs` | Не подтверждена |
| 147 | `tests/shell.test.mjs` | Не подтверждена |
| 148 | `tests/site-reasoning.test.mjs` | Не подтверждена |
| 149 | `tests/toolchain.test.mjs` | Не подтверждена |
| 150 | `wrangler.jsonc` | Не подтверждена |

## Журнал

- Инвентаризация 148 файлов выполнена; новый сквозной структурный тест включён в unit-набор. Новый CI ожидается.
