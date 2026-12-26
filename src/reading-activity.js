import {mapaAnual} from './api/estatisticas.ts';
import { activityLabels } from "./activity-scale.mjs";
import { activityYear, activityDate } from "./reading-activity-model.mjs";
export function setupActivityWidget(doc, api) {
  let year = new Date().getFullYear(),
    selected = activityDate(new Date());
  const element = (tag, text, cls) => {
    const e = doc.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  let revision=0,cached;
  async function render() {
    const current=++revision;
    const root = doc.querySelector("[data-activity-widget]");
    if (!root) return;
    if (doc.documentElement.dataset.yearMap === "off") {
      root.replaceChildren();
      return;
    }
    const state = api.activitySnapshot(),
      now = new Date(),
      key=year+'/'+activityDate(now)+'/'+state.sessions.length;
    const result=cached?.sessions===state.sessions && cached.key===key?cached.result:await mapaAnual(state.sessions,year,now);
    if(current!==revision || !root.isConnected)return;
    if(result.ok)cached={sessions:state.sessions,key,result};
    const data=result.ok?result.dados:activityYear(state.sessions,year,now);
    root.replaceChildren();
    const header = element("div", undefined, "activity-heading"),
      title = element("div");
    title.append(
      element("p", "CADA DIA CONTA", "widget-eyebrow"),
      element("h2", "Seu ano em leituras"),
    );
    const picker = element("select");
    picker.setAttribute("aria-label", "Ano do mapa de leitura");
    const years = new Set([
      now.getFullYear(),
      now.getFullYear() - 1,
      now.getFullYear() - 2,
      year,
    ]);
    for (const s of state.sessions) {
      const y = new Date(Number(s.startTime)).getFullYear();
      if (y >= 1900 && y <= now.getFullYear()) years.add(y);
    }
    for (const y of [...years].sort((a, b) => b - a)) {
      const option = element("option", y);
      option.value = y;
      picker.append(option);
    }
    picker.value = year;
    picker.onchange = () => {
      year = Number(picker.value);
      selected =
        year === now.getFullYear() ? activityDate(now) : year + "-12-31";
      render();
      doc.querySelector('[aria-label="Ano do mapa de leitura"]')?.focus();
    };
    header.append(title, picker);
    root.append(header);
    const totals = element(
      "p",
      `${data.activeDays} ${data.activeDays === 1 ? "dia com leitura" : "dias com leitura"} · ${new Intl.NumberFormat("pt-BR").format(data.pages)} páginas registradas`,
      "activity-totals",
    );
    root.append(totals);
    const scroll = element("div", undefined, "activity-scroll"),
      chart = element("div", undefined, "activity-chart");
    chart.style.setProperty("--activity-weeks", data.weeks);
    scroll.append(chart);
    const months = element("div", undefined, "activity-months");
    for (let m = 0; m < 12; m++) {
      const date = new Date(year, m, 1),
        day = Math.round(
          (Date.UTC(year, m, 1) - Date.UTC(year, 0, 1)) / 86400000,
        ),
        column = Math.floor((day + data.offset) / 7) + 1;
      const label = element(
        "span",
        date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
      );
      label.style.gridColumn = column;
      months.append(label);
    }
    chart.append(months);
    const grid = element("div", undefined, "activity-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Dias de leitura em " + year);
    grid.setAttribute("aria-describedby", "activity-keyboard-help");
    chart.append(grid);
    for (let i = 0; i < data.offset; i++) {
      const empty = element("span");
      empty.setAttribute("aria-hidden", "true");
      grid.append(empty);
    }
    if (!data.days.some((d) => d.date === selected && !d.future))
      selected = data.days.findLast((d) => !d.future)?.date;
    const dateInput = element("input");
    dateInput.type = "date";
    dateInput.setAttribute("aria-label", "Consultar dia no mapa de leitura");
    dateInput.min = year + "-01-01";
    dateInput.max =
      year === now.getFullYear() ? activityDate(now) : year + "-12-31";
    dateInput.value = selected;
    const detail = element("p", undefined, "activity-detail");
    detail.setAttribute("role", "status");
    const buttons = [];
    function select(date, focus = false) {
      selected = date;
      dateInput.value = date;
      const item = data.days.find((d) => d.date === date);
      if (!item) return;
      detail.textContent =
        new Date(date + "T12:00").toLocaleDateString("pt-BR", {
          day: "numeric",
          month: "short",
        }) +
        ` · ${item.pages} páginas · ${Math.floor(item.duration / 60000)} min · ${item.pomodoroSessions} sessões de Pomodoro`;
      if(root.closest('#pg') && doc.querySelector('#session-history')){
        const titles=new Map([...state.books,...state.articles].map(b=>[b.id,b.title]));
        for(const session of state.sessions.filter(s=>activityDate(new Date(s.startTime))===date)){
          detail.append(element('span',(titles.get(session.bookId)||'Leitura')+' · '+session.pagesRead+' pág. · '+Math.round(session.duration/60000)+' min','activity-session'));
        }
      }
      for (const button of buttons) {
        button.tabIndex = button.dataset.date === date ? 0 : -1;
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.date === date),
        );
      }
      const target = buttons.find((b) => b.dataset.date === date);
      if (target) {
        scroll.scrollLeft = Math.max(
          0,
          target.offsetLeft - scroll.clientWidth / 2 + target.offsetWidth / 2,
        );
        if (focus) target.focus();
      }
    }
    for (const [index, day] of data.days.entries()) {
      const button = element(
        "button",
        undefined,
        "activity-day level-" + day.level,
      );
      button.type = "button";
      button.dataset.date = day.date;
      button.dataset.index = index;
      button.disabled = day.future;
      button.setAttribute(
        "aria-label",
        new Date(day.date + "T12:00").toLocaleDateString("pt-BR") +
          `, ${day.pages} páginas, ${Math.floor(day.duration / 60000)} minutos, ${day.pomodoroSessions} sessões de Pomodoro`,
      );
      button.dataset.tipHeading = new Date(
        day.date + "T12:00",
      ).toLocaleDateString("pt-BR");
      button.dataset.tip = `${day.pages} páginas · ${Math.floor(day.duration / 60000)} min · ${day.pomodoroSessions} sessões de Pomodoro`;
      if (day.date === activityDate(now))
        button.setAttribute("aria-current", "date");
      button.onclick = () => select(day.date);
      button.onkeydown = (event) => {
        let next = index;
        const delta = {
          ArrowLeft: -7,
          ArrowRight: 7,
          ArrowUp: -1,
          ArrowDown: 1,
        };
        if (event.key in delta) next += delta[event.key];
        else if (event.key === "Home")
          next = event.ctrlKey ? 0 : index - ((index + data.offset) % 7);
        else if (event.key === "End")
          next = event.ctrlKey
            ? data.days.length - 1
            : index + 6 - ((index + data.offset) % 7);
        else return;
        event.preventDefault();
        next = Math.max(
          0,
          Math.min(
            data.days.findLastIndex((d) => !d.future),
            next,
          ),
        );
        select(data.days[next].date, true);
      };
      buttons.push(button);
      grid.append(button);
    }
    root.append(scroll);
    const bottom = element("div", undefined, "activity-bottom"),
      legend = element("div", undefined, "activity-legend");
    legend.setAttribute("aria-label", "Intensidade por tempo de leitura");
    legend.append(element("span", "Menos"));
    for (let i = 0; i < activityLabels.length; i++) {
      const key = element("i", undefined, "level-" + i);
      key.setAttribute(
        "aria-label",
        activityLabels[i],
      );
      legend.append(key);
    }
    legend.append(element("span", "Mais"));
    bottom.append(legend, dateInput);
    root.append(bottom, detail);
    const help = element(
      "p",
      "Use as setas para navegar pelos dias, ou consulte uma data pelo seletor.",
      "sr-only",
    );
    help.id = "activity-keyboard-help";
    root.append(help);
    dateInput.onchange = () => {
      if (dateInput.checkValidity() && dateInput.value) select(dateInput.value);
    };
    select(selected);
  }
  doc.addEventListener("readtrack:render", render);
  doc.defaultView.addEventListener("readtrack-workspace", render);
  render();
}
