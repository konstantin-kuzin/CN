const OSRM_BASE = "https://router.project-osrm.org/route/v1";
const ROUTE_MODE_PROFILE = {
  walk: "foot",
  bike: "cycling",
};

const ROUTE_MODE_COLORS = {
  walk: "#2563eb",
  bike: "#059669",
};

const OSMAP_TILE_URL = "https://osmap.{s}.tile.mapcdn.net/en/map/v1/{z}/{x}/{y}.png";
const OSMAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> · ' +
  '<a href="https://www.osmap.asia" target="_blank" rel="noopener">osMap</a> (English)';

function getMaptilesKey() {
  return (window.MAPTILES_RAPIDAPI_KEY || "").trim();
}

function getMaptilerApiKey() {
  return (window.MAPTILER_API_KEY || "").trim();
}

function addOsmFallback(map) {
  return L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    maxZoom: 19,
  }).addTo(map);
}

function addMaptilerLayer(map) {
  const apiKey = getMaptilerApiKey();
  if (!apiKey) return null;

  return L.tileLayer(
    `https://api.maptiler.com/maps/openstreetmap/{z}/{x}/{y}.png?key=${encodeURIComponent(apiKey)}`,
    {
      tileSize: 512,
      zoomOffset: -1,
      minZoom: 1,
      maxZoom: 20,
      attribution:
        '&copy; <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">MapTiler</a> ' +
        '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }
  ).addTo(map);
}

function addOsmapCdnLayer(map, el) {
  const layer = L.tileLayer(OSMAP_TILE_URL, {
    subdomains: "abc",
    maxZoom: 19,
    attribution: OSMAP_ATTRIBUTION,
  });

  let fallbackDone = false;

  layer.on("tileerror", () => {
    if (fallbackDone) return;
    fallbackDone = true;
    map.removeLayer(layer);
    if (!addMaptilerLayer(map)) addOsmFallback(map);
    el.classList.add("map-error");
  });

  layer.addTo(map);
  return layer;
}

function addMaptilesLayer(map) {
  const key = getMaptilesKey();
  if (!key) return null;

  return L.tileLayer(
    `https://maptiles.p.rapidapi.com/en/map/v1/{z}/{x}/{y}.png?rapidapi-key=${encodeURIComponent(key)}`,
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> · ' +
        '<a href="https://www.maptilesapi.com" target="_blank" rel="noopener">MapTiles API</a>',
    }
  ).addTo(map);
}

function addBasemapLayer(map, el) {
  el.classList.remove("map-error");

  if (getMaptilesKey()) {
    return addMaptilesLayer(map);
  }

  if (getMaptilerApiKey()) {
    return addMaptilerLayer(map);
  }

  const osmap = addOsmapCdnLayer(map, el);
  el.classList.add("map-error");
  return osmap;
}

function ensureMapPanes(map) {
  if (!map.getPane("routeOverlay")) {
    map.createPane("routeOverlay");
    map.getPane("routeOverlay").style.zIndex = "450";
  }
  if (!map.getPane("routeMarkers")) {
    map.createPane("routeMarkers");
    map.getPane("routeMarkers").style.zIndex = "650";
  }
}

const ROUTE_MAPS = {
  "2026-06-22": {
    title: "22 June — PVG → Motel → People's Square museums → Old City → Bund",
    center: [31.232, 121.475],
    zoom: 14,
    osmapRegion: "asia",
    fitStopIds: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    legendNote:
      "Точки 1–10. Метро PVG→Motel (1→2), Motel→People's Square (2→3), музеи→Yuyuan (5→6) без линии. Пешком: 3→5 (музеи), 6→10",
    stops: [
      {
        id: 1,
        name: "PVG Airport",
        nameZh: "浦东国际机场",
        lat: 31.14274,
        lng: 121.80411,
        color: "#d97706",
        note: "10:35 · прилёт MU6020, паспортный контроль",
      },
      {
        id: 2,
        name: "Motel (Qipu Road)",
        nameZh: "莫泰酒店外滩店",
        lat: 31.24749,
        lng: 121.47916,
        color: "#64748b",
        note: "11:30–13:00 · 四川北路71号, заселение, обед (метро на карте не показано)",
      },
      {
        id: 3,
        name: "Shanghai Museum",
        nameZh: "上海博物馆",
        lat: 31.23016,
        lng: 121.471,
        color: ROUTE_MODE_COLORS.walk,
        note: "14:30–16:00 · бронза, нефрит, каллиграфия; паспорт",
      },
      {
        id: 4,
        name: "Urban Planning Center",
        nameZh: "上海城市规划展示馆",
        lat: 31.23337,
        lng: 121.47088,
        color: ROUTE_MODE_COLORS.walk,
        note: "16:00–17:00 · модель города, панорама Шанхая",
      },
      {
        id: 5,
        name: "Shanghai History Museum",
        nameZh: "上海历史博物馆",
        lat: 31.23262,
        lng: 121.46662,
        color: ROUTE_MODE_COLORS.walk,
        note: "17:00–17:30 · история порта → мегаполис (по желанию)",
      },
      {
        id: 6,
        name: "Yuyuan Garden Metro",
        nameZh: "豫园站",
        lat: 31.22738,
        lng: 121.49209,
        color: "#64748b",
        note: "17:30 · выход метро Line 10 (метро на карте не показано)",
      },
      {
        id: 7,
        name: "Yuyuan Bazaar",
        nameZh: "豫园商城",
        lat: 31.22851,
        lng: 121.48678,
        color: ROUTE_MODE_COLORS.walk,
        note: "17:35 · базарные галереи, сувениры",
      },
      {
        id: 8,
        name: "Huxinting Teahouse",
        nameZh: "湖心亭",
        lat: 31.22866,
        lng: 121.48742,
        color: ROUTE_MODE_COLORS.walk,
        note: "18:00 · пруд, Zigzag Bridge, чайный домик",
      },
      {
        id: 9,
        name: "City God Temple",
        nameZh: "城隍庙",
        lat: 31.22801,
        lng: 121.48801,
        color: ROUTE_MODE_COLORS.walk,
        note: "18:30 · храм, фонари, Nanxiang xiaolongbao",
      },
      {
        id: 10,
        name: "The Bund",
        nameZh: "外滩",
        lat: 31.23932,
        lng: 121.48556,
        color: ROUTE_MODE_COLORS.walk,
        note: "20:30–22:00 · колониальная набережная, огни Пудуна",
      },
    ],
    phases: [
      {
        id: "walk-museums",
        label: "Пешком · Shanghai Museum (3) → Urban Planning (4) → History Museum (5)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [3, 4, 5],
      },
      {
        id: "walk-oldcity",
        label: "Пешком · Yuyuan Metro (6) → Bazaar (7) → Huxinting (8) → Temple (9)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [6, 7, 8, 9],
        fixedPath: "OLDCITY_WALK_PATH",
      },
      {
        id: "walk-bund",
        label: "Пешком · City God Temple (9) → The Bund (10)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [9, 10],
        fixedPath: "BUND_WALK_PATH",
      },
    ],
  },
  "2026-06-25": {
    title: "25 June — Zhujiajiao Water Town → Nanjing Road evening",
    center: [31.112, 121.048],
    zoom: 15,
    osmapRegion: "asia",
    fitStopIds: [4, 5, 6, 7, 8, 9, 10],
    legendNote:
      "Точки 1–12. Метро Motel→Zhujiajiao (1→3), Zhujiajiao→Nanjing (10→11) без линии. Пешком: 3→10 (город), 11→12 (вечер)",
    stops: [
      {
        id: 1,
        name: "Motel (Qipu Road)",
        nameZh: "莫泰酒店外滩店",
        lat: 31.24749,
        lng: 121.47916,
        color: "#64748b",
        note: "08:00 · 四川北路71号, выезд · OSM",
      },
      {
        id: 2,
        name: "Tiantong Road Metro",
        nameZh: "天潼路站",
        lat: 31.24553,
        lng: 121.47677,
        color: "#64748b",
        note: "08:10 · Line 10/12, старт метро · OSM",
      },
      {
        id: 3,
        name: "Zhujiajiao Metro",
        nameZh: "朱家角站",
        lat: 31.10171,
        lng: 121.04189,
        color: "#64748b",
        note: "09:30 · Line 17, выход 1 · OSM",
      },
      {
        id: 4,
        name: "Visitor Center",
        nameZh: "朱家角古镇旅客中心",
        lat: 31.1161,
        lng: 121.04601,
        color: ROUTE_MODE_COLORS.walk,
        note: "09:45 · вход в старый город, карта · OSM",
      },
      {
        id: 5,
        name: "Kezhi Garden",
        nameZh: "课植园",
        lat: 31.11644,
        lng: 121.04807,
        color: ROUTE_MODE_COLORS.walk,
        note: "10:00–11:00 · частный сад 1912 г., ¥20 · OSM",
      },
      {
        id: 6,
        name: "Fangsheng Bridge",
        nameZh: "放生桥",
        lat: 31.11358,
        lng: 121.05145,
        color: ROUTE_MODE_COLORS.walk,
        note: "11:15 · пятидесятый арочный мост, символ города · OSM",
      },
      {
        id: 7,
        name: "North Street",
        nameZh: "北大街",
        lat: 31.11186,
        lng: 121.05051,
        color: ROUTE_MODE_COLORS.walk,
        note: "12:00 · Ming-Qing улица, обед, сувениры · OSM",
      },
      {
        id: 8,
        name: "Yuanjin Zen Temple",
        nameZh: "圆津禅院",
        lat: 31.11241,
        lng: 121.05003,
        color: ROUTE_MODE_COLORS.walk,
        note: "12:45 · храм у канала, ¥10 · OSM",
      },
      {
        id: 9,
        name: "Chenghuang Temple",
        nameZh: "城隍庙",
        lat: 31.11054,
        lng: 121.04925,
        color: ROUTE_MODE_COLORS.walk,
        note: "13:15 · храм, причал лодок · OSM",
      },
      {
        id: 10,
        name: "Qing Post Office",
        nameZh: "大清邮局",
        lat: 31.1108,
        lng: 121.0485,
        color: ROUTE_MODE_COLORS.walk,
        note: "13:45 · единственный сохранившийся Qing post office · OSM",
      },
      {
        id: 11,
        name: "Nanjing Road Pedestrian",
        nameZh: "南京路步行街",
        lat: 31.23768,
        lng: 121.4753,
        color: ROUTE_MODE_COLORS.walk,
        note: "17:30–20:00 · шоппинг, неон, уличная еда · OSM",
      },
      {
        id: 12,
        name: "Motel (return)",
        nameZh: "莫泰酒店外滩店",
        lat: 31.24749,
        lng: 121.47916,
        color: "#64748b",
        note: "20:30 · возврат в отель · OSM",
      },
    ],
    phases: [
      {
        id: "walk-metro-in",
        label: "Пешком · Zhujiajiao Metro (3) → Visitor Center (4)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [3, 4],
        fixedPath: "ZHUJIAJIAO_METRO_WALK_PATH",
      },
      {
        id: "walk-morning",
        label: "Пешком · Visitor (4) → Kezhi (5) → Fangsheng (6)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [4, 5, 6],
        fixedPath: "ZHUJIAJIAO_MORNING_WALK_PATH",
      },
      {
        id: "walk-afternoon",
        label: "Пешком · Fangsheng (6) → North (7) → Yuanjin (8) → Chenghuang (9) → Post (10)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [6, 7, 8, 9, 10],
        fixedPath: "ZHUJIAJIAO_AFTERNOON_WALK_PATH",
      },
      {
        id: "walk-evening",
        label: "Пешком · Nanjing Road (11) → Motel (12)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [11, 12],
      },
    ],
  },
  "2026-06-26": {
    title: "26 June — Longhua → Jing'an → French Concession → Tianzifang",
    center: [31.208, 121.451],
    zoom: 12,
    osmapRegion: "asia",
    legendNote:
      "Точки 1–15. Метро Longhua→Jing'an (1→2) без линии. Вело: 3→4, 8→12 (детур Yongkang · Jiashan · Culture Square). Пешком: 4–8, 12–15",
    stops: [
      {
        id: 1,
        name: "Longhua Temple",
        nameZh: "龙华寺",
        lat: 31.17679,
        lng: 121.44725,
        color: "#d97706",
        note: "09:00–10:30 · старт, пагода, веганская лапша · OSM",
      },
      {
        id: 2,
        name: "Jing'an Temple Metro",
        nameZh: "静安寺站",
        lat: 31.22529,
        lng: 121.44214,
        color: "#64748b",
        note: "10:30–11:00 · выход Line 12, 南京西路 · OSM",
      },
      {
        id: 3,
        name: "Jing'an Temple",
        nameZh: "静安寺",
        lat: 31.22522,
        lng: 121.44079,
        color: ROUTE_MODE_COLORS.bike,
        note: "11:00–11:45 · золотой храм среди небоскрёбов · OSM",
      },
      {
        id: 4,
        name: "Moller Villa",
        nameZh: "马勒别墅",
        lat: 31.22469,
        lng: 121.45188,
        color: ROUTE_MODE_COLORS.walk,
        note: "12:10–12:40 · паркуем велосипед, далее пешком · OSM 马勒住宅",
      },
      {
        id: 5,
        name: "Anfu Road",
        nameZh: "安福路",
        lat: 31.21631,
        lng: 121.44103,
        color: ROUTE_MODE_COLORS.walk,
        note: "12:40–13:20 · 安福路×乌鲁木齐中路, кофе · OSM",
      },
      {
        id: 6,
        name: "Hunan Road",
        nameZh: "湖南路",
        lat: 31.21032,
        lng: 121.4369,
        color: ROUTE_MODE_COLORS.walk,
        note: "13:20–14:00 · петля тишины, зелёные платаны · OSM",
      },
      {
        id: 7,
        name: "Ba Jin Residence",
        nameZh: "巴金故居",
        lat: 31.21035,
        lng: 121.4361,
        color: ROUTE_MODE_COLORS.walk,
        note: "14:00–14:40 · Wukang Rd 113, усадьба писателя · OSM",
      },
      {
        id: 8,
        name: "Wukang Mansion",
        nameZh: "武康大楼",
        lat: 31.20626,
        lng: 121.43373,
        color: ROUTE_MODE_COLORS.bike,
        note: "14:40 · дом-утюг Худека, снова велосипед · OSM",
      },
      {
        id: 9,
        name: "Blackstone Apartments",
        nameZh: "黑石公寓",
        lat: 31.21284,
        lng: 121.44783,
        color: ROUTE_MODE_COLORS.bike,
        note: "14:40–15:30 · ар-деко на Fuxing Middle Rd · OSM",
      },
      {
        id: 10,
        name: "Yongkang Road",
        nameZh: "永康路",
        lat: 31.2129,
        lng: 121.45389,
        color: ROUTE_MODE_COLORS.bike,
        note: "15:00–15:20 · кофейная улица, спешелти и крафтовые пекарни · OSM",
      },
      {
        id: 11,
        name: "Shanghai Culture Square",
        nameZh: "上海文化广场",
        lat: 31.21383,
        lng: 121.45765,
        color: ROUTE_MODE_COLORS.bike,
        note: "15:40–16:00 · парк и подземный театр, отдых на траве · OSM",
      },
      {
        id: 12,
        name: "Fuxing Park",
        nameZh: "复兴公园",
        lat: 31.21866,
        lng: 121.46465,
        color: ROUTE_MODE_COLORS.walk,
        note: "16:00 · французский парк, танго и маджонг · OSM",
      },
      {
        id: 13,
        name: "Sinan Mansions",
        nameZh: "思南公馆",
        lat: 31.21606,
        lng: 121.46443,
        color: ROUTE_MODE_COLORS.walk,
        note: "16:00–16:30 · колониальные особняки, Sinan Rd · OSM",
      },
      {
        id: 14,
        name: "Jiashan Lane",
        nameZh: "嘉善老市",
        lat: 31.20937,
        lng: 121.45539,
        color: ROUTE_MODE_COLORS.bike,
        note: "15:20–15:40 · бывшая фабрика, локальная альтернатива Tianzifang · OSM",
      },
      {
        id: 15,
        name: "Tianzifang",
        nameZh: "田子坊",
        lat: 31.21034,
        lng: 121.4641,
        color: ROUTE_MODE_COLORS.walk,
        note: "16:40–вечер · шикумэнь, сувениры, ужин · OSM",
      },
    ],
    phases: [
      {
        id: "bike-jingan",
        label: "Велосипед · Jing'an Temple (3) → Moller Villa (4)",
        mode: "bike",
        color: ROUTE_MODE_COLORS.bike,
        stops: [3, 4],
      },
      {
        id: "walk-french",
        label: "Пешком · Moller (4) → Anfu → Hunan → Ba Jin → Wukang (8)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [4, 5, 6, 7, 8],
        fixedPath: "FRENCH_WALK_PATH",
      },
      {
        id: "bike-wukang-blackstone",
        label: "Велосипед · Wukang (8) → Blackstone (9)",
        mode: "bike",
        color: ROUTE_MODE_COLORS.bike,
        stops: [8, 9],
      },
      {
        id: "bike-yongkang",
        label: "Велосипед · Blackstone (9) → Yongkang (10)",
        mode: "bike",
        color: ROUTE_MODE_COLORS.bike,
        stops: [9, 10],
        fixedPath: "YONGKANG_BIKE_PATH",
      },
      {
        id: "bike-jiashan",
        label: "Велосипед · Yongkang (10) → Jiashan Lane (14)",
        mode: "bike",
        color: ROUTE_MODE_COLORS.bike,
        stops: [10, 14],
      },
      {
        id: "bike-culture-fuxing",
        label: "Велосипед · Jiashan (14) → Culture Square (11) → Fuxing (12)",
        mode: "bike",
        color: ROUTE_MODE_COLORS.bike,
        stops: [14, 11, 12],
      },
      {
        id: "walk-evening",
        label: "Пешком · Fuxing (12) → Sinan (13) → Tianzifang (15)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [12, 13, 15],
      },
    ],
  },
  "2026-06-29": {
    title: "29 June — Shangrao → Huaihua → Fenghuang evening lights",
    center: [27.975, 109.72],
    zoom: 12,
    osmapRegion: "asia",
    fitStopIds: [2, 3, 4, 5, 6, 7, 8, 9],
    legendNote:
      "Точки 1–9. Поезда G203/G6434 (1→2) без линии. Shuttle/taxi 2→3 без линии. Пешком: 3–6 днём, 6–9 вечером",
    stops: [
      {
        id: 1,
        name: "Huaihua South",
        nameZh: "怀化南站",
        lat: 27.51685,
        lng: 109.98866,
        color: "#64748b",
        note: "13:42 · пересадка G6434, быстрый обед · OSM",
      },
      {
        id: 2,
        name: "Fenghuang HSR Station",
        nameZh: "凤凰古城站",
        lat: 28.02051,
        lng: 109.59919,
        color: "#64748b",
        note: "14:35 · G6434, shuttle/taxi в старый город · OSM",
      },
      {
        id: 3,
        name: "Hotel · Huilongge",
        nameZh: "回龙阁古街",
        lat: 27.95009,
        lng: 109.60328,
        color: ROUTE_MODE_COLORS.walk,
        note: "15:30–16:30 · заселение, район 雾桥/雪桥 · OSM",
      },
      {
        id: 4,
        name: "Hongqiao Bridge",
        nameZh: "虹桥",
        lat: 27.95173,
        lng: 109.60182,
        color: ROUTE_MODE_COLORS.walk,
        note: "16:30–17:15 · мост через Туоцзян · OSM",
      },
      {
        id: 5,
        name: "Wanming Pagoda",
        nameZh: "万名塔",
        lat: 27.95131,
        lng: 109.60369,
        color: ROUTE_MODE_COLORS.walk,
        note: "17:15–17:45 · вид на реку и мост · OSM",
      },
      {
        id: 6,
        name: "North Street",
        nameZh: "北街",
        lat: 27.9528,
        lng: 109.5978,
        color: ROUTE_MODE_COLORS.walk,
        note: "17:45–18:00 · снеки, чай · OSM",
      },
      {
        id: 7,
        name: "Xue Bridge",
        nameZh: "雪桥",
        lat: 27.95446,
        lng: 109.59663,
        color: ROUTE_MODE_COLORS.walk,
        note: "19:30–20:15 · ночная подсветка · OSM",
      },
      {
        id: 8,
        name: "Wumiao Bridge",
        nameZh: "雾桥",
        lat: 27.94795,
        lng: 109.60817,
        color: ROUTE_MODE_COLORS.walk,
        note: "20:15–20:45 · отражения фонарей · OSM",
      },
      {
        id: 9,
        name: "Nanhua Bridge",
        nameZh: "南华桥",
        lat: 27.9558,
        lng: 109.5968,
        color: ROUTE_MODE_COLORS.walk,
        note: "20:45–21:30 · панорама города · OSM",
      },
    ],
    phases: [
      {
        id: "walk-afternoon",
        label: "Пешком · Hotel (3) → Hongqiao (4) → Wanming (5) → North St (6)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [3, 4, 5, 6],
      },
      {
        id: "walk-evening",
        label: "Пешком · North St (6) → Xue (7) → Wumiao (8) → Nanhua (9)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [6, 7, 8, 9],
      },
    ],
  },
  "2026-06-30": {
    title: "30 June — Fenghuang morning → Furong waterfall → Wulingyuan",
    center: [28.55, 110.05],
    zoom: 9,
    osmapRegion: "asia",
    fitStopIds: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11],
    legendNote:
      "Точки 1–11. Такси 6→7 и 10→11 без линии. Поезда 7→8 и 9→10 без линии. Пешком: 1–6 утро, 8–9 Furong",
    stops: [
      {
        id: 1,
        name: "Hotel · Huilongge",
        nameZh: "回龙阁古街",
        lat: 27.95009,
        lng: 109.60328,
        color: ROUTE_MODE_COLORS.walk,
        note: "06:30 · старт утреннего круга · OSM",
      },
      {
        id: 2,
        name: "Tuojiang Jump Rocks",
        nameZh: "沱江跳岩",
        lat: 27.95346,
        lng: 109.5981,
        color: ROUTE_MODE_COLORS.walk,
        note: "06:30–08:00 · камни через реку, туман · OSM",
      },
      {
        id: 3,
        name: "Shen Congwen Residence",
        nameZh: "沈从文故居",
        lat: 27.95063,
        lng: 109.59831,
        color: ROUTE_MODE_COLORS.walk,
        note: "08:00–08:45 · комбо-билет · OSM",
      },
      {
        id: 4,
        name: "Xiong Xiling Residence",
        nameZh: "熊希龄故居",
        lat: 27.95308,
        lng: 109.59733,
        color: ROUTE_MODE_COLORS.walk,
        note: "08:45–09:30 · комбо-билет · OSM",
      },
      {
        id: 5,
        name: "Yang Family Ancestral Hall",
        nameZh: "杨家祠堂",
        lat: 27.95166,
        lng: 109.60024,
        color: ROUTE_MODE_COLORS.walk,
        note: "09:30–10:15 · комбо-билет · OSM",
      },
      {
        id: 6,
        name: "East Gate Tower",
        nameZh: "东门城楼",
        lat: 27.95146,
        lng: 109.60094,
        color: ROUTE_MODE_COLORS.walk,
        note: "10:15–11:00 · ворота старого города · OSM",
      },
      {
        id: 7,
        name: "Fenghuang HSR Station",
        nameZh: "凤凰古城站",
        lat: 28.02051,
        lng: 109.59919,
        color: "#64748b",
        note: "13:30 · поезд 14:37 → Furong · OSM",
      },
      {
        id: 8,
        name: "Furong Town",
        nameZh: "芙蓉镇",
        lat: 28.7621,
        lng: 109.95615,
        color: "#64748b",
        note: "15:16 · прибытие поезда · OSM",
      },
      {
        id: 9,
        name: "Furong Waterfall",
        nameZh: "芙蓉镇大瀑布",
        lat: 28.74507,
        lng: 109.9398,
        color: ROUTE_MODE_COLORS.walk,
        note: "15:30–18:30 · водопад сквозь 王村 · OSM",
      },
      {
        id: 10,
        name: "Zhangjiajie West",
        nameZh: "张家界西站",
        lat: 29.17137,
        lng: 110.458,
        color: "#64748b",
        note: "22:06 · поезд 21:42 · OSM",
      },
      {
        id: 11,
        name: "Wulingyuan",
        nameZh: "武陵源",
        lat: 29.34645,
        lng: 110.50513,
        color: "#64748b",
        note: "22:30 · такси ~1 ч от Zhangjiajie West · OSM",
      },
    ],
    phases: [
      {
        id: "walk-morning",
        label: "Пешком · Hotel (1) → Jump Rocks (2) → Shen (3) → Xiong (4) → Yang (5) → East Gate (6)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [1, 2, 3, 4, 5, 6],
      },
      {
        id: "walk-furong",
        label: "Пешком · Furong Town (8) → Waterfall (9)",
        mode: "walk",
        color: ROUTE_MODE_COLORS.walk,
        stops: [8, 9],
      },
    ],
  },
};

const routeMapInstances = [];

function stopById(config, id) {
  return config.stops.find((s) => s.id === id);
}

function stopColor(stop) {
  return stop.color || "#2563eb";
}

function osmapHost(region) {
  if (region === "uk") return "www.osmap.uk";
  if (region === "us") return "www.osmap.us";
  return "www.osmap.asia";
}

function numberedIcon(n, color) {
  return L.divIcon({
    className: "route-marker",
    html: `<span class="route-marker-dot" style="background:${color}">${n}</span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

function renderLegend(container, phases, legendNote) {
  const items = phases
    .map(
      (phase) => `
      <span class="route-legend-item">
        <span class="route-legend-swatch" style="background:${phase.color}"></span>
        ${phase.label}
      </span>`
    )
    .join("");

  container.innerHTML =
    items + (legendNote ? `<span class="route-legend-item route-legend-note">${legendNote}</span>` : "");
}

function renderRouteStopList(routeId) {
  const container = document.querySelector(`.route-stop-list[data-route="${routeId}"]`);
  const config = ROUTE_MAPS[routeId];
  if (!container || !config?.stops) return;

  container.innerHTML = config.stops
    .map((stop) => {
      const zh = stop.nameZh ? ` <span class="route-stop-zh">(${stop.nameZh})</span>` : "";
      return `<li>
        <span class="route-list-num" style="background:${stopColor(stop)}">${stop.id}</span>
        <span class="route-stop-text"><strong>${stop.name}</strong>${zh} — ${stop.note}</span>
      </li>`;
    })
    .join("");
}

function stopsToLatLngs(stops) {
  return stops.map((s) => [s.lat, s.lng]);
}

async function fetchRouteGeometry(stops, mode, timeoutMs = 12000) {
  if (stops.length < 2) return [];

  const profile = ROUTE_MODE_PROFILE[mode] || ROUTE_MODE_PROFILE.walk;
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const url = `${OSRM_BASE}/${profile}/${coords}?overview=full&geometries=geojson`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("OSRM unavailable");

    const data = await response.json();
    if (data.code !== "Ok" || !data.routes?.[0]) {
      throw new Error(data.message || "No walking route");
    }

    return data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  } finally {
    clearTimeout(timer);
  }
}

function drawStraightPhase(map, phase, config) {
  const stops = phase.stops.map((id) => stopById(config, id)).filter(Boolean);
  const latlngs = stopsToLatLngs(stops);
  if (latlngs.length < 2) return null;

  const isBike = phase.mode === "bike";

  return L.polyline(latlngs, {
    color: phase.color,
    weight: isBike ? 5 : 4,
    opacity: isBike ? 0.55 : 0.45,
    dashArray: isBike ? "6 6" : "8 10",
    lineJoin: "round",
    lineCap: "round",
    pane: "routeOverlay",
  }).addTo(map);
}

function resolveFixedPath(phase) {
  if (!phase.fixedPath) return null;
  if (Array.isArray(phase.fixedPath)) return phase.fixedPath;
  if (typeof phase.fixedPath === "string" && Array.isArray(window[phase.fixedPath])) {
    return window[phase.fixedPath];
  }
  return null;
}

function drawFixedPathPhase(map, phase) {
  const latlngs = resolveFixedPath(phase);
  if (!latlngs?.length) return null;

  return L.polyline(latlngs, {
    color: phase.color,
    weight: 5,
    opacity: 0.92,
    lineJoin: "round",
    lineCap: "round",
    pane: "routeOverlay",
  }).addTo(map);
}

async function drawRoutePhase(map, phase, config, placeholder) {
  const fixedPath = resolveFixedPath(phase);
  if (fixedPath?.length) {
    if (placeholder) map.removeLayer(placeholder);
    return drawFixedPathPhase(map, phase);
  }

  const stops = phase.stops.map((id) => stopById(config, id)).filter(Boolean);
  if (stops.length < 2) return null;

  let latlngs;
  try {
    latlngs = await fetchRouteGeometry(stops, phase.mode);
  } catch {
    return placeholder;
  }

  if (!latlngs.length) return placeholder;

  if (placeholder) map.removeLayer(placeholder);

  const isBike = phase.mode === "bike";

  return L.polyline(latlngs, {
    color: phase.color,
    weight: isBike ? 6 : 5,
    opacity: 0.92,
    lineJoin: "round",
    lineCap: "round",
    pane: "routeOverlay",
  }).addTo(map);
}

async function loadRoutePhases(map, config) {
  await Promise.all(
    config.phases.map(async (phase) => {
      if (resolveFixedPath(phase)?.length) {
        return drawFixedPathPhase(map, phase);
      }

      const placeholder = drawStraightPhase(map, phase, config);
      await drawRoutePhase(map, phase, config, placeholder);
    })
  );
}

async function initRouteMap(el) {
  const routeId = el.dataset.route;
  const config = ROUTE_MAPS[routeId];
  if (!config || typeof L === "undefined") return;

  el.classList.add("is-loading");

  try {
    const map = L.map(el, { scrollWheelZoom: false }).setView(config.center, config.zoom);
    ensureMapPanes(map);
    addBasemapLayer(map, el);

    const fitIds = config.fitStopIds || config.stops.map((s) => s.id);
    const bounds = config.stops
      .filter((s) => fitIds.includes(s.id))
      .map((s) => [s.lat, s.lng]);

    config.stops.forEach((stop) => {
      const marker = L.marker([stop.lat, stop.lng], {
        icon: numberedIcon(stop.id, stopColor(stop)),
        pane: "routeMarkers",
      }).addTo(map);

      marker.bindPopup(
        `<strong>${stop.id}. ${stop.name}</strong>` +
          (stop.nameZh ? `<br>${stop.nameZh}` : "") +
          `<br><a href="https://uri.amap.com/marker?position=${stop.lng},${stop.lat}&name=${encodeURIComponent(stop.name)}" target="_blank" rel="noopener">Amap</a>`
      );
    });

    if (bounds.length) {
      map.fitBounds(bounds, { padding: [28, 28] });
    }

    routeMapInstances.push(map);

    const legend = document.querySelector(`.day-route-legend[data-route="${routeId}"]`);
    if (legend) renderLegend(legend, config.phases, config.legendNote);

    const region = window.OSMAP_REGION || config.osmapRegion || "asia";
    const osmapHostName = osmapHost(region);
    const firstStop = config.stops[0];

    const amapLink = document.querySelector(`.day-route-amap[data-route="${routeId}"]`);
    if (amapLink && firstStop) {
      amapLink.href = `https://${osmapHostName}/#${config.zoom}/${firstStop.lat}/${firstStop.lng}`;
      amapLink.textContent = "Открыть в osMap";
    }

    const osmapTilesLink = document.querySelector(`.day-route-maptiles[data-route="${routeId}"]`);
    if (osmapTilesLink) {
      osmapTilesLink.href = "https://www.maptilesapi.com";
    }

    renderRouteStopList(routeId);

    el.classList.remove("is-loading");
    setTimeout(() => map.invalidateSize(), 120);

    loadRoutePhases(map, config).catch((err) => {
      console.warn("Route geometry unavailable:", err);
    });
  } catch (err) {
    console.error("Route map init failed:", err);
    el.classList.remove("is-loading");
  }
}

function initFullscreenControls() {
  document.querySelectorAll(".day-route-fullscreen").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".day-route-map-wrap");
      if (!wrap) return;

      if (document.fullscreenElement === wrap) {
        document.exitFullscreen();
        return;
      }

      wrap.requestFullscreen?.().catch((err) => {
        console.warn("Fullscreen unavailable:", err);
      });
    });
  });

  document.addEventListener("fullscreenchange", () => {
    document.querySelectorAll(".day-route-map-wrap").forEach((wrap) => {
      const isActive = document.fullscreenElement === wrap;
      wrap.classList.toggle("is-fullscreen", isActive);

      const btn = wrap.querySelector(".day-route-fullscreen");
      if (btn) {
        btn.textContent = isActive ? "Свернуть" : "На весь экран";
        btn.setAttribute(
          "aria-label",
          isActive ? "Свернуть карту" : "Развернуть карту на весь экран"
        );
      }
    });

    routeMapInstances.forEach((map) => {
      if (document.fullscreenElement?.querySelector(".day-route-map") === map.getContainer()) {
        map.scrollWheelZoom.enable();
      } else {
        map.scrollWheelZoom.disable();
      }
      setTimeout(() => map.invalidateSize(), 80);
    });
  });
}

function initRouteMaps() {
  document.querySelectorAll(".day-route-map").forEach((el) => {
    initRouteMap(el);
  });

  initFullscreenControls();

  if (typeof window.linkPlanPlaces === "function") {
    setTimeout(() => window.linkPlanPlaces(), 300);
  }

  window.addEventListener("resize", () => {
    routeMapInstances.forEach((map) => map.invalidateSize());
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setTimeout(() => {
        routeMapInstances.forEach((map) => map.invalidateSize());
      }, 80);
    });
  });
}

document.addEventListener("DOMContentLoaded", initRouteMaps);
