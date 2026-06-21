---
name: cn-travel-route-map
description: >-
  Creates and edits numbered day routes on the CN travel plan Leaflet map
  (route-map.js, route-paths.js, index.html). Covers OSM geocoding, walk/bike
  phases, fixed street paths, OSRM routing, and map tile setup. Use when adding
  or changing route stops, GPX imports, French Concession paths, map markers,
  or day route maps in the CN project.
---

# Маршруты на карте CN travel plan

## Архитектура

| Файл | Роль |
|------|------|
| `route-map.js` | Конфиг маршрутов (`ROUTE_MAPS`), Leaflet, маркеры, линии, OSRM |
| `route-paths.js` | Фиксированные пути по улицам (`window.FRENCH_WALK_PATH`, …) |
| `index.html` | HTML-блок карты + текстовый план дня |
| `map-config.js` | Ключи тайлов (MapTiler / MapTiles API) |
| `amap-places.js` | Ссылки Amap в тексте плана (не карта) |
| `styles.css` | `.day-route-map`, маркеры, легенда, fullscreen |

Ключ маршрута = дата ISO: `"2026-06-26"`. В HTML все элементы карты связываются через `data-route="2026-06-26"`.

Подключение скриптов (порядок важен):

```html
<script src="map-config.js"></script>
<script src="route-paths.js"></script>
<script src="amap-places.js"></script>
<script src="route-map.js"></script>
```

## Быстрый чеклист: новый маршрут

```
- [ ] Добавить блок в ROUTE_MAPS (route-map.js)
- [ ] Уточнить координаты stops через OSM (Photon/Nominatim)
- [ ] Описать phases (walk/bike, список id stops)
- [ ] При необходимости — fixedPath в route-paths.js
- [ ] Вставить HTML-блок карты в index.html (data-route = ключ)
- [ ] Синхронизировать текст day-plan и legendNote
- [ ] Добавить места в amap-places.js (если нужны ссылки в тексте)
- [ ] Проверить: python3 -m http.server 8766 → index.html#plan
```

## Модель данных

### Stop

```javascript
{
  id: 1,                    // порядковый номер на маркере
  name: "Longhua Temple",   // английское имя (подписи карты)
  nameZh: "龙华寺",
  lat: 31.17679,
  lng: 121.44725,
  color: "#d97706",         // или ROUTE_MODE_COLORS.walk / .bike
  note: "09:00 · описание",
}
```

### Phase (участок линии)

```javascript
{
  id: "walk-french",
  label: "Пешком · Moller (4) → Wukang (8)",  // легенда
  mode: "walk",       // "walk" | "bike" → OSRM foot | cycling
  color: ROUTE_MODE_COLORS.walk,
  stops: [4, 5, 6, 7, 8],   // id точек по порядку
  fixedPath: "FRENCH_WALK_PATH",  // опционально — см. ниже
}
```

### Конфиг маршрута

```javascript
"2026-06-26": {
  title: "...",
  center: [31.208, 121.451],
  zoom: 12,
  osmapRegion: "asia",
  fitStopIds: [2, 3, 4, 5],  // опционально: какие точки в fitBounds
  legendNote: "Метро 1→2 без линии. Вело: 3→4",
  stops: [ /* ... */ ],
  phases: [ /* ... */ ],
}
```

**Метро и трансферы без линии:** не включать их в `phases`. Точки остаются маркерами; пояснить в `legendNote` и `note` (`color: "#64748b"`).

## Координаты: всегда через OSM

GPX/ручные координаты часто смещены. Перед коммитом уточнять через OSM.

**Порядок поиска:**

1. **Photon** (быстро, хорош для POI в Шанхае):
   `https://photon.komoot.io/api/?q={название+кит}&lat=31.21&lon=121.44&limit=5`
2. **Nominatim** (точные адреса, лимит ~1 req/s):
   `User-Agent: CN-travel-map/1.0`
3. **Overpass** — только если Photon/Nominatim не нашли POI

**Подсказки по Шанхаю:**

| Место | OSM-имя | Заметка |
|-------|---------|---------|
| Moller Villa | 马勒住宅 (не 马勒别墅) | 陕西南路 |
| Jing'an metro | 静安寺 station 南京西路 | выход Line 12 |
| Anfu coffee strip | 安福路乌鲁木齐中路 | bus_stop |
| Wukang Mansion | 武康大楼 | ~31.20626, 121.43373 |
| Blackstone | 黑石公寓 | 复兴中路 |
| Ba Jin | 武康路113 | POI часто нет — ставить на линию Wukang Rd |

Округление: 5 знаков (`31.20626`) достаточно.

Утилита проекта:

```bash
python3 .cursor/skills/cn-travel-route-map/scripts/geocode-osm.py "武康大楼"
python3 .cursor/skills/cn-travel-route-map/scripts/geocode-osm.py --route foot 31.22469,121.45188 31.21631,121.44103 31.20626,121.43373
```

## Линии маршрута: три режима

### 1. OSRM (по умолчанию)

`fetchRouteGeometry` → `router.project-osrm.org/route/v1/{foot|cycling}/{lng,lat;...}`

- Пешком: `mode: "walk"` → профиль `foot`, цвет `#2563eb`
- Вело: `mode: "bike"` → профиль `cycling`, цвет `#059669`
- Сначала рисуется пунктир-плейсхолдер, затем заменяется реальной геометрией (UI не блокируется)

### 2. fixedPath (сложный пеший участок)

Когда OSRM не повторяет нужные улицы (петли Hunan, Shaanxi S → Anfu):

```javascript
// route-paths.js
window.FRENCH_WALK_PATH = [[lat, lng], ...];

// route-map.js phase
fixedPath: "FRENCH_WALK_PATH"   // имя глобала в window
// или fixedPath: [[lat,lng], ...]  // inline-массив
```

Перегенерация пути:

```bash
python3 .cursor/skills/cn-travel-route-map/scripts/geocode-osm.py \
  --route foot --via 31.2215,121.4495,31.2185,121.4440 \
  --out route-paths.js --var FRENCH_WALK_PATH \
  31.22469,121.45188 31.21631,121.44103 31.21032,121.4369 31.21035,121.4361 31.20626,121.43373
```

Первую и последнюю точки массива привязать к coords stops 4 и 8.

### 3. Без линии

Просто не добавлять phase для этого перехода.

## HTML-шаблон карты

Скопировать блок из существующего дня и заменить `data-route`:

```html
<div class="day-route-map-wrap">
  <div class="day-route-map-head">
    <span>Карта маршрута · точки 1–N</span>
    <span class="day-route-map-links">
      <button type="button" class="day-route-fullscreen" data-route="YYYY-MM-DD">На весь экран</button>
      <a class="day-route-amap" data-route="YYYY-MM-DD" href="https://www.osmap.asia/" target="_blank" rel="noopener">osMap</a>
    </span>
  </div>
  <div class="day-route-map" data-route="YYYY-MM-DD"></div>
  <div class="day-route-legend" data-route="YYYY-MM-DD"></div>
  <ol class="route-stop-list" data-route="YYYY-MM-DD"></ol>
</div>
```

Список точек (`route-stop-list`) заполняется автоматически из `stops`.

## Тайлы карты

Приоритет в `addBasemapLayer`:

1. `MAPTILES_RAPIDAPI_KEY` → MapTiles API (английские подписи)
2. `MAPTILER_API_KEY` → **растровые** тайлы `maps/openstreetmap/{z}/{x}/{y}.png`
3. osMap CDN → fallback

**Не использовать MapTiler WebGL/vector plugin** — перекрывает маркеры (z-index).

Маркеры и линии в отдельных pane: `routeOverlay` (450), `routeMarkers` (650).

## Типичные ошибки

| Симптом | Причина | Решение |
|---------|---------|---------|
| Маркеры не видны | WebGL-тайлы поверх markers | Растровые MapTiler тайлы |
| Точка не на здании | GPX без OSM | Photon + китайское имя OSM |
| Ba Jin смещён на восток | lng ~121.439 вместо ~121.436 | Привязка к Wukang Rd |
| Wukang Mansion слишком южно | lat ~31.204 вместо ~31.206 | OSM 武康大楼 |
| Линия «режет» кварталы | OSRM straight | `fixedPath` + via-точки |
| Карта пустая при фильтре | invalidateSize | уже в `initRouteMaps`; после правок — resize |
| Overpass 429/400 | rate limit | Photon/Nominatim |

## Локальная проверка

```bash
cd "/Users/konstantinkuzin/Документы/CN"
python3 -m http.server 8766
# http://localhost:8766/index.html#plan
# Hard refresh: Cmd+Shift+R
```

## Дополнительно

- Полная схема полей и пример маршрута 26 июня: [reference.md](reference.md)
- Скрипт геокодирования и OSRM: [scripts/geocode-osm.py](scripts/geocode-osm.py)
