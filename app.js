const filterButtons = document.querySelectorAll(".filter-btn");
const days = document.querySelectorAll(".day");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const city = btn.dataset.city;

    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    days.forEach((day) => {
      const match = city === "all" || day.dataset.city === city;
      day.classList.toggle("hidden", !match);
    });
  });
});

const WEATHER_LABELS = {
  0: { icon: "☀️", text: "Ясно" },
  1: { icon: "🌤️", text: "Преимущественно ясно" },
  2: { icon: "⛅", text: "Переменная облачность" },
  3: { icon: "☁️", text: "Облачно" },
  45: { icon: "🌫️", text: "Туман" },
  48: { icon: "🌫️", text: "Изморозь" },
  51: { icon: "🌦️", text: "Морось" },
  53: { icon: "🌦️", text: "Морось" },
  55: { icon: "🌦️", text: "Сильная морось" },
  61: { icon: "🌧️", text: "Дождь" },
  63: { icon: "🌧️", text: "Дождь" },
  65: { icon: "🌧️", text: "Сильный дождь" },
  71: { icon: "🌨️", text: "Снег" },
  73: { icon: "🌨️", text: "Снег" },
  75: { icon: "🌨️", text: "Сильный снег" },
  80: { icon: "🌦️", text: "Ливни" },
  81: { icon: "🌦️", text: "Ливни" },
  82: { icon: "⛈️", text: "Сильные ливни" },
  95: { icon: "⛈️", text: "Гроза" },
  96: { icon: "⛈️", text: "Гроза с градом" },
  99: { icon: "⛈️", text: "Сильная гроза" },
};

function weatherInfo(code) {
  return WEATHER_LABELS[code] || { icon: "🌡️", text: "Погода" };
}

const WEATHER_COM_LOCATIONS = {
  "31.2304,121.4737": "4bb49c3c2c97f9382266e4d40650e30ee931d0227e19947ffc456deab0db58d7",
};

const WEATHER_LOCATIONS = {
  "31.2304,121.4737": "Shanghai",
  "31.112,121.048": "Zhujiajiao",
  "28.4549,117.9433": "Shangrao",
  "28.6765,117.8123": "Wangxian Valley",
  "27.9528,109.6018": "Fenghuang",
  "29.3249,110.4343": "Wulingyuan",
  "29.3585,110.4797": "Zhangjiajie",
  "29.4316,106.9123": "Chongqing",
  "29.4167,107.75": "Wulong",
};

function weatherLocation(widget) {
  return (
    widget.dataset.location ||
    WEATHER_LOCATIONS[`${widget.dataset.lat},${widget.dataset.lon}`] ||
    `${widget.dataset.lat}, ${widget.dataset.lon}`
  );
}

function weatherComUrl(lat, lon) {
  const key = `${lat},${lon}`;
  const locationId = WEATHER_COM_LOCATIONS[key];
  const loc = locationId || `${lat},${lon}`;
  return `https://weather.com/ru-BY/weather/hourbyhour/l/${loc}`;
}

function windyUrl(lat, lon) {
  return `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&zoom=9&level=surface&overlay=rain&metricTemp=%C2%B0C`;
}

function extractHourlyRain(hourly, date) {
  if (!hourly?.time) return [];

  return hourly.time
    .map((time, index) => {
      const hour = Number(time.slice(11, 13));
      if (!time.startsWith(date) || hour < 7 || hour > 22) return null;
      return {
        hour,
        prob: hourly.precipitation_probability[index],
        mm: hourly.precipitation[index],
      };
    })
    .filter(Boolean);
}

function rainMmClass(mm) {
  const value = mm ?? 0;
  if (value > 5) return "mm-heavy";
  if (value >= 2) return "mm-medium";
  if (value >= 0.5) return "mm-light";
  return "mm-trace";
}

function renderRainHours(hours, location) {
  if (!hours.length) return "";

  const maxMm = Math.max(...hours.map(({ mm }) => mm ?? 0), 0.1);

  const bars = hours
    .map(({ hour, prob, mm }) => {
      const safeProb = prob ?? 0;
      const safeMm = mm ?? 0;
      const fill =
        safeMm > 0 ? Math.max(4, Math.round((safeMm / maxMm) * 100)) : 0;
      const label = `${String(hour).padStart(2, "0")}:00 — ${safeProb}%${
        safeMm > 0 ? `, ${safeMm} мм` : ""
      }`;

      return `<div class="rain-hour-wrap" title="${label}" aria-label="${label}">
        <div class="rain-hour ${rainMmClass(safeMm)}" style="--fill:${fill}%"></div>
      </div>`;
    })
    .join("");

  const timeLabels = hours
    .map(({ hour }) => {
      const label = hour % 2 === 0 ? String(hour) : "";
      return `<span class="rain-hour-time">${label}</span>`;
    })
    .join("");

  const linePoints = hours
    .map(({ prob }, index) => {
      const x = ((index + 0.5) / hours.length) * 100;
      const y = 100 - (prob ?? 0);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return `
    <div class="rain-hours">
      <div class="rain-hours-head">
        <span class="rain-hours-label">${location}</span>
        <span class="rain-hours-range">7–22</span>
      </div>
      <div class="rain-hours-chart">
        <svg class="rain-hours-prob-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="${linePoints}"></polyline>
        </svg>
        <div class="rain-hours-bars">${bars}</div>
      </div>
      <div class="rain-hours-times">${timeLabels}</div>
    </div>
  `;
}

function renderWeather(widget, { hourlyRain }) {
  const body = widget.querySelector(".weather-widget-body");

  /* temperature informer — disabled
  const info = weatherInfo(code);
  body.innerHTML = `
    <span class="weather-icon">${info.icon}</span>
    <div class="weather-temp">${Math.round(min)}° / ${Math.round(max)}°</div>
    <div class="weather-desc">${info.text}</div>
    <div class="weather-rain">Макс. ${rain}%</div>
  `;
  */

  body.innerHTML =
    renderRainHours(hourlyRain, weatherLocation(widget)) ||
    `<span class="weather-error">Нет данных</span>`;
}

function renderWeatherError(widget, message) {
  const body = widget.querySelector(".weather-widget-body");
  body.innerHTML = `<span class="weather-error">${message}</span>`;
}

async function loadWeatherWidgets() {
  const widgets = [...document.querySelectorAll(".weather-widget")];
  if (!widgets.length) return;

  const groups = new Map();

  widgets.forEach((widget) => {
    const key = `${widget.dataset.lat},${widget.dataset.lon}`;
    if (!groups.has(key)) {
      groups.set(key, {
        lat: widget.dataset.lat,
        lon: widget.dataset.lon,
        widgets: [],
        dates: [],
      });
    }
    const group = groups.get(key);
    group.widgets.push(widget);
    group.dates.push(widget.dataset.date);
  });

  await Promise.all(
    [...groups.values()].map(async (group) => {
      const sortedDates = [...group.dates].sort();
      const start = sortedDates[0];
      const end = sortedDates[sortedDates.length - 1];
      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", group.lat);
      url.searchParams.set("longitude", group.lon);
      url.searchParams.set("timezone", "Asia/Shanghai");
      url.searchParams.set("start_date", start);
      url.searchParams.set("end_date", end);
      url.searchParams.set("hourly", "precipitation_probability,precipitation");

      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("forecast unavailable");
        const data = await response.json();

        group.widgets.forEach((widget) => {
          const forecast = {
            hourlyRain: extractHourlyRain(data.hourly, widget.dataset.date),
          };
          if (!forecast.hourlyRain.length) {
            renderWeatherError(widget, "Нет прогноза");
            return;
          }
          renderWeather(widget, forecast);
        });
      } catch {
        group.widgets.forEach((widget) => {
          renderWeatherError(widget, "Не удалось загрузить");
        });
      }
    })
  );
}

loadWeatherWidgets();
