"use client";

import { useEffect, useMemo, useState } from "react";

type Priority = "hoch" | "mittel" | "niedrig";

type Task = {
  id: string;
  title: string;
  priority: Priority;
  description: string;
  progress: number;
  done: boolean;
  createdAt: number;
};

type SavedLink = {
  id: string;
  title: string;
  url: string;
};

type WeatherData = {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

const WEATHER_MAP: Record<number, { label: string; icon: string }> = {
  0: { label: "Klar", icon: "☀️" },
  1: { label: "Überwiegend klar", icon: "🌤️" },
  2: { label: "Teilweise bewölkt", icon: "⛅" },
  3: { label: "Bewölkt", icon: "☁️" },
  45: { label: "Nebel", icon: "🌫️" },
  48: { label: "Raureifnebel", icon: "🌫️" },
  51: { label: "Leichter Niesel", icon: "🌦️" },
  53: { label: "Niesel", icon: "🌦️" },
  55: { label: "Starker Niesel", icon: "🌧️" },
  61: { label: "Leichter Regen", icon: "🌧️" },
  63: { label: "Regen", icon: "🌧️" },
  65: { label: "Starker Regen", icon: "🌧️" },
  71: { label: "Leichter Schnee", icon: "🌨️" },
  73: { label: "Schnee", icon: "🌨️" },
  75: { label: "Starker Schnee", icon: "❄️" },
  80: { label: "Regenschauer", icon: "🌦️" },
  81: { label: "Kräftige Schauer", icon: "🌧️" },
  82: { label: "Heftige Schauer", icon: "⛈️" },
  95: { label: "Gewitter", icon: "⛈️" },
};

const priorityOrder: Record<Priority, number> = {
  hoch: 0,
  mittel: 1,
  niedrig: 2,
};

const defaultTasks: Task[] = [
  {
    id: "task-1",
    title: "Wichtige To-dos prüfen",
    priority: "hoch",
    description: "Offene Aufgaben sammeln und den aktuellen Stand festhalten.",
    progress: 55,
    done: false,
    createdAt: Date.now(),
  },
  {
    id: "task-2",
    title: "Wochenplanung aktualisieren",
    priority: "mittel",
    description: "Termine, kleine Erledigungen und offene Punkte ergänzen.",
    progress: 20,
    done: false,
    createdAt: Date.now() + 1,
  },
];

const defaultLinks: SavedLink[] = [
  { id: "link-1", title: "Gmail", url: "https://mail.google.com" },
  { id: "link-2", title: "GitHub", url: "https://github.com" },
  { id: "link-3", title: "Vercel", url: "https://vercel.com" },
];

function weatherInfo(code?: number) {
  return WEATHER_MAP[code ?? -1] ?? { label: "Unbekannt", icon: "🌍" };
}

function formatDay(dateString: string) {
  return new Date(dateString).toLocaleDateString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  });
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function DashboardApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("mittel");
  const [taskProgress, setTaskProgress] = useState(0);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkSearch, setLinkSearch] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherStatus, setWeatherStatus] = useState("Lade Wetter...");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    const savedTasks = window.localStorage.getItem("personal-dashboard-tasks");
    const savedLinks = window.localStorage.getItem("personal-dashboard-links");

    setTasks(savedTasks ? JSON.parse(savedTasks) : defaultTasks);
    setLinks(savedLinks ? JSON.parse(savedLinks) : defaultLinks);
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      window.localStorage.setItem("personal-dashboard-tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (links.length > 0) {
      window.localStorage.setItem("personal-dashboard-links", JSON.stringify(links));
    }
  }, [links]);

  const fetchWeather = async () => {
    if (!("geolocation" in navigator)) {
      setWeatherStatus("Standort wird von diesem Browser nicht unterstützt.");
      return;
    }

    setWeatherStatus("Standort wird ermittelt...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=4&timezone=auto`;
          const response = await fetch(url, { cache: "no-store" });

          if (!response.ok) {
            throw new Error("Weather request failed");
          }

          const data = (await response.json()) as WeatherData;
          setWeather(data);
          setWeatherStatus("Aktuell");
          setLastUpdated(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
        } catch {
          setWeatherStatus("Wetterdaten konnten nicht geladen werden.");
        }
      },
      () => {
        setWeatherStatus("Bitte Standortzugriff erlauben, damit lokales Wetter angezeigt werden kann.");
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  useEffect(() => {
    fetchWeather();
    const interval = window.setInterval(fetchWeather, 20 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const priorityDelta = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDelta !== 0) return priorityDelta;
      return a.createdAt - b.createdAt;
    });
  }, [tasks]);

  const filteredLinks = useMemo(() => {
    const query = linkSearch.trim().toLowerCase();
    if (!query) return links;
    return links.filter((link) => link.title.toLowerCase().includes(query) || link.url.toLowerCase().includes(query));
  }, [linkSearch, links]);

  const openTasks = tasks.filter((task) => !task.done).length;
  const doneTasks = tasks.filter((task) => task.done).length;

  const handleAddTask = () => {
    if (!taskTitle.trim()) return;

    const newTask: Task = {
      id: createId("task"),
      title: taskTitle.trim(),
      priority: taskPriority,
      description: taskDescription.trim(),
      progress: taskProgress,
      done: false,
      createdAt: Date.now(),
    };

    setTasks((current) => [...current, newTask]);
    setTaskTitle("");
    setTaskDescription("");
    setTaskPriority("mittel");
    setTaskProgress(0);
  };

  const toggleTaskDone = (taskId: string) => {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        const nextDone = !task.done;
        return {
          ...task,
          done: nextDone,
          progress: nextDone ? 100 : task.progress,
        };
      }),
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  };

  const handleAddLink = () => {
    if (!linkTitle.trim() || !linkUrl.trim()) return;

    const normalizedUrl = /^https?:\/\//i.test(linkUrl) ? linkUrl.trim() : `https://${linkUrl.trim()}`;

    const newLink: SavedLink = {
      id: createId("link"),
      title: linkTitle.trim(),
      url: normalizedUrl,
    };

    setLinks((current) => [...current, newLink]);
    setLinkTitle("");
    setLinkUrl("");
  };

  const deleteLink = (linkId: string) => {
    setLinks((current) => current.filter((link) => link.id !== linkId));
  };

  const currentWeather = weather?.current;
  const dailyWeather = weather?.daily;

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <div className="container">
        <header className="hero">
          <div>
            <span className="hero-chip">Persönliches Dashboard</span>
            <h1>
              Modernes Dashboard für <span>Handy und PC</span>
            </h1>
            <p>
              Wetter, Aufgaben und wichtige Links in einer klaren, dunklen Oberfläche mit responsivem Layout.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Offene Tasks</div>
              <div className="stat-value">{openTasks}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Erledigt</div>
              <div className="stat-value">{doneTasks}</div>
            </div>
            <div className="stat-card stat-card-wide">
              <div className="stat-label">Design</div>
              <div className="stat-value stat-value-small">Dark Mode standardmäßig aktiv</div>
            </div>
          </div>
        </header>

        <section className="panel weather-panel">
          <div className="panel-header">
            <div>
              <div className="panel-kicker">Wetter</div>
              <h2>Aktuelles Wetter an deinem Standort</h2>
              <p>Live-Daten plus Vorschau für die nächsten 3 Tage. Automatische Aktualisierung alle 20 Minuten.</p>
            </div>
            <button className="primary-button" onClick={fetchWeather} type="button">
              Jetzt aktualisieren
            </button>
          </div>

          <div className="weather-meta">
            <span className="status-badge">{weatherStatus}</span>
            <span>Zuletzt aktualisiert: {lastUpdated || "–"}</span>
          </div>

          {currentWeather && dailyWeather ? (
            <div className="weather-grid">
              <article className="current-weather-card">
                <div className="weather-icon-large">{weatherInfo(currentWeather.weather_code).icon}</div>
                <div className="weather-label">{weatherInfo(currentWeather.weather_code).label}</div>
                <div className="temperature-value">{Math.round(currentWeather.temperature_2m)}°C</div>
                <div className="weather-subtle">Aktuelle Temperatur</div>
              </article>

              <div className="forecast-grid">
                {dailyWeather.time.slice(1, 4).map((day, index) => {
                  const forecastCode = dailyWeather.weather_code[index + 1];
                  const info = weatherInfo(forecastCode);
                  return (
                    <article className="forecast-card" key={day}>
                      <div className="forecast-day">{formatDay(day)}</div>
                      <div className="forecast-icon">{info.icon}</div>
                      <div className="forecast-label">{info.label}</div>
                      <div className="forecast-temp">
                        {Math.round(dailyWeather.temperature_2m_max[index + 1])}° / {Math.round(dailyWeather.temperature_2m_min[index + 1])}°
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              Erlaube den Standortzugriff, damit dein lokales Wetter mit Vorschau geladen werden kann.
            </div>
          )}
        </section>

        <div className="content-grid">
          <section className="panel">
            <div className="panel-header compact-header">
              <div>
                <div className="panel-kicker">Tasks</div>
                <h2>Aufgaben verwalten</h2>
              </div>
              <span className="muted-pill">Nach Priorität sortiert</span>
            </div>

            <div className="form-card">
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Neue Aufgabe"
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                />
                <select
                  className="input"
                  value={taskPriority}
                  onChange={(event) => setTaskPriority(event.target.value as Priority)}
                >
                  <option value="hoch">Priorität: Hoch</option>
                  <option value="mittel">Priorität: Mittel</option>
                  <option value="niedrig">Priorität: Niedrig</option>
                </select>
                <textarea
                  className="input textarea"
                  placeholder="Beschreibung oder Fortschritte"
                  value={taskDescription}
                  onChange={(event) => setTaskDescription(event.target.value)}
                />
                <div className="range-wrap">
                  <div className="range-head">
                    <span>Fortschritt</span>
                    <span>{taskProgress}%</span>
                  </div>
                  <input
                    className="range"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={taskProgress}
                    onChange={(event) => setTaskProgress(Number(event.target.value))}
                  />
                </div>
                <button className="gradient-button" onClick={handleAddTask} type="button">
                  Aufgabe hinzufügen
                </button>
              </div>
            </div>

            <div className="stack-list">
              {sortedTasks.length === 0 ? <div className="empty-state">Noch keine Aufgaben angelegt.</div> : null}

              {sortedTasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <div className="task-main">
                    <div className="task-topline">
                      <h3 className={task.done ? "task-title task-done" : "task-title"}>{task.title}</h3>
                      <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
                      {task.done ? <span className="done-badge">Erledigt</span> : null}
                    </div>
                    <p className="task-description">{task.description || "Keine Beschreibung hinterlegt."}</p>
                    <div className="progress-wrap">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${task.done ? 100 : task.progress}%` }} />
                      </div>
                      <span className="progress-label">Fortschritt: {task.done ? 100 : task.progress}%</span>
                    </div>
                  </div>

                  <div className="actions-row">
                    <button className="secondary-button" onClick={() => toggleTaskDone(task.id)} type="button">
                      {task.done ? "Als offen markieren" : "Erledigt"}
                    </button>
                    <button className="secondary-button danger-button" onClick={() => deleteTask(task.id)} type="button">
                      Löschen
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel side-panel">
            <div className="panel-header compact-header">
              <div>
                <div className="panel-kicker">Links</div>
                <h2>Wichtige Links</h2>
              </div>
            </div>

            <div className="form-card side-form">
              <input
                className="input"
                placeholder="Name des Links"
                value={linkTitle}
                onChange={(event) => setLinkTitle(event.target.value)}
              />
              <input
                className="input"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
              />
              <button className="primary-button full-width" onClick={handleAddLink} type="button">
                Link hinzufügen
              </button>
            </div>

            <div className="search-wrap">
              <input
                className="input"
                placeholder="Links durchsuchen"
                value={linkSearch}
                onChange={(event) => setLinkSearch(event.target.value)}
              />
            </div>

            <div className="stack-list">
              {filteredLinks.length === 0 ? <div className="empty-state">Keine passenden Links gefunden.</div> : null}

              {filteredLinks.map((link) => (
                <article className="link-card" key={link.id}>
                  <div className="link-main">
                    <div className="link-title">{link.title}</div>
                    <div className="link-url">{link.url}</div>
                  </div>
                  <div className="actions-row link-actions">
                    <a className="secondary-button link-open-button" href={link.url} target="_blank" rel="noreferrer">
                      Öffnen
                    </a>
                    <button className="secondary-button danger-button" onClick={() => deleteLink(link.id)} type="button">
                      Löschen
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
