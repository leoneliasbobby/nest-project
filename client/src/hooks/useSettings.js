import { useEffect, useState } from 'react';

const STORAGE_KEY = 'daily_habit_tracker_settings';

const DEFAULT_SETTINGS = {
  theme: 'light',
  weekStartsOn: 1, // 1 = Monday, 0 = Sunday
  showUnscheduledOnDashboard: false,
};

function loadInitialSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadInitialSettings);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  function updateSetting(key, value) {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  return {
    settings,
    updateSetting,
  };
}
