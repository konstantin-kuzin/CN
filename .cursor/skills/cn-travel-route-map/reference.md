# Справочник: маршруты CN travel map

## Цвета

```javascript
ROUTE_MODE_COLORS = {
  walk: "#2563eb",  // синий
  bike: "#059669",  // зелёный
};
// Метро / трансфер без линии: "#64748b"
// Старт / особые: "#d97706"
```

Цвет stop влияет на маркер. На phase — на линию и легенду.

## Пример: маршрут 26 июня

**Phases и линии:**

| Phase | Режим | Stops | Линия |
|-------|-------|-------|-------|
| — | — | 1→2 | нет (метро) |
| bike-jingan | bike | 3→4 | OSRM cycling |
| walk-french | walk | 4→5→6→7→8 | `FRENCH_WALK_PATH` |
| bike-fuxing | bike | 8→9→10 | OSRM cycling |
| walk-evening | walk | 10→11→12 | OSRM foot |

**OSM-координаты (эталон):**

| id | nameZh | lat | lng |
|----|--------|-----|-----|
| 1 | 龙华寺 | 31.17679 | 121.44725 |
| 2 | 静安寺站 | 31.22529 | 121.44214 |
| 3 | 静安寺 | 31.22522 | 121.44079 |
| 4 | 马勒别墅 | 31.22469 | 121.45188 |
| 5 | 安福路 | 31.21631 | 121.44103 |
| 6 | 湖南路 | 31.21032 | 121.43690 |
| 7 | 巴金故居 | 31.21035 | 121.43610 |
| 8 | 武康大楼 | 31.20626 | 121.43373 |
| 9 | 黑石公寓 | 31.21284 | 121.44783 |
| 10 | 复兴公园 | 31.21866 | 121.46465 |
| 11 | 思南公馆 | 31.21606 | 121.46443 |
| 12 | 田子坊 | 31.21034 | 121.46410 |

## Пример: маршрут 22 июня

Метро без линии: 1→2 (PVG→Motel), 4→5 (Nanjing→Yuyuan metro).

Phases: walk 2→3→4, walk 5→6→7→8, walk 8→9.

`fitStopIds: [2,3,4,5,6,7,8,9]` — PVG (1) исключён из fitBounds.

## OSRM API

```
GET https://router.project-osrm.org/route/v1/{profile}/{lon},{lat};{lon},{lat}
  ?overview=full&geometries=geojson

profile: foot | cycling
Ответ: routes[0].geometry.coordinates → [[lng, lat], ...]
В Leaflet: map → [lat, lng]
```

Таймаут в коде: 12 с. При ошибке остаётся пунктир-плейсхолдер.

## Photon API

```
GET https://photon.komoot.io/api/?q={query}&lat={bias_lat}&lon={bias_lon}&limit=5
```

Фильтровать результаты: `city` = 徐汇区/黄浦区/静安区 или bbox 31.15–31.30, 121.40–121.50.

## Nominatim

```
GET https://nominatim.openstreetmap.org/search?q={query}&format=json&limit=5&countrycodes=cn
Header: User-Agent: CN-travel-map/1.0
```

Пауза ≥1 с между запросами.

## fixedPath: формат route-paths.js

```javascript
// Комментарий с описанием участка
window.MY_WALK_PATH = [
  [31.22469, 121.45188],  // [lat, lng] — как в Leaflet
  [31.22404, 121.45232],
  // ...
];
```

Имя переменной = значение `fixedPath` в phase (без `window.`).

## Импорт GPX

1. Извлечь `<wpt lat="..." lon="...">` или `<trkpt>`.
2. **Не** копировать вслепую — сверить каждую точку с OSM.
3. Нумерация stops = порядок в плане дня, не порядок wpt в файле.
4. Режимы (walk/bike/metro) задать в `phases`, не в GPX.
5. Сложный пеший блок → `fixedPath` с via-точками по улицам.

## Связь с текстом плана

- Номера в `day-plan` должны совпадать с `stop.id`.
- `legendNote` дублирует ключевые пояснения (метро без линии, GPX).
- Новые английские названия → запись в `amap-places.js` для `linkPlanPlaces()`.

## Popup маркера

Генерируется автоматически: имя, nameZh, ссылка Amap `uri.amap.com/marker?position=lng,lat`.

Ссылка «Открыть в osMap» в шапке карты: `https://www.osmap.asia/#{zoom}/{lat}/{lng}`.
