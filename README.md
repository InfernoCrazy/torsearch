# TorSearch

Десктопное приложение (Electron) для поиска раздач по русскоязычным торрент-трекерам с возможностью скачивания `.torrent`-файлов.

## Возможности

- Поиск по трекерам: Rutor, NNM-Club, RuTracker, LostFilm
- Вывод параметров раздачи (размер, сиды/пиры, дата) и ссылки на страницу релиза
- Скачивание `.torrent`-файлов
- Авторизация на трекерах (окно входа RuTracker, сохранение cookies)
- Фильтрация результатов по всем словам запроса
- Прогресс поиска по трекерам
- Диагностика доступности трекеров с автообновлением
- Светлая/тёмная/системная тема, сохранение размеров окна
- Окно настроек (тема, автообновление, звук)

## Технологии

Electron, React, TypeScript, Vite, Axios, Cheerio.

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
npm run preview
```

Или через `start.bat`.

## Структура

```
src/
  main/      — главное окно, IPC, загрузка, cookies
  parsers/   — парсеры трекеров (rutor, nnmclub, rutracker, lostfilm)
  preload/   — preload-скрипт
  renderer/  — UI (main.tsx, settings.tsx)
  types/     — типы
```

## Лицензия

ISC
