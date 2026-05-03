# ♟️ ChessMind

**ChessMind** — это современная высокотехнологичная шахматная платформа, объединяющая классическую игру с передовыми возможностями искусственного интеллекта и социальными механиками.

![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?style=for-the-badge&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-Styling-blue?style=for-the-badge&logo=tailwind-css)
![Stockfish](https://img.shields.io/badge/Stockfish-AI%20Engine-red?style=for-the-badge&logo=chess.com)

---

## 🌟 Ключевые возможности

### 🎮 Игровые режимы
*   **Мультиплеер в реальном времени:** Играйте с друзьями или случайными соперниками через Supabase Realtime.
*   **Битва с AI:** Тренируйтесь против легендарного движка **Stockfish.js** (уровни от новичка до мастера).
*   **Система пазлов:** Огромная база задач с интерактивным древом навыков для прокачки тактики.

### 🧠 Продвинутая аналитика
*   **AI Game Analysis:** Глубокий разбор партий с помощью моделей **Mistral/Nemotron (NVIDIA API)**. Получайте текстовые пояснения к своим ошибкам и лучшим ходам.
*   **Moment Cards:** Визуальное представление ключевых моментов игры для быстрого обучения.

### 📱 Контент и Сообщество
*   **MindShorts:** Вертикальная лента коротких шахматных видео (как в TikTok) с быстрой предзагрузкой и минималистичным дизайном.
*   **Лидерборды:** Соревнуйтесь за звание лучшего и отслеживайте свой рейтинг.
*   **Профили гроссмейстеров:** Исследуйте биографии и партии легенд шахмат.

### 🎨 Кастомизация (Premium UI)
*   **Темы фигур:** Neo, Wood, Glass, Minimal и другие.
*   **Цветовые схемы досок:** От классического дерева до футуристичного "Midnight Blue".
*   **Адаптивный дизайн:** Идеальная работа на десктопе и мобильных устройствах.

---

## 🛠 Технологический стек

*   **Frontend:** Next.js (App Router), React, TypeScript.
*   **Стилизация:** Tailwind CSS + Vanilla CSS (для сложных анимаций).
*   **Анимации:** Framer Motion (плавные переходы и микро-взаимодействия).
*   **Backend:** Supabase (Auth, PostgreSQL, Realtime, Storage).
*   **Шахматная логика:** Chess.js, React-Chessboard.
*   **Оплата:** Интеграция со Stripe для премиум-подписок.

---

## 🚀 Быстрый старт

### 1. Клонирование репозитория
```bash
git clone https://github.com/yourusername/chessmind.git
cd chessmind
```

### 2. Установка зависимостей
```bash
npm install
```

### 3. Настройка окружения
Создайте файл `.env.local` и добавьте ваши ключи:
```env
NEXT_PUBLIC_SUPABASE_URL=ваш_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=ваш_ключ
SUPABASE_SERVICE_ROLE_KEY=ваш_ключ
NVIDIA_API_KEY=ваш_ключ
STRIPE_SECRET_KEY=ваш_ключ
```

### 4. Запуск проекта
```bash
npm run dev
```

---

## 📂 Структура проекта

*   `/app` — Основные страницы и API-роуты.
*   `/components` — Переиспользуемые UI-компоненты (ShortsPlayer, Chessboard и др.).
*   `/lib` — Контексты темы, утилиты для шахмат и конфигурация Supabase.
*   `/scripts` — Скрипты для обслуживания базы данных и загрузки контента.
*   `/public` — Статические ассеты (видео, иконки, темы фигур).

---

## 📝 Лицензия

Проект создан для развития шахматного комьюнити. Все права защищены.

---

Разработано с ❤️ командой ChessMind.
