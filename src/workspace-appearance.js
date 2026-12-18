export function applyWorkspaceAppearance(doc, prefs) {
  const root = doc.documentElement;
  root.dataset.surfaceStyle = prefs.surface;
  root.dataset.libraryView = prefs.libraryView;
  root.dataset.widgetLayout = prefs.layout;
  root.dataset.calendarLook = prefs.calendar;
  const paletteChanged = root.dataset.activityPalette !== prefs.calendarPalette;
  root.dataset.activityPalette = prefs.calendarPalette;
  root.dataset.calendarPosition = prefs.calendarPosition;
  for (const key of ["showCalendar", "showDate", "showClock", "showTime", "showWeek", "showMetrics", "showGoals", "showLast", "showContinue"])
    root.dataset[key] = prefs[key] ? "on" : "off";
  if (paletteChanged) doc.defaultView.refreshReadTrackTheme?.();
  root.dataset.recapInvitations = prefs.recapInvitations ? "on" : "off";
  root.dataset.yearMap = prefs.heatmap ? "on" : "off";
  root.style.setProperty("--workspace-alpha", 100 - prefs.transparency + "%");
  root.style.setProperty("--workspace-shade", prefs.shade + "%");
  const image =
    prefs.background === "custom"
      ? prefs.image
      : prefs.background === "none"
        ? ""
        : new URL(
            "assets/backgrounds/" + prefs.background + ".svg",
            doc.baseURI,
          ).href;
  root.dataset.wallpaper = image ? "on" : "off";
  root.style.setProperty(
    "--workspace-image",
    image ? 'url("' + image + '")' : "none",
  );
}
