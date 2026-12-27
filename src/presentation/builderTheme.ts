const themeKey = "ad-builder-theme";

export function prefersDarkTheme() {
  try {
    return localStorage.getItem(themeKey) === "dark";
  } catch {
    return false;
  }
}

export function saveTheme(dark: boolean) {
  try {
    localStorage.setItem(themeKey, dark ? "dark" : "light");
  } catch {
    // The current session still supports switching when storage is blocked.
  }
}
