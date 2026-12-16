const {
  app,
  BrowserWindow,
  Menu,
  protocol,
  net,
  shell,
  dialog,
  ipcMain,
  Tray,
  nativeImage,
  session,
} = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
app.setName("ReadTrack");
if (process.env.READTRACK_TEST_PROFILE)
  app.setPath("userData", path.resolve(process.env.READTRACK_TEST_PROFILE));
protocol.registerSchemesAsPrivileged([
  {
    scheme: "readtrack",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);
let win,
  tray,
  preferences,
  config = {},
  quitting = false;
const sessions = new WeakSet();
const local = "readtrack://app/";
const website = path.join(__dirname, "site");
const settings = () => path.join(app.getPath("userData"), "desktop.json");
async function save() {
  await fs.mkdir(app.getPath("userData"), { recursive: true });
  await fs.writeFile(settings(), JSON.stringify(config), "utf8");
}
function safeExternal(value) {
  try {
    const u = new URL(value);
    if (
      ["https:", "mailto:"].includes(u.protocol) &&
      !u.username &&
      !u.password
    )
      shell.openExternal(u.href);
  } catch {}
}
function protect(window, allowed) {
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (
      /^readtrack:\/\/app\/(?:sobre|termos|privacidade|contato|demo)\.html$/.test(
        url,
      )
    ) {
      const child = new BrowserWindow({
        width: 900,
        height: 700,
        parent: win,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
          sandbox: true,
          partition: "persist:readtrack",
        },
      });
      protect(child, (target) => {
        try {
          return (
            new URL(target).protocol === "readtrack:" &&
            new URL(target).host === "app"
          );
        } catch {
          return false;
        }
      });
      child.loadURL(url);
    } else safeExternal(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (e, url) => {
    if (!allowed(url)) {
      e.preventDefault();
      safeExternal(url);
    }
  });
  window.webContents.on("will-redirect", (e, url) => {
    if (!allowed(url)) e.preventDefault();
  });
  const s = window.webContents.session;
  s.setPermissionRequestHandler((wc, permission, callback, details) =>
    callback(
      wc === win?.webContents &&
        (permission === "fullscreen" ||
          (permission === "media" &&
            details.mediaTypes?.length &&
            details.mediaTypes.every((type) => type === "video"))),
    ),
  );
  s.setPermissionCheckHandler(
    (wc, permission, origin, details) =>
      wc === win?.webContents &&
      (permission === "fullscreen" ||
        (permission === "media" && details.mediaType === "video")),
  );
  if (!sessions.has(s)) {
    sessions.add(s);
    s.on("will-download", (_, item) =>
      item.setSaveDialogOptions({
        title: "Salvar arquivo",
        defaultPath: path.join(
          app.getPath("downloads"),
          path.basename(item.getFilename()),
        ),
      }),
    );
  }
}
async function openHome(remote = false) {
  const target = remote && config.server ? config.server : local;
  win?.destroy();
  win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 360,
    minHeight: 480,
    title: "ReadTrack",
    backgroundColor: "#101210",
    icon: path.join(__dirname, "icon.png"),
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      backgroundThrottling: false,
      partition: "persist:readtrack",
      ...(target === local
        ? { preload: path.join(__dirname, "eco-preload.cjs") }
        : {}),
    },
  });
  const current = win;
  protect(current, (url) => {
    try {
      const u = new URL(url),
        base = new URL(target);
      return u.protocol === base.protocol && u.host === base.host;
    } catch {
      return false;
    }
  });
  current.once("ready-to-show", () => current.show());
  current.on("page-title-updated", (e) => {
    e.preventDefault();
    current.setTitle("ReadTrack");
  });
  current.on("close", (e) => {
    if (config.background && !quitting) {
      e.preventDefault();
      current.hide();
    }
  });
  current.on("closed", () => {
    if (win === current) win = null;
  });
  try {
    await current.loadURL(target);
  } catch {
    if (!current.isDestroyed()) {
      await dialog.showMessageBox(current, {
        type: "error",
        message: "Não foi possível abrir o ReadTrack.",
        detail:
          "A biblioteca local continua disponível. Verifique sua conexão para acessar o serviço configurado.",
      });
      if (target !== local) await openHome();
    }
  }
}
function showPreferences() {
  if (preferences && !preferences.isDestroyed()) {
    preferences.focus();
    return;
  }
  preferences = new BrowserWindow({
    width: 560,
    height: 490,
    resizable: true,
    title: "Conectar dispositivos",
    parent: win,
    modal: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preferences-preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });
  protect(preferences, () => false);
  preferences.loadFile(path.join(__dirname, "connection.html"));
  preferences.once("ready-to-show", () => preferences.show());
}
function menus() {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: "ReadTrack",
        submenu: [
          { label: "Biblioteca local", click: () => openHome() },
          { label: "Conectar dispositivos…", click: showPreferences },
          {
            label: "Continuar em segundo plano",
            type: "checkbox",
            checked: !!config.background,
            click: async (item) => {
              config.background = item.checked;
              await save();
            },
          },
          ...(process.platform === "win32"
            ? [
                {
                  label: "Abrir ao entrar no Windows",
                  type: "checkbox",
                  checked: app.getLoginItemSettings().openAtLogin,
                  click: (item) =>
                    app.setLoginItemSettings({ openAtLogin: item.checked }),
                },
              ]
            : []),
          { type: "separator" },
          {
            label: "Sobre o ReadTrack",
            click: () =>
              dialog.showMessageBox(win, {
                title: "ReadTrack",
                message: "ReadTrack para computador",
                detail:
                  "Biblioteca e leitor de PDF offline. Para sincronizar com o celular é necessário um serviço ReadTrack configurado e acessível aos dois dispositivos. O aplicativo não publica seu computador na internet.",
              }),
          },
          { role: "quit", label: "Sair" },
        ],
      },
      {
        label: "Editar",
        submenu: [
          { role: "undo", label: "Desfazer" },
          { role: "redo", label: "Refazer" },
          { type: "separator" },
          { role: "cut", label: "Recortar" },
          { role: "copy", label: "Copiar" },
          { role: "paste", label: "Colar" },
          { role: "selectAll", label: "Selecionar tudo" },
        ],
      },
      {
        label: "Exibir",
        submenu: [
          { role: "reload", label: "Recarregar" },
          { role: "resetZoom", label: "Tamanho original" },
          { role: "zoomIn", label: "Ampliar" },
          { role: "zoomOut", label: "Reduzir" },
          { role: "togglefullscreen", label: "Tela cheia" },
        ],
      },
    ]),
  );
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    win?.show();
    win?.focus();
  });
  app.on("before-quit", () => (quitting = true));
  app.on("window-all-closed", () => {
    if (!config.background) app.quit();
  });
  app
    .whenReady()
    .then(async () => {
      try {
        config = JSON.parse(await fs.readFile(settings(), "utf8"));
        if (config.echoServer) {
          const endpoint = new URL(config.echoServer);
          if (
            endpoint.protocol !== "https:" ||
            endpoint.username ||
            endpoint.password ||
            endpoint.pathname !== "/"
          )
            delete config.echoServer;
        }
        if (config.server) {
          const u = new URL(config.server);
          if (u.protocol !== "https:" || u.username || u.password)
            delete config.server;
        }
      } catch {}
      session
        .fromPartition("persist:readtrack")
        .protocol.handle("readtrack", async (request) => {
          try {
            const u = new URL(request.url);
            if (u.host !== "app") return new Response("", { status: 404 });
            let relative =
              decodeURIComponent(u.pathname).slice(1) || "index.html";
            if (relative === "api/status")
              return new Response("{}", { status: 404 });
            if (
              /^eco\/api\/(?:config|groups|join|status|invite|approve|block|leave|changes)$/.test(
                relative,
              )
            ) {
              if (!config.echoServer)
                return new Response(
                  JSON.stringify({
                    error: "Configure o serviço de conexão no menu ReadTrack.",
                  }),
                  {
                    status: 503,
                    headers: { "Content-Type": "application/json" },
                  },
                );
              if (
                !["GET", "POST"].includes(request.method) ||
                (u.search && !/^\?after=\d+$/.test(u.search))
              )
                return new Response("", { status: 400 });
              const headers = {
                "Content-Type": "application/json",
                Origin: config.echoServer,
              };
              const auth = request.headers.get("authorization");
              if (auth && auth.length < 150) headers.Authorization = auth;
              const body =
                request.method === "POST"
                  ? await request.arrayBuffer()
                  : undefined;
              if (body?.byteLength > 24 * 1024 * 1024)
                return new Response("", { status: 413 });
              return await net.fetch(
                config.echoServer + "/" + relative + u.search,
                {
                  method: request.method,
                  headers,
                  body,
                  redirect: "error",
                  credentials: "omit",
                },
              );
            }
            if (
              !/^(?:[\w.-]+\.(?:html|js|gz|txt|md)|assets\/[\w.-]+\.(?:js|css|svg|png))$/.test(
                relative,
              )
            )
              return new Response("", { status: 404 });
            return await net.fetch(
              pathToFileURL(path.join(website, relative)).href,
            );
          } catch {
            return new Response("", { status: 404 });
          }
        });
      ipcMain.handle("eco:connect", async (e, value) => {
        if (
          e.sender !== win?.webContents ||
          !e.senderFrame.url.startsWith("readtrack://app/") ||
          typeof value !== "string"
        )
          throw Error("Acesso negado");
        if (!value) {
          showPreferences();
          return;
        }
        const url = new URL(value),
          code = new URLSearchParams(url.hash.slice(1)).get("echo");
        if (
          url.protocol !== "https:" ||
          url.pathname !== "/" ||
          url.username ||
          url.password ||
          url.search ||
          !/^[-_a-zA-Z0-9]{43}$/.test(code || "")
        )
          throw Error("Convite inválido");
        const response = await net.fetch(new URL("/eco/api/config", url).href, {
          redirect: "error",
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok || (await response.json()).eco !== 1)
          throw Error("Serviço indisponível");
        const choice = await dialog.showMessageBox(win, {
          type: "question",
          message: "Conectar ao serviço " + url.origin + "?",
          detail:
            "O convite será enviado a este endereço. Após a aprovação, sua biblioteca será sincronizada com os aparelhos do grupo.",
          buttons: ["Cancelar", "Conectar"],
          defaultId: 0,
          cancelId: 0,
        });
        if (choice.response !== 1) return;
        config.echoServer = url.origin;
        await save();
        await win.loadURL(local + "#echo=" + code);
      });
      ipcMain.handle("connection:current", (e) => {
        if (e.sender !== preferences?.webContents) throw Error("Acesso negado");
        return config.echoServer || config.server || "";
      });
      ipcMain.handle("connection:save", async (e, value) => {
        if (e.sender !== preferences?.webContents || typeof value !== "string")
          throw Error("Acesso negado");
        try {
          const url = new URL(value);
          if (
            url.protocol !== "https:" ||
            url.username ||
            url.password ||
            url.pathname !== "/" ||
            url.search ||
            url.hash
          )
            throw Error();
          const result = await net.fetch(new URL("/eco/api/config", url).href, {
            redirect: "error",
            signal: AbortSignal.timeout(10000),
          });
          if (!result.ok || (await result.json()).eco !== 1) throw Error();
          const choice = await dialog.showMessageBox(preferences, {
            type: "question",
            message: "Usar este serviço para conectar os aparelhos?",
            detail:
              "Sua biblioteca permanece neste aplicativo. As alterações serão enviadas ao serviço depois de criar ou aprovar o vínculo por QR Code.",
            buttons: ["Cancelar", "Abrir"],
            defaultId: 0,
            cancelId: 0,
          });
          if (choice.response !== 1)
            return { ok: false, message: "Conexão cancelada." };
          config.echoServer = url.origin;
          await save();
          preferences.close();
          await openHome();
          return { ok: true };
        } catch {
          return {
            ok: false,
            message:
              "Informe o endereço HTTPS de um serviço ReadTrack disponível, sem caminho ou dados de acesso.",
          };
        }
      });
      tray = new Tray(
        nativeImage.createFromPath(path.join(__dirname, "icon.png")),
      );
      tray.setToolTip("ReadTrack");
      tray.on("click", () => {
        win?.show();
        win?.focus();
      });
      tray.setContextMenu(
        Menu.buildFromTemplate([
          {
            label: "Abrir ReadTrack",
            click: () => {
              win?.show();
              win?.focus();
            },
          },
          { label: "Sair", click: () => app.quit() },
        ]),
      );
      menus();
      await openHome(!!config.server);
    })
    .catch(async () => {
      await dialog.showMessageBox({
        type: "error",
        message: "Não foi possível iniciar o ReadTrack.",
      });
      app.quit();
    });
}
