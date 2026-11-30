// =====================================================================
// ВШИТЫЕ УРОВНИ (без fetch, работают в любом APK)
// =====================================================================
export const LEVELS = [
  {
    id: 'level-001',
    name: '1. Первый свет',
    size: { width: 800, height: 600 },
    source: { x: 400, y: 15, angle: 90 },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 590, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 600 },
      { type: 'mirror', id: 'm1', x: 400, y: 300, rotation: 0 },
      { type: 'lens', id: 'l1', x: 650, y: 300, r: 30 }
    ],
    hint: 'Тапни по зеркалу, чтобы повернуть его на 45°'
  },
  {
    id: 'level-002',
    name: '2. Два шага',
    size: { width: 800, height: 600 },
    source: { x: 400, y: 15, angle: 90 },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 590, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 600 },
      { type: 'mirror', id: 'm1', x: 400, y: 150, rotation: 0 },
      { type: 'mirror', id: 'm2', x: 650, y: 150, rotation: 0 },
      { type: 'lens', id: 'l1', x: 650, y: 400, r: 30 }
    ],
    hint: 'Сначала первое зеркало, потом второе'
  },
  {
    id: 'level-003',
    name: '3. Стена',
    size: { width: 800, height: 600 },
    source: { x: 400, y: 15, angle: 90 },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 590, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 500, y: 100, w: 40, h: 300 },
      { type: 'mirror', id: 'm1', x: 400, y: 150, rotation: 0 },
      { type: 'mirror', id: 'm2', x: 150, y: 150, rotation: 90 },
      { type: 'mirror', id: 'm3', x: 150, y: 500, rotation: 0 },
      { type: 'lens', id: 'l1', x: 650, y: 500, r: 30 }
    ],
    hint: 'Прямой путь блокирован стеной'
  },
  {
    id: 'level-004',
    name: '4. Ловушка',
    size: { width: 800, height: 600 },
    source: { x: 400, y: 15, angle: 90 },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 590, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 600 },
      { type: 'mirror', id: 'm1', x: 400, y: 200, rotation: 0 },
      { type: 'mirror', id: 'm2', x: 200, y: 200, rotation: 90 },
      { type: 'dynamite', x: 600, y: 180, w: 40, h: 40 },
      { type: 'lens', id: 'l1', x: 200, y: 500, r: 30 }
    ],
    hint: 'Не задень бочонок с порохом'
  },
  {
    id: 'level-005',
    name: '5. Сокровище',
    size: { width: 800, height: 600 },
    source: { x: 400, y: 15, angle: 90 },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 590, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 600 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 600 },
      { type: 'mirror', id: 'm1', x: 400, y: 200, rotation: 0 },
      { type: 'mirror', id: 'm2', x: 200, y: 200, rotation: 90 },
      { type: 'mirror', id: 'm3', x: 200, y: 500, rotation: 0 },
      { type: 'dynamite', x: 600, y: 180, w: 40, h: 40 },
      { type: 'dynamite', x: 600, y: 350, w: 40, h: 40 },
      { type: 'lens', id: 'l1', x: 650, y: 500, r: 30 }
    ],
    hint: 'Найди безопасный путь'
  },
  {
    id: 'level-006',
    name: '6. Два зала',
    size: { width: 800, height: 900 },
    source: { x: 400, y: 15, angle: 90 },
    goal: { lens: 'l2' },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 890, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 900 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 900 },
      { type: 'wall', x: 0, y: 440, w: 340, h: 20 },
      { type: 'wall', x: 460, y: 440, w: 340, h: 20 },
      { type: 'door', id: 'door1', x: 340, y: 440, w: 120, h: 20, opens_by: 'l1' },
      { type: 'lens', id: 'l1', x: 400, y: 300, r: 30 },
      { type: 'mirror', id: 'm1', x: 400, y: 650, rotation: 0 },
      { type: 'lens', id: 'l2', x: 650, y: 650, r: 30 }
    ],
    hint: 'Луч проходит сквозь линзу и открывает дверь'
  },
  {
    id: 'level-007',
    name: '7. Опасный зал',
    size: { width: 800, height: 900 },
    source: { x: 400, y: 15, angle: 90 },
    goal: { lens: 'l2' },
    objects: [
      { type: 'wall', x: 0, y: 0, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 890, w: 800, h: 10 },
      { type: 'wall', x: 0, y: 0, w: 10, h: 900 },
      { type: 'wall', x: 790, y: 0, w: 10, h: 900 },
      { type: 'wall', x: 0, y: 440, w: 340, h: 20 },
      { type: 'wall', x: 460, y: 440, w: 340, h: 20 },
      { type: 'door', id: 'door1', x: 340, y: 440, w: 120, h: 20, opens_by: 'l1' },
      { type: 'lens', id: 'l1', x: 400, y: 250, r: 30 },
      { type: 'dynamite', x: 550, y: 250, w: 40, h: 40 },
      { type: 'mirror', id: 'm1', x: 400, y: 650, rotation: 0 },
      { type: 'lens', id: 'l2', x: 650, y: 650, r: 30 }
    ],
    hint: 'Линза на пути — но рядом динамит'
  }
];
