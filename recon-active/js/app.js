"use strict";

/* ============================================================
   RECON-ACTIVE — Reconnaissance active de domaine
   Cette outil contacte DIRECTEMENT la cible (ou via des proxys
   publics quand le navigateur ne le permet pas).
   À n'utiliser que sur des systèmes autorisés.
   ============================================================ */

const SUBDOMAIN_WORDLIST = [
  "www", "www2", "www3", "mail", "mail2", "webmail", "smtp", "smtp2", "pop", "pop3", "imap",
  "exchange", "owa", "autodiscover", "relay", "mx", "mx1", "mx2", "newsletter", "lists",
  "ftp", "sftp", "ssh", "remote", "vpn", "vpn2", "gw", "gateway", "proxy", "lb", "cdn",
  "static", "media", "img", "images", "assets", "files", "download", "downloads", "uploads",
  "admin", "admin2", "administrator", "portal", "portail", "cpanel", "plesk", "whm", "panel",
  "dashboard", "dash", "my", "account", "accounts", "auth", "sso", "login", "secure", "id",
  "api", "api2", "rest", "graphql", "soap", "ws", "wss", "socket", "webhook", "webhooks",
  "app", "app2", "mobile", "m", "touch", "client", "clients", "espace", "pro",
  "dev", "develop", "development", "test", "test2", "testing", "qa", "uat", "staging", "stage",
  "preprod", "preproduction", "beta", "alpha", "demo", "demo2", "sandbox", "poc", "release",
  "canary", "edge", "old", "new", "backup", "backups", "archive", "legacy", "temp",
  "prod", "production", "live", "www-prod",
  "db", "db1", "db2", "mysql", "postgres", "postgresql", "mariadb", "mongo", "mongodb",
  "redis", "memcache", "memcached", "cache", "elastic", "elasticsearch", "es", "solr", "search",
  "mq", "rabbit", "rabbitmq", "kafka", "zookeeper", "queue",
  "git", "gitlab", "github", "bitbucket", "svn", "jenkins", "ci", "cd", "build", "artifact",
  "nexus", "registry", "harbor", "docker", "k8s", "kube", "cluster", "node1", "node2", "node",
  "srv", "server", "host", "web", "web1", "web2", "web3", "front", "backend", "worker",
  "ns1", "ns2", "ns3", "dns", "dns1", "dns2", "dhcp", "whois",
  "monitor", "monitoring", "status", "grafana", "kibana", "prometheus", "nagios", "zabbix",
  "sentry", "logs", "log", "syslog", "metrics", "stats", "analytics", "metric", "health",
  "crm", "erp", "hr", "rh", "billing", "pay", "payment", "payments", "invoice", "finance",
  "shop", "store", "cart", "checkout", "catalog", "order", "orders",
  "docs", "doc", "documentation", "wiki", "confluence", "help", "support", "helpdesk", "ticket",
  "jira", "redmine", "tracker", "glpi", "otrs", "itsm",
  "blog", "news", "forum", "community", "chat", "mattermost", "rocketchat", "meet", "conf",
  "conference", "webinar", "stream", "video", "vod", "tv", "radio", "press",
  "jobs", "career", "careers", "recruit", "recrutement", "learn", "training", "lms", "moodle",
  "course", "ecole", "etudiant", "eleve", "parent", "club", "biblio", "library",
  "ldap", "ad", "adfs", "kerberos", "radius", "saml", "oauth", "keycloak",
  "intranet", "extranet", "internal", "corporate", "about", "team", "partner", "partners",
  "invest", "ir", "ads", "adserver", "affiliate", "reseller", "contact", "info",
  "cloud", "aws", "azure", "gcp", "s3", "minio", "storage", "nas", "san", "bucket",
  "vm", "esxi", "vcenter", "proxmox", "vdi", "citrix", "rdp", "terminal", "ts",
  "vault", "consul", "nomad", "terraform", "ansible", "salt", "puppet", "chef",
  "sonar", "sonarqube", "sso2", "iam", "identity", "token", "keys", "secrets",
];

const HTTPS_PORTS = [443, 8443, 4443, 9443];
const HTTP_PORTS = [80, 8080, 8000, 8888, 3000, 5000, 8081, 9090];

const SENSITIVE_PATHS = [
  { path: "robots.txt", critical: false, label: "robots.txt" },
  { path: "sitemap.xml", critical: false, label: "sitemap.xml" },
  { path: ".well-known/security.txt", critical: false, label: "security.txt" },
  { path: ".env", critical: true, label: ".env (configuration)" },
  { path: ".git/HEAD", critical: true, label: ".git exposé" },
  { path: ".svn/entries", critical: true, label: ".svn exposé" },
  { path: ".DS_Store", critical: true, label: ".DS_Store" },
  { path: ".htaccess", critical: true, label: ".htaccess" },
  { path: "web.config", critical: true, label: "web.config" },
  { path: "backup.zip", critical: true, label: "backup.zip" },
  { path: "backup.sql", critical: true, label: "backup.sql" },
  { path: "dump.sql", critical: true, label: "dump.sql" },
  { path: "db.sql", critical: true, label: "db.sql" },
  { path: "database.sql", critical: true, label: "database.sql" },
  { path: "composer.json", critical: true, label: "composer.json" },
  { path: "package.json", critical: false, label: "package.json" },
  { path: "config.php", critical: true, label: "config.php" },
  { path: "configuration.php", critical: true, label: "configuration.php" },
  { path: "phpinfo.php", critical: true, label: "phpinfo.php" },
  { path: "info.php", critical: true, label: "info.php" },
  { path: "admin/", critical: false, label: "/admin/" },
  { path: "administrator/", critical: false, label: "/administrator/" },
  { path: "wp-login.php", critical: false, label: "WordPress (wp-login.php)" },
  { path: "wp-admin/", critical: false, label: "WordPress (wp-admin/)" },
  { path: "phpmyadmin/", critical: true, label: "phpMyAdmin" },
  { path: "server-status", critical: true, label: "Apache server-status" },
  { path: "actuator/health", critical: false, label: "Spring Actuator" },
  { path: "swagger.json", critical: false, label: "swagger.json" },
  { path: "openapi.json", critical: false, label: "openapi.json" },
  { path: "api-docs", critical: false, label: "api-docs" },
  { path: "graphql", critical: false, label: "endpoint GraphQL" },
  { path: "manager/html", critical: true, label: "Tomcat Manager" },
];

const state = {
  target: null,
  subdomains: [],
  ports: [],
  http: null,
  paths: [],
};

/* ---------- Utilitaires ---------- */

function $(id) { return document.getElementById(id); }

function log(msg, cls) {
  const line = document.createElement("div");
  if (cls) line.className = cls;
  line.textContent = `[${new Date().toLocaleTimeString("fr-FR")}] ${msg}`;
  $("log").appendChild(line);
  $("log").scrollTop = $("log").scrollHeight;
}

function sanitizeTarget(raw) {
  let t = (raw || "").trim().toLowerCase();
  t = t.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  t = t.replace(/[^a-z0-9.\-]/g, "");
  const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(t) && t.split(".").every((o) => +o >= 0 && +o <= 255);
  const domain = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(t) && t.length <= 253;
  return ipv4 || domain ? t : null;
}

async function fetchTimeout(url, { timeout = 6000, mode = "cors" } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const started = performance.now();
  try {
    const res = await fetch(url, { mode, signal: ctrl.signal, redirect: "follow" });
    return { ok: true, ms: Math.round(performance.now() - started), res };
  } catch (e) {
    return { ok: false, ms: Math.round(performance.now() - started), error: e };
  } finally {
    clearTimeout(timer);
  }
}

async function proxyText(url, timeout = 12000) {
  const proxied = "https://api.allorigins.win/raw?url=" + encodeURIComponent(url);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(proxied, { signal: ctrl.signal });
    if (!res.ok) return { status: res.status, text: null };
    return { status: res.status, text: await res.text() };
  } catch (e) {
    return { status: 0, text: null, error: e };
  } finally {
    clearTimeout(timer);
  }
}

async function proxyGetInfo(url, timeout = 12000) {
  const proxied = "https://api.allorigins.win/get?url=" + encodeURIComponent(url);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(proxied, { signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.status ? data.status : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Module 1 : énumération DNS de sous-domaines ---------- */

async function dohResolve(name) {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=A`, { signal: AbortSignal.timeout(6000) });
    const data = await r.json();
    const answers = (data.Answer || []).filter((a) => a.type === 1 || a.type === 5);
    if (!answers.length) return null;
    const ips = answers.filter((a) => a.type === 1).map((a) => a.data);
    const cnames = answers.filter((a) => a.type === 5).map((a) => a.data);
    return { ips, cnames };
  } catch {
    return null;
  }
}

async function runSubdomainScan(target) {
  log(`Énumération DNS : ${SUBDOMAIN_WORDLIST.length} noms candidats sur ${target} (via résolveurs DoH)…`);
  const results = await mapLimit(SUBDOMAIN_WORDLIST, 10, async (sub) => {
    const r = await dohResolve(`${sub}.${target}`);
    return r ? { host: `${sub}.${target}`, ips: r.ips, cnames: r.cnames } : null;
  });
  const found = results.filter(Boolean);
  log(`Énumération DNS : ${found.length} sous-domaine(s) résolu(s).`, found.length ? "ok" : "warn");
  return found;
}

/* ---------- Module 2 : détection de ports web ---------- */

async function runPortScan(host) {
  const results = [];
  log(`Détection de ports web sur ${host} (${HTTPS_PORTS.length + HTTP_PORTS.length} ports courants)…`);

  await Promise.all(HTTPS_PORTS.map(async (port) => {
    const r = await fetchTimeout(`https://${host}:${port}/`, { timeout: 5000, mode: "no-cors" });
    results.push({
      port,
      scheme: "https",
      open: r.ok,
      confidence: r.ok ? "confirmé (réponse TLS/HTTP reçue)" : "fermé ou filtré",
      ms: r.ms,
    });
  }));

  await mapLimit(HTTP_PORTS, 3, async (port) => {
    const info = await proxyGetInfo(`http://${host}:${port}/`, 10000);
    const open = !!(info && info.http_code && info.http_code !== 0);
    results.push({
      port,
      scheme: "http",
      open,
      confidence: open ? `confirmé (code HTTP ${info.http_code} via proxy)` : "fermé ou filtré",
      ms: info && info.response_time ? Math.round(info.response_time) : null,
    });
  });

  results.sort((a, b) => (b.open - a.open) || (a.port - b.port));
  const openCount = results.filter((r) => r.open).length;
  log(`Ports web : ${openCount} port(s) ouvert(s) détecté(s).`, openCount ? "ok" : "warn");
  return results;
}

/* ---------- Module 3 : sonde HTTP & empreinte technique ---------- */

const TECH_SIGNATURES = [
  { name: "WordPress", test: (h) => /wp-content|wp-includes|wp-json/i.test(h) },
  { name: "Drupal", test: (h) => /drupal|sites\/default/i.test(h) },
  { name: "Joomla", test: (h) => /joomla/i.test(h) },
  { name: "Next.js", test: (h) => /__NEXT_DATA__|\/_next\//i.test(h) },
  { name: "Nuxt", test: (h) => /__NUXT__/i.test(h) },
  { name: "React", test: (h) => /data-reactroot|react(-dom)?(\.production)?\.min\.js|_reactListening/i.test(h) },
  { name: "Vue.js", test: (h) => /data-v-[0-9a-f]{8}|vue(\.runtime)?(\.min)?\.js/i.test(h) },
  { name: "Angular", test: (h) => /ng-version|angular(\.min)?\.js/i.test(h) },
  { name: "jQuery", test: (h) => /jquery/i.test(h) },
  { name: "Bootstrap", test: (h) => /bootstrap(\.min)?\.(css|js)/i.test(h) },
  { name: "Tailwind CSS", test: (h) => /tailwind/i.test(h) },
  { name: "Shopify", test: (h) => /cdn\.shopify\.com|Shopify\.theme/i.test(h) },
  { name: "Wix", test: (h) => /static\.wixstatic\.com|wix\.com/i.test(h) },
  { name: "Squarespace", test: (h) => /squarespace/i.test(h) },
  { name: "Cloudflare", test: (h) => /\/cdn-cgi\//i.test(h) },
  { name: "Google Analytics / GTM", test: (h) => /googletagmanager\.com|google-analytics\.com/i.test(h) },
  { name: "Matomo", test: (h) => /matomo|piwik/i.test(h) },
  { name: "Font Awesome", test: (h) => /font-?awesome/i.test(h) },
];

async function runHttpProbe(target) {
  log(`Sonde HTTP sur https://${target} et http://${target} (via proxy public)…`);

  const [httpsInfo, httpInfo] = await Promise.all([
    proxyGetInfo(`https://${target}/`),
    proxyGetInfo(`http://${target}/`),
  ]);

  const home = await proxyText(`https://${target}/`);
  const html = home.text || "";
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || null;
  const generator = (html.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)/i) || [])[1] || null;
  const techs = TECH_SIGNATURES.filter((t) => t.test(html)).map((t) => t.name);
  const forms = (html.match(/<form\b/gi) || []).length;
  const links = (html.match(/<a\b/gi) || []).length;

  const result = {
    https: httpsInfo ? { code: httpsInfo.http_code, type: httpsInfo.content_type, ms: httpsInfo.response_time ? Math.round(httpsInfo.response_time) : null } : null,
    http: httpInfo ? { code: httpInfo.http_code } : null,
    httpsRedirectsFromHttp: !!(httpInfo && httpInfo.http_code >= 200 && httpInfo.http_code < 400 && httpsInfo && httpsInfo.http_code >= 200 && httpsInfo.http_code < 400),
    title,
    generator,
    techs,
    forms,
    links,
    homeBytes: html.length,
    reachable: !!(home.text && home.text.length),
  };
  log(result.reachable ? `Sonde HTTP : page d'accueil récupérée (${html.length} octets).` : "Sonde HTTP : page d'accueil inaccessible.", result.reachable ? "ok" : "warn");
  return result;
}

/* ---------- Module 4 : fichiers & chemins sensibles ---------- */

async function runSensitivePaths(target) {
  log(`Recherche de ${SENSITIVE_PATHS.length} fichiers/chemins sensibles (via proxy public)…`);
  const results = await mapLimit(SENSITIVE_PATHS, 4, async (item) => {
    const url = `https://${target}/${item.path}`;
    const r = await proxyText(url, 10000);
    const status = r.status;
    let verdict;
    if (status >= 200 && status < 300 && r.text && r.text.length > 0) verdict = "présent";
    else if (status >= 300 && status < 400) verdict = "redirection";
    else if (status === 401 || status === 403) verdict = "protégé";
    else verdict = "absent";
    return { ...item, url, status, verdict, size: r.text ? r.text.length : 0 };
  });
  const present = results.filter((r) => r.verdict !== "absent");
  log(`Chemins sensibles : ${present.length} élément(s) non absent(s).`, present.length ? "warn" : "ok");
  return results;
}

/* ---------- Rendu ---------- */

function showPanel(id) { $(id).classList.remove("hidden"); }

function badgeFor(verdict) {
  if (verdict === "présent") return "bad";
  if (verdict === "protégé" || verdict === "redirection") return "warn";
  return "info";
}

function renderSummary() {
  const s = state;
  const critical = s.paths.filter((p) => p.critical && p.verdict === "présent").length;
  const cards = [
    { lbl: "Sous-domaines résolus", num: s.subdomains.length },
    { lbl: "Ports web ouverts", num: s.ports.filter((p) => p.open).length },
    { lbl: "Technologies détectées", num: s.http ? s.http.techs.length : 0 },
    { lbl: "Fichiers sensibles", num: s.paths.filter((p) => p.verdict === "présent").length },
    { lbl: "Critiques exposés", num: critical },
  ];
  $("summary-cards").innerHTML = cards
    .map((c) => `<div class="card"><div class="num">${c.num}</div><div class="lbl">${esc(c.lbl)}</div></div>`)
    .join("");
  showPanel("summary-panel");
}

function renderSubs(subs) {
  $("dns-content").innerHTML = subs.length
    ? `<p>${subs.length} sous-domaine(s) résolu(s) par énumération active (wordlist de ${SUBDOMAIN_WORDLIST.length} noms).</p>
       <table><thead><tr><th>Sous-domaine</th><th>IP (A)</th><th>CNAME</th></tr></thead><tbody>
       ${subs.map((s) => `<tr><td class="mono">${esc(s.host)}</td><td class="mono">${esc(s.ips.join(", ") || "—")}</td><td class="mono">${esc(s.cnames.join(", ") || "—")}</td></tr>`).join("")}
       </tbody></table>`
    : "<p>Aucun sous-domaine de la wordlist ne se résout pour cette cible.</p>";
  showPanel("dns-panel");
}

function renderPorts(ports) {
  $("ports-content").innerHTML = `
    <p>Détection via requêtes directes (HTTPS) et proxys publics (HTTP). Un navigateur ne peut pas faire de scan TCP complet (SYN) : seuls les ports <em>web</em> sont testés de façon fiable — pour un scan complet, utilisez nmap depuis une machine autorisée.</p>
    <table><thead><tr><th>Port</th><th>Schéma</th><th>État</th><th>Détail</th></tr></thead><tbody>
    ${ports.map((p) => `<tr><td class="mono">${p.port}</td><td class="mono">${esc(p.scheme)}</td>
      <td><span class="badge ${p.open ? "bad" : "info"}">${p.open ? "OUVERT" : "fermé/filtré"}</span></td>
      <td>${esc(p.confidence)}${p.ms ? ` · ${p.ms} ms` : ""}</td></tr>`).join("")}
    </tbody></table>`;
  showPanel("ports-panel");
}

function renderHttp(h) {
  if (!h) { $("http-content").innerHTML = "<p>Sonde HTTP indisponible.</p>"; showPanel("http-panel"); return; }
  const rows = [
    ["Titre de la page", h.title || "—"],
    ["Meta generator", h.generator || "—"],
    ["HTTPS", h.https ? `code ${h.https.code}${h.https.type ? ` · ${h.https.type}` : ""}` : "inaccessible"],
    ["HTTP", h.http ? `code ${h.http.code}` : "inaccessible"],
    ["Redirection HTTP → HTTPS", h.httpsRedirectsFromHttp ? "oui (bonne pratique)" : "non détectée"],
    ["Formulaires / liens", `${h.forms} formulaire(s) · ${h.links} lien(s)`],
    ["Taille de la page d'accueil", `${h.homeBytes} octets`],
  ];
  $("http-content").innerHTML = `
    <table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td class="mono">${esc(v)}</td></tr>`).join("")}</table>
    <h3 style="margin:1rem 0 .4rem">Technologies détectées</h3>
    ${h.techs.length ? h.techs.map((t) => `<span class="badge info">${esc(t)}</span>`).join(" ") : "<p>Aucune signature connue dans le HTML (page peut-être minifiée, opaque ou en JS pur).</p>"}`;
  showPanel("http-panel");
}

function renderPaths(paths) {
  const order = { "présent": 0, "protégé": 1, "redirection": 2, "absent": 3 };
  const sorted = [...paths].sort((a, b) => order[a.verdict] - order[b.verdict] || (b.critical - a.critical));
  $("paths-content").innerHTML = `
    <table><thead><tr><th>Chemin</th><th>État</th><th>Code</th><th>Taille</th><th>URL</th></tr></thead><tbody>
    ${sorted.map((p) => `<tr>
      <td>${p.critical && p.verdict === "présent" ? '<span class="badge bad">CRITIQUE</span> ' : ""}${esc(p.label)}</td>
      <td><span class="badge ${badgeFor(p.verdict)}">${esc(p.verdict)}</span></td>
      <td class="mono">${p.status || "—"}</td>
      <td class="mono">${p.size || "—"}</td>
      <td class="mono"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.path)}</a></td>
    </tr>`).join("")}
    </tbody></table>`;
  showPanel("paths-panel");
}

/* ---------- Export ---------- */

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function exportJson() {
  const out = { tool: "RECON-ACTIVE", generatedAt: new Date().toISOString(), target: state.target, results: state };
  download(`recon-active_${state.target}.json`, JSON.stringify(out, null, 2), "application/json");
}

function exportMarkdown() {
  const t = state.target;
  const lines = [];
  lines.push(`# Rapport RECON-ACTIVE — ${t}`, "", `Généré le ${new Date().toLocaleString("fr-FR")} (reconnaissance ACTIVE — requêtes directes).`, "");
  lines.push(`## Sous-domaines résolus (${state.subdomains.length})`, "");
  state.subdomains.forEach((s) => lines.push(`- \`${s.host}\` → ${s.ips.join(", ")}${s.cnames.length ? ` (CNAME : ${s.cnames.join(", ")})` : ""}`));
  lines.push("", `## Ports web`, "");
  state.ports.filter((p) => p.open).forEach((p) => lines.push(`- **${p.port}/${p.scheme}** — ouvert (${p.confidence})`));
  if (state.http) {
    lines.push("", `## Sonde HTTP`, "", `- Titre : ${state.http.title || "—"}`, `- Generator : ${state.http.generator || "—"}`,
      `- Technologies : ${state.http.techs.join(", ") || "aucune détectée"}`,
      `- Redirection HTTP→HTTPS : ${state.http.httpsRedirectsFromHttp ? "oui" : "non détectée"}`);
  }
  lines.push("", `## Fichiers & chemins sensibles`, "");
  state.paths.filter((p) => p.verdict !== "absent").forEach((p) =>
    lines.push(`- ${p.verdict === "présent" && p.critical ? "🔴" : "🟠"} **${p.label}** — ${p.verdict} (code ${p.status}) — \`${p.path}\``));
  lines.push("", "---", "_Rappel : scan réalisé sous responsabilité du vérificateur — autorisation requise._");
  download(`recon-active_${t}.md`, lines.join("\n"), "text/markdown");
}

/* ---------- Orchestration ---------- */

async function runRecon(target) {
  state.target = target;
  ["progress-panel", "summary-panel", "dns-panel", "ports-panel", "http-panel", "paths-panel", "export-panel"].forEach((id) => $(id).classList.add("hidden"));
  $("log").innerHTML = "";
  showPanel("progress-panel");

  log(`Reconnaissance ACTIVE démarrée sur ${target}`, "ok");
  log("Les requêtes seront envoyées directement à la cible (ou via proxys publics).", "warn");

  state.subdomains = await runSubdomainScan(target);
  renderSubs(state.subdomains);
  renderSummary();

  const primaryHost = state.subdomains.length ? state.subdomains[0].host : target;
  state.ports = await runPortScan(target);
  renderPorts(state.ports);
  renderSummary();

  state.http = await runHttpProbe(target);
  renderHttp(state.http);

  state.paths = await runSensitivePaths(target);
  renderPaths(state.paths);

  renderSummary();
  showPanel("export-panel");
  log("Reconnaissance active terminée. Rapport exportable en bas de page.", "ok");
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  $("legal-ok").addEventListener("change", (e) => { $("run-btn").disabled = !e.target.checked; });
  $("recon-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("run-btn");
    const target = sanitizeTarget($("target-input").value);
    if (!target || !$("legal-ok").checked) { $("target-input").focus(); return; }
    btn.disabled = true;
    btn.textContent = "Scan en cours…";
    try {
      await runRecon(target);
    } finally {
      btn.disabled = false;
      btn.textContent = "Lancer la reconnaissance active";
    }
  });
  $("export-json").addEventListener("click", () => state.target && exportJson());
  $("export-md").addEventListener("click", () => state.target && exportMarkdown());
});
