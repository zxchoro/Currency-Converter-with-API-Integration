# Конвертер валют

Веб-приложение для конвертации 37 мировых валют по актуальному курсу. Написано на чистом HTML, CSS и JavaScript без фреймворков, сборщиков и API-ключей.

Дизайн основан на мобильном макете из Figma (*Currency Converter (Community)*), для которого дополнительно создана десктопная версия.

| Макет в Figma (моб.) | Реализация (моб.) | Реализация (десктоп) |
|---|---|---|
| ![figma](docs/figma-reference-1.png) | ![mobile](docs/screenshot-mobile.png) | ![desktop](docs/screenshot-desktop.png) |

## Возможности

* Мгновенный расчет суммы, выбор валют с флагами, смена валют местами и вывод текущего курса (`1 SGD = 0.7367 USD`).
* Поиск валюты по коду или названию, блок популярных валют и история последних 5 расчетов (сохраняется в `localStorage`).
* График изменения курса за 7 дней.
* Темная тема, копирование результата и ссылки с параметрами (`?from=SGD&to=USD&amount=1000`), управление с клавиатуры (`Enter` и `Esc`).
* Кэширование курсов на 30 минут, работа офлайн по последним сохраненным данным и обработка ошибок сети.

## Технологии

* HTML5, CSS3 (Grid, Flexbox, CSS-переменные)
* JavaScript (ES2020, Fetch API, `localStorage`, Canvas)
* API и ресурсы: [https://er-api.com](https://exchangerate-api.com) (курсы валют), [Frankfurter](https://frankfurter.dev) (данные для графика), [flagcdn.com](https://flagcdn.com) (флаги), Google Fonts.

## Запуск проекта

Зависимости не требуются. Нужен только интернет для загрузки курсов и флагов.

```bash
git clone https://github.com<your-username>/currency-converter.git
cd currency-converter

# Вариант 1: открыть файл напрямую в браузере
open index.html # macOS (для Windows: start index.html)

# Вариант 2: запустить через локальный сервер
python3 -m http.server 8000
# открыть http://localhost:8000
```

### Деплой на GitHub Pages
1. Загрузите проект в репозиторий на GitHub.
2. Откройте **Settings → Pages**, выберите ветку `main` (папка `/root`) и нажмите **Save**.
3. Сайт будет доступен по адресу `https://<your-username>.github.io/currency-converter/`.

## Структура проекта

```text
currency-converter/
├── index.html          # разметка
├── css/style.css       # стили и адаптив
├── js/
│   ├── currencies.js   # список валют и флагов
│   └── app.js          # работа с API, логика и график
├── docs/               # макеты и скриншоты
├── README.md
└── LICENSE
```

## Примечания

* Курсы носят ознакомительный характер и не предназначены для финансовых операций.
* График строится по данным ЕЦБ, поэтому недоступен для некоторых валют (например, KGS, KZT) — в этом случае выводится уведомление.

## Лицензия

MIT — см. файл [LICENSE](LICENSE).
