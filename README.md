# VOLT / MOTOR — 3D Auto Showroom

Учебный проект интернет-витрины автомобиля на React, TypeScript, Vite и Three.js.

## Запуск
1. Установите Node.js (LTS): https://nodejs.org/
2. Откройте папку проекта в IntelliJ IDEA.
3. Откройте Terminal внизу IDE и выполните:
   ```bash
   npm install
   npm run dev
   ```
4. Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## Что реализовано
- Страница интернет-шоурума с названием, описанием, ценой и характеристиками.
- 3D-сцена Three.js: Scene, PerspectiveCamera, WebGLRenderer, Ambient/HemisphereLight и DirectionalLight.
- Локальная модель формата OBJ и материалы MTL в `public/models/car/`.
- OBJLoader + MTLLoader для загрузки модели.
- OrbitControls: вращение мышью и масштабирование колесом.
- Переключение цвета кузова, избранное и адаптивная верстка.

## Примечание о модели
В папке `public/models/car/` находится оригинальная упрощённая учебная OBJ-модель автомобиля и файл материалов MTL, созданные для этой демонстрации. Это не скачанная модель реального автомобиля и не точная копия серийной машины.
