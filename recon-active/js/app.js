"use strict";

/* ============================================================
   RECON-ACTIVE — Reconnaissance active de domaine (édition max)
   Cette outil contacte DIRECTEMENT la cible (ou via des proxys
   publics quand le navigateur ne le permet pas).
   À n'utiliser que sur des systèmes autorisés.
   ============================================================ */

const SUBDOMAIN_WORDLIST = [
  "www", "www2", "www3", "www4", "mail", "mail2", "mail3", "webmail", "smtp", "smtp2", "pop", "pop3", "imap", "imap2",
  "exchange", "owa", "autodiscover", "relay", "mx", "mx1", "mx2", "newsletter", "lists", "email", "mailer",
  "ftp", "ftp2", "sftp", "ssh", "remote", "vpn", "vpn2", "gw", "gateway", "proxy", "lb", "cdn", "cdn2", "cdn1",
  "static", "static2", "media", "img", "images", "image", "assets", "asset", "files", "file", "download", "downloads",
  "uploads", "upload", "attach", "attachment", "video", "videos", "audio",
  "admin", "admin2", "admin1", "administrator", "portal", "portail", "cpanel", "plesk", "whm", "panel", "manage",
  "manager", "management", "cms", "console", "control",
  "dashboard", "dash", "my", "account", "accounts", "auth", "auth2", "sso", "sso2", "login", "signin", "secure",
  "secure2", "id", "identity", "keycloak", "iam", "oauth", "saml", "adfs", "ldap",
  "api", "api2", "api1", "apis", "rest", "restapi", "graphql", "soap", "ws", "wss", "socket", "websocket",
  "webhook", "webhooks", "gateway2", "edge", "bff", "micro", "svc", "service", "services",
  "app", "app2", "app1", "application", "mobile", "mobileapi", "m", "touch", "client", "clients", "espace", "pro",
  "dev", "develop", "development", "test", "test2", "test1", "testing", "qa", "uat", "staging", "stage", "stg",
  "preprod", "preproduction", "pre", "beta", "alpha", "demo", "demo2", "sandbox", "poc", "release", "rc",
  "canary", "old", "new", "backup", "backups", "bak", "archive", "legacy", "temp", "tmp", "dev1", "dev2",
  "prod", "production", "live", "www-prod", "v1", "v2", "v3",
  "db", "db1", "db2", "mysql", "mariadb", "postgres", "postgresql", "pg", "mongo", "mongodb", "redis", "cache",
  "memcache", "memcached", "elastic", "elasticsearch", "es", "es1", "solr", "search", "index",
  "mq", "rabbit", "rabbitmq", "kafka", "zookeeper", "queue", "queues", "bus", "event",
  "git", "gitlab", "gitea", "github", "bitbucket", "svn", "hg", "jenkins", "ci", "cd", "build", "builds",
  "artifact", "artifactory", "nexus", "registry", "harbor", "quay", "docker", "k8s", "kube", "kubernetes",
  "cluster", "node", "node1", "node2", "node3", "nomad", "swarm",
  "srv", "server", "server1", "server2", "host", "web", "web1", "web2", "web3", "web4", "front", "frontend",
  "back", "backend", "worker", "workers", "cron", "job", "jobs", "queue2",
  "ns1", "ns2", "ns3", "ns4", "dns", "dns1", "dns2", "dns3", "dhcp", "whois", "ns", "resolver",
  "monitor", "monitoring", "status", "statuspage", "uptime", "grafana", "kibana", "prometheus", "nagios",
  "zabbix", "icinga", "sentry", "logs", "log", "syslog", "logstash", "fluentd", "metrics", "stats", "stat",
  "analytics", "metric", "health", "ping", "trace", "jaeger", "zipkin", "otel",
  "crm", "erp", "hr", "rh", "billing", "pay", "payment", "payments", "invoice", "invoices", "finance",
  "accounting", "compta", "facture", "budget", "purchase", "achat",
  "shop", "shop2", "store", "cart", "checkout", "catalog", "order", "orders", "products", "product", "stock",
  "docs", "doc", "documentation", "wiki", "confluence", "help", "support", "helpdesk", "helpcenter", "ticket",
  "tickets", "faq", "jira", "redmine", "tracker", "glpi", "otrs", "itsm", "freshdesk", "zendesk",
  "blog", "news", "press", "forum", "community", "chat", "mattermost", "rocketchat", "matrix", "slack", "teams",
  "meet", "visio", "conf", "conference", "webinar", "stream", "live", "vod", "tv", "radio", "podcast",
  "jobs", "job", "career", "careers", "recruit", "recrutement", "talent", "learn", "learning", "training",
  "formation", "lms", "moodle", "canvas", "course", "courses", "ecole", "etudiant", "etudiants", "eleve",
  "eleves", "parent", "parents", "club", "biblio", "library", "opac", "scolarite",
  "radius", "kerberos", "token", "keys", "secrets", "vault", "consul",
  "intranet", "intranet2", "extranet", "internal", "intra", "corporate", "about", "team", "partner",
  "partners", "partenaire", "invest", "ir", "ads", "adserver", "affiliate", "reseller", "revendeur",
  "contact", "info", "infos", "staff", "rh2",
  "cloud", "aws", "azure", "gcp", "s3", "minio", "storage", "nas", "san", "bucket", "buckets", "drive",
  "share", "sharefile", "nextcloud", "owncloud", "seafile", "dropbox", "collab", "collabora",
  "vm", "esxi", "vcenter", "proxmox", "pve", "vdi", "citrix", "rdp", "terminal", "ts", "hyperv", "xen",
  "terraform", "ansible", "salt", "puppet", "chef", "rundeck", "awx", "sonar", "sonarqube", "fortify",
  "waf", "firewall", "fw", "ids", "ips", "siem", "soc", "antispam", "spam", "filter", "mxfilter",
  "mailing", "mailgun", "sendgrid", "mailchimp", "campaign", "smtp3",
  "m", "mobile2", "wap", "smart", "iot", "mqtt", "things", "sensors",
];

const HTTPS_PORTS = [
  { port: 443, service: "HTTPS" },
  { port: 8443, service: "HTTPS alternatif (Tomcat, Plesk…)" },
  { port: 4443, service: "HTTPS alternatif" },
  { port: 9443, service: "HTTPS alternatif (vSphere…)" },
];

const HTTP_PORTS = [
  { port: 80, service: "HTTP" },
  { port: 81, service: "HTTP alternatif" },
  { port: 591, service: "FileMaker" },
  { port: 3000, service: "Node.js / Next dev" },
  { port: 5000, service: "Flask / ASP.NET dev" },
  { port: 5001, service: "Flask alternatif" },
  { port: 7001, service: "WebLogic" },
  { port: 8000, service: "Django / http.server" },
  { port: 8008, service: "HTTP alternatif" },
  { port: 8080, service: "Tomcat / proxy HTTP" },
  { port: 8081, service: "HTTP alternatif" },
  { port: 8088, service: "HTTP alternatif" },
  { port: 8090, service: "HTTP alternatif" },
  { port: 8888, service: "Jupyter / HTTP alt" },
  { port: 9000, service: "Portainer / PHP-FPM" },
  { port: 9080, service: "HTTP alternatif" },
  { port: 9090, service: "Prometheus / Jenkins alt" },
  { port: 10000, service: "Webmin" },
];

const SENSITIVE_PATHS = [
  { path: "robots.txt", critical: false, label: "robots.txt" },
  { path: "sitemap.xml", critical: false, label: "sitemap.xml" },
  { path: "sitemap_index.xml", critical: false, label: "sitemap_index.xml" },
  { path: ".well-known/security.txt", critical: false, label: "security.txt" },
  { path: "humans.txt", critical: false, label: "humans.txt" },
  { path: "ads.txt", critical: false, label: "ads.txt" },
  { path: "app-ads.txt", critical: false, label: "app-ads.txt" },
  { path: ".env", critical: true, label: ".env (configuration)" },
  { path: ".env.local", critical: true, label: ".env.local" },
  { path: ".env.production", critical: true, label: ".env.production" },
  { path: ".git/HEAD", critical: true, label: ".git exposé" },
  { path: ".git/config", critical: true, label: ".git/config" },
  { path: ".svn/entries", critical: true, label: ".svn exposé" },
  { path: ".hg/requires", critical: true, label: ".hg exposé" },
  { path: ".DS_Store", critical: true, label: ".DS_Store" },
  { path: ".htaccess", critical: true, label: ".htaccess" },
  { path: ".htpasswd", critical: true, label: ".htpasswd (mots de passe)" },
  { path: "web.config", critical: true, label: "web.config" },
  { path: "backup.zip", critical: true, label: "backup.zip" },
  { path: "backup.tar.gz", critical: true, label: "backup.tar.gz" },
  { path: "backup.sql", critical: true, label: "backup.sql" },
  { path: "dump.sql", critical: true, label: "dump.sql" },
  { path: "db.sql", critical: true, label: "db.sql" },
  { path: "database.sql", critical: true, label: "database.sql" },
  { path: "site.tar.gz", critical: true, label: "site.tar.gz" },
  { path: "composer.json", critical: true, label: "composer.json" },
  { path: "composer.lock", critical: true, label: "composer.lock" },
  { path: "package.json", critical: false, label: "package.json" },
  { path: "config.php", critical: true, label: "config.php" },
  { path: "configuration.php", critical: true, label: "configuration.php" },
  { path: "wp-config.php.bak", critical: true, label: "wp-config.php.bak" },
  { path: "phpinfo.php", critical: true, label: "phpinfo.php" },
  { path: "info.php", critical: true, label: "info.php" },
  { path: "test.php", critical: true, label: "test.php" },
  { path: "admin/", critical: false, label: "/admin/" },
  { path: "admin.php", critical: false, label: "/admin.php" },
  { path: "administrator/", critical: false, label: "/administrator/" },
  { path: "wp-login.php", critical: false, label: "WordPress (wp-login.php)" },
  { path: "wp-admin/", critical: false, label: "WordPress (wp-admin/)" },
  { path: "wp-json/wp/v2/users", critical: true, label: "WordPress : users exposés (API REST)" },
  { path: "phpmyadmin/", critical: true, label: "phpMyAdmin" },
  { path: "pma/", critical: true, label: "phpMyAdmin (/pma/)" },
  { path: "server-status", critical: true, label: "Apache server-status" },
  { path: "server-info", critical: true, label: "Apache server-info" },
  { path: "actuator", critical: true, label: "Spring Boot Actuator" },
  { path: "actuator/env", critical: true, label: "Spring Actuator /env" },
  { path: "actuator/heapdump", critical: true, label: "Spring Actuator /heapdump" },
  { path: "debug/vars", critical: true, label: "Go pprof /debug/vars" },
  { path: "swagger.json", critical: false, label: "swagger.json" },
  { path: "swagger-ui/", critical: false, label: "swagger-ui/" },
  { path: "openapi.json", critical: false, label: "openapi.json" },
  { path: "api-docs", critical: false, label: "api-docs" },
  { path: "graphql", critical: false, label: "endpoint GraphQL" },
  { path: "graphiql", critical: false, label: "GraphiQL (IDE)" },
  { path: "manager/html", critical: true, label: "Tomcat Manager" },
  { path: "solr/", critical: true, label: "Apache Solr" },
  { path: "jenkins/", critical: false, label: "Jenkins" },
  { path: ".aws/credentials", critical: true, label: ".aws/credentials" },
  { path: ".npmrc", critical: true, label: ".npmrc (tokens)" },
  { path: "id_rsa", critical: true, label: "clé privée id_rsa" },
  { path: ".well-known/apple-app-site-association", critical: false, label: "apple-app-site-association" },
  { path: "elmah.axd", critical: true, label: "ELMAH (logs d'erreurs)" },
  { path: "trace.axd", critical: true, label: "ASP.NET trace.axd" },
];

const TAKEOVER_SIGNATURES = [
  { suffix: "github.io", service: "GitHub Pages" },
  { suffix: "gitlab.io", service: "GitLab Pages" },
  { suffix: "bitbucket.io", service: "Bitbucket Pages" },
  { suffix: "herokuapp.com", service: "Heroku" },
  { suffix: "azurewebsites.net", service: "Azure Web Apps" },
  { suffix: "cloudapp.azure.com", service: "Azure" },
  { suffix: "azureedge.net", service: "Azure CDN" },
  { suffix: "s3.amazonaws.com", service: "AWS S3" },
  { suffix: "s3-website", service: "AWS S3 (website)" },
  { suffix: "amazonaws.com", service: "AWS (ELB/S3)" },
  { suffix: "cloudfront.net", service: "AWS CloudFront" },
  { suffix: "fastly.net", service: "Fastly" },
  { suffix: "netlify.app", service: "Netlify" },
  { suffix: "vercel.app", service: "Vercel" },
  { suffix: "surge.sh", service: "Surge.sh" },
  { suffix: "ghost.io", service: "Ghost" },
  { suffix: "tumblr.com", service: "Tumblr" },
  { suffix: "myshopify.com", service: "Shopify" },
  { suffix: "zendesk.com", service: "Zendesk" },
  { suffix: "readme.io", service: "Readme.io" },
  { suffix: "helpjuice.com", service: "HelpJuice" },
  { suffix: "helpscout.net", service: "HelpScout" },
  { suffix: "uservoice.com", service: "UserVoice" },
  { suffix: "statuspage.io", service: "StatusPage" },
  { suffix: "cargocollective.com", service: "Cargo" },
  { suffix: "pantheonsite.io", service: "Pantheon" },
  { suffix: "webflow.io", service: "Webflow" },
  { suffix: "firebaseapp.com", service: "Firebase" },
  { suffix: "web.app", service: "Firebase" },
  { suffix: "gridserver.com", service: "Media Temple" },
];

const TECH_SIGNATURES = [
  { name: "WordPress", test: (h) => /wp-content|wp-includes|wp-json/i.test(h) },
  { name: "Drupal", test: (h) => /drupal|sites\/default/i.test(h) },
  { name: "Joomla", test: (h) => /joomla/i.test(h) },
  { name: "Next.js", test: (h) => /__NEXT_DATA__|\/_next\//i.test(h) },
  { name: "Nuxt", test: (h) => /__NUXT__/i.test(h) },
  { name: "React", test: (h) => /data-reactroot|react(-dom)?(\.production)?(\.min)?\.js|_reactListening/i.test(h) },
  { name: "Vue.js", test: (h) => /data-v-[0-9a-f]{8}|vue(\.runtime)?(\.min)?\.js/i.test(h) },
  { name: "Angular", test: (h) => /ng-version|angular(\.min)?\.js/i.test(h) },
  { name: "Svelte", test: (h) => /svelte-[0-9a-z]{6}/i.test(h) },
  { name: "jQuery", test: (h) => /jquery/i.test(h) },
  { name: "Bootstrap", test: (h) => /bootstrap(\.min)?\.(css|js)/i.test(h) },
  { name: "Tailwind CSS", test: (h) => /tailwind/i.test(h) },
  { name: "Shopify", test: (h) => /cdn\.shopify\.com|Shopify\.theme/i.test(h) },
  { name: "Wix", test: (h) => /static\.wixstatic\.com|wix\.com/i.test(h) },
  { name: "Squarespace", test: (h) => /squarespace/i.test(h) },
  { name: "Webflow", test: (h) => /webflow/i.test(h) },
  { name: "Cloudflare", test: (h) => /\/cdn-cgi\//i.test(h) },
  { name: "Google Analytics / GTM", test: (h) => /googletagmanager\.com|google-analytics\.com/i.test(h) },
  { name: "Matomo / Piwik", test: (h) => /matomo|piwik/i.test(h) },
  { name: "Plausible", test: (h) => /plausible\.io/i.test(h) },
  { name: "Hotjar", test: (h) => /hotjar/i.test(h) },
  { name: "Font Awesome", test: (h) => /font-?awesome/i.test(h) },
  { name: "Google Fonts", test: (h) => /fonts\.(googleapis|gstatic)\.com/i.test(h) },
  { name: "reCAPTCHA", test: (h) => /recaptcha/i.test(h) },
  { name: "hCaptcha", test: (h) => /hcaptcha/i.test(h) },
  { name: "Stripe", test: (h) => /js\.stripe\.com/i.test(h) },
  { name: "PayPal", test: (h) => /paypal(?:objects)?\.com/i.test(h) },
  { name: "Intercom", test: (h) => /intercom/i.test(h) },
  { name: "Crisp", test: (h) => /crisp\.chat/i.test(h) },
  { name: "Tawk.to", test: (h) => /tawk\.to/i.test(h) },
];

const SECURITY_HEADERS = [
  { header: "strict-transport-security", label: "HSTS" },
  { header: "content-security-policy", label: "Content-Security-Policy" },
  { header: "x-frame-options", label: "X-Frame-Options" },
  { header: "x-content-type-options", label: "X-Content-Type-Options" },
  { header: "referrer-policy", label: "Referrer-Policy" },
  { header: "permissions-policy", label: "Permissions-Policy" },
];

const state = {
  target: null,
  wildcard: null,
  subdomains: [],
  takeover: [],
  ptr: [],
  ports: [],
  http: null,
  headers: null,
  cors: [],
  paths: [],
  intel: null,
  score: null,
};

const run = { stopped: false };

/* ---------- Utilitaires ---------- */

function $(id) { return document.getElementById(id); }

function log(msg, cls) {
  const line = document.createElement("div");
  if (cls) line.className = cls;
  line.textContent = `[${new Date().toLocaleTimeString("fr-FR")}] ${msg}`;
  $("log").appendChild(line);
  $("log").scrollHeight && ($("log").scrollTop = $("log").scrollHeight);
}

function setProgress(done, total) {
  $("progress-bar").style.width = `${Math.round((done / total) * 100)}%`;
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
    while (next < items.length && !run.stopped) {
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

function uniqSorted(arr) { return [...new Set(arr)].sort(); }

/* ---------- Module 1 : DNS (énumération, wildcard, takeover, PTR) ---------- */

async function dohQuery(name, type) {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { signal: AbortSignal.timeout(6000) });
    const data = await r.json();
    return data.Answer || [];
  } catch {
    return [];
  }
}

function randLabel() {
  return "wld" + Math.random().toString(36).slice(2, 10);
}

async function runDnsScan(target, extraSubs) {
  log("Détection de wildcard DNS…");
  const [w1, w2] = await Promise.all([
    dohQuery(`${randLabel()}.${target}`, "A"),
    dohQuery(`${randLabel()}.${target}`, "A"),
  ]);
  const wildcardIps = uniqSorted([...(w1 || []), ...(w2 || [])].filter((a) => a.type === 1).map((a) => a.data));
  state.wildcard = wildcardIps.length ? wildcardIps : null;
  log(state.wildcard
    ? `⚠️ Wildcard détecté (*.cible → ${state.wildcard.join(", ")}) : les faux positifs seront filtrés.`
    : "Pas de wildcard DNS.", state.wildcard ? "warn" : "ok");

  const names = uniqSorted([...SUBDOMAIN_WORDLIST, ...extraSubs.map((s) => s.toLowerCase().trim()).filter(Boolean)]);
  log(`Énumération DNS : ${names.length} noms candidats sur ${target}…`);

  const results = await mapLimit(names, 12, async (sub) => {
    if (run.stopped) return null;
    const answers = await dohQuery(`${sub}.${target}`, "A");
    if (!answers.length) return null;
    const ips = uniqSorted(answers.filter((a) => a.type === 1).map((a) => a.data));
    const cnames = uniqSorted(answers.filter((a) => a.type === 5).map((a) => a.data));
    if (state.wildcard && ips.every((ip) => state.wildcard.includes(ip)) && !cnames.length) return null;
    return { host: `${sub}.${target}`, ips, cnames };
  });

  state.subdomains = results.filter(Boolean);
  log(`Énumération DNS : ${state.subdomains.length} sous-domaine(s) réel(s) résolu(s).`, state.subdomains.length ? "ok" : "warn");

  const takeoverCandidates = [];
  for (const s of state.subdomains) {
    if (s.cnames.length && !s.ips.length) {
      const chain = s.cnames.join(".");
      const sig = TAKEOVER_SIGNATURES.find((t) => chain.includes(t.suffix) || s.cnames.some((c) => c.endsWith(t.suffix)));
      if (sig) takeoverCandidates.push({ host: s.host, cname: s.cnames.join(" → "), service: sig.service });
    }
  }
  state.takeover = takeoverCandidates;
  log(`Takeover : ${state.takeover.length} candidat(s) au détournement détecté(s).`, state.takeover.length ? "err" : "ok");

  const allIps = uniqSorted(state.subdomains.flatMap((s) => s.ips)).slice(0, 20);
  log(`DNS inverse : interrogation PTR de ${allIps.length} IP(s)…`);
  const ptrResults = await mapLimit(allIps, 8, async (ip) => {
    const arpa = ip.split(".").reverse().join(".") + ".in-addr.arpa";
    const answers = await dohQuery(arpa, "PTR");
    const names = answers.filter((a) => a.type === 12).map((a) => a.data.replace(/\.$/, ""));
    return names.length ? { ip, ptr: names.join(", ") } : null;
  });
  state.ptr = ptrResults.filter(Boolean);
  log(`DNS inverse : ${state.ptr.length} PTR trouvé(s).`, "ok");
}

/* ---------- Module 2 : détection de ports web ---------- */

async function runPortScan(host) {
  const results = [];
  log(`Détection de ports web sur ${host} (${HTTPS_PORTS.length + HTTP_PORTS.length} ports)…`);

  await Promise.all(HTTPS_PORTS.map(async (p) => {
    if (run.stopped) return;
    const r = await fetchTimeout(`https://${host}:${p.port}/`, { timeout: 5000, mode: "no-cors" });
    results.push({ port: p.port, service: p.service, scheme: "https", open: r.ok, confidence: r.ok ? "confirmé (réponse TLS reçue)" : "fermé ou filtré", ms: r.ms });
  }));

  await mapLimit(HTTP_PORTS, 3, async (p) => {
    if (run.stopped) return;
    const info = await proxyGetInfo(`http://${host}:${p.port}/`, 10000);
    const open = !!(info && info.http_code && info.http_code !== 0);
    results.push({ port: p.port, service: p.service, scheme: "http", open, confidence: open ? `confirmé (code HTTP ${info.http_code} via proxy)` : "fermé ou filtré", ms: info && info.response_time ? Math.round(info.response_time) : null });
  });

  results.sort((a, b) => (b.open - a.open) || (a.port - b.port));
  const openCount = results.filter((r) => r.open).length;
  log(`Ports web : ${openCount} port(s) ouvert(s) détecté(s).`, openCount ? "ok" : "warn");
  return results;
}

/* ---------- Module 3 : sonde HTTP & empreinte ---------- */

async function runHttpProbe(target) {
  log(`Sonde HTTP sur https://${target} (via proxy public)…`);
  const [httpsInfo, httpInfo] = await Promise.all([
    proxyGetInfo(`https://${target}/`),
    proxyGetInfo(`http://${target}/`),
  ]);

  const home = await proxyText(`https://${target}/`);
  const html = home.text || "";
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || null;
  const generator = (html.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)/i) || [])[1] || null;
  const description = (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{0,200})/i) || [])[1] || null;
  const techs = TECH_SIGNATURES.filter((t) => t.test(html)).map((t) => t.name);
  const forms = (html.match(/<form\b/gi) || []).length;
  const passwordInputs = (html.match(/<input[^>]+type=["']password["']/gi) || []).length;
  const links = (html.match(/<a\b/gi) || []).length;

  const result = {
    https: httpsInfo ? { code: httpsInfo.http_code, type: httpsInfo.content_type } : null,
    http: httpInfo ? { code: httpInfo.http_code } : null,
    httpsRedirectsFromHttp: !!(httpInfo && httpInfo.http_code >= 200 && httpInfo.http_code < 400 && httpsInfo && httpsInfo.http_code >= 200 && httpsInfo.http_code < 400),
    title, generator, description, techs, forms, passwordInputs, links,
    homeBytes: html.length,
    reachable: !!(html.length),
  };
  log(result.reachable ? `Sonde HTTP : page d'accueil récupérée (${html.length} octets).` : "Sonde HTTP : page d'accueil inaccessible.", result.reachable ? "ok" : "warn");
  return result;
}

/* ---------- Module 4 : en-têtes de sécurité ---------- */

async function runHeaders(target) {
  log("Récupération des en-têtes HTTP (api.hackertarget.com via proxy)…");
  const r = await proxyText(`https://api.hackertarget.com/httpheaders/?q=${encodeURIComponent(`https://${target}/`)}`, 15000);
  if (!r.text || r.text.includes("API count exceeded") || r.text.includes("error check your search value")) {
    log("En-têtes : source indisponible (quota HackerTarget probablement épuisé), module ignoré.", "warn");
    return null;
  }
  const lines = r.text.split(/\r?\n/);
  const headers = {};
  lines.forEach((l) => {
    const m = l.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (m) headers[m[1].toLowerCase()] = m[2];
  });

  const present = [], missing = [];
  SECURITY_HEADERS.forEach((h) => {
    (headers[h.header] ? present : missing).push(h.label);
  });
  const setCookies = lines.filter((l) => /^set-cookie:/i.test(l));
  const cookieFlags = {
    httpOnly: setCookies.length > 0 && setCookies.every((c) => /httponly/i.test(c)),
    secure: setCookies.length > 0 && setCookies.every((c) => /secure/i.test(c)),
    count: setCookies.length,
  };

  const result = {
    banner: { server: headers["server"] || null, poweredBy: headers["x-powered-by"] || null },
    present, missing, cookieFlags,
    allHeaders: headers,
  };
  log(`En-têtes : ${present.length}/${SECURITY_HEADERS.length} en-tête(s) de sécurité présent(s).`, missing.length ? "warn" : "ok");
  return result;
}

/* ---------- Module 5 : politique CORS ---------- */

async function runCorsCheck(target) {
  const endpoints = ["", "api/", "api/v1/"];
  log("Test de configuration CORS permissive (lecture cross-origin directe)…");
  const results = await mapLimit(endpoints, 3, async (ep) => {
    if (run.stopped) return null;
    const r = await fetchTimeout(`https://${target}/${ep}`, { timeout: 8000, mode: "cors" });
    if (!r.ok) return { endpoint: "/" + ep, permissive: false, note: "lecture cross-origin refusée (CORS correct ou hôte injoignable)" };
    return { endpoint: "/" + ep, permissive: true, note: "⚠️ lecture cross-origin POSSIBLE : Access-Control-Allow-Origin permissif" };
  });
  const permissive = results.filter(Boolean).filter((r) => r.permissive).length;
  log(`CORS : ${permissive} endpoint(s) lisible(s) cross-origin.`, permissive ? "err" : "ok");
  return results.filter(Boolean);
}

/* ---------- Module 6 : fichiers & chemins sensibles ---------- */

async function runSensitivePaths(target) {
  log(`Recherche de ${SENSITIVE_PATHS.length} fichiers/chemins sensibles (via proxy public)…`);
  const results = await mapLimit(SENSITIVE_PATHS, 4, async (item) => {
    if (run.stopped) return null;
    const url = `https://${target}/${item.path}`;
    const r = await proxyText(url, 10000);
    const status = r.status;
    let verdict;
    if (status >= 200 && status < 300 && r.text && r.text.length > 0) verdict = "présent";
    else if (status >= 300 && status < 400) verdict = "redirection";
    else if (status === 401 || status === 403) verdict = "protégé";
    else verdict = "absent";
    const dirListing = verdict === "présent" && /<title>index of|directory listing for/i.test(r.text || "");
    return { ...item, url, status, verdict, size: r.text ? r.text.length : 0, dirListing };
  });

  state.paths = results.filter(Boolean);

  const robots = state.paths.find((p) => p.path === "robots.txt" && p.verdict === "présent");
  state.intel = state.intel || {};
  if (robots) {
    const disallowed = (robots.size ? (await proxyText(`https://${target}/robots.txt`)).text || "" : "").split(/\r?\n/)
      .filter((l) => /^\s*(disallow|sitemap)\s*:/i.test(l)).map((l) => l.trim());
    state.intel.robotsRules = disallowed.slice(0, 30);
  }
  const sitemap = state.paths.find((p) => p.path === "sitemap.xml" && p.verdict === "présent");
  if (sitemap) {
    const text = (await proxyText(`https://${target}/sitemap.xml`)).text || "";
    state.intel.sitemapUrls = (text.match(/<loc>([^<]+)<\/loc>/gi) || []).length;
  }
  const secTxt = state.paths.find((p) => p.path === ".well-known/security.txt" && p.verdict === "présent");
  if (secTxt) {
    const text = (await proxyText(`https://${target}/.well-known/security.txt`)).text || "";
    state.intel.securityContacts = (text.match(/^(contact|encryption)\s*:.*$/gim) || []).slice(0, 5);
  }

  const present = state.paths.filter((p) => p.verdict !== "absent");
  log(`Chemins sensibles : ${present.length} élément(s) non absent(s).`, present.length ? "warn" : "ok");
  return state.paths;
}

/* ---------- Module 7 : renseignements de la page d'accueil ---------- */

async function runIntel(target) {
  const html = (state.http && state.http.reachable)
    ? (await proxyText(`https://${target}/`)).text || ""
    : "";
  if (!html) { log("Intel : page d'accueil indisponible, module ignoré.", "warn"); return null; }

  const emails = uniqSorted((html.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [])
    .map((e) => e.toLowerCase())
    .filter((e) => !/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(e))).slice(0, 20);

  const hosts = uniqSorted((html.match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/gi) || [])
    .map((u) => { try { return new URL(u).hostname; } catch { return null; } })
    .filter((h) => h && !h.endsWith(`.${target}`) && h !== target)).slice(0, 30);

  const formActions = uniqSorted((html.match(/<form[^>]*action=["']([^"']+)["']/gi) || [])
    .map((f) => (f.match(/action=["']([^"']+)["']/i) || [])[1]).filter(Boolean)).slice(0, 10);

  const comments = (html.match(/<!--[\s\S]{4,200}?-->/g) || [])
    .map((c) => c.replace(/<!--|-->/g, "").trim())
    .filter((c) => /version|todo|fixme|debug|password|secret|key|admin/i.test(c)).slice(0, 10);

  log(`Intel : ${emails.length} e-mail(s), ${hosts.length} domaine(s) externe(s), ${comments.length} commentaire(s) intéressant(s).`, "ok");
  return { emails, hosts, formActions, comments };
}

/* ---------- Score d'exposition ---------- */

function computeScore() {
  const notes = [];
  let score = 0;
  const add = (pts, note) => { if (pts > 0) { score += pts; notes.push({ pts, note }); } };

  const openPorts = state.ports.filter((p) => p.open);
  if (openPorts.length) add(Math.min(20, openPorts.length * 5), `${openPorts.length} port(s) web ouvert(s) : ${openPorts.map((p) => p.port).join(", ")}`);

  const critical = state.paths.filter((p) => p.critical && p.verdict === "présent");
  if (critical.length) add(Math.min(30, critical.length * 15), `${critical.length} fichier(s)/chemin(s) critique(s) exposé(s) : ${critical.map((p) => p.path).join(", ")}`);

  const listings = state.paths.filter((p) => p.dirListing);
  if (listings.length) add(5, `${listings.length} listing(s) de répertoire actif(s)`);

  if (state.takeover.length) add(Math.min(20, state.takeover.length * 10), `${state.takeover.length} candidat(s) au détournement de sous-domaine`);

  if (state.headers) {
    if (state.headers.missing.length) add(Math.min(15, state.headers.missing.length * 3), `En-têtes de sécurité manquants : ${state.headers.missing.join(", ")}`);
    if (state.headers.cookieFlags.count && (!state.headers.cookieFlags.httpOnly || !state.headers.cookieFlags.secure)) add(5, "Cookies sans Secure/HttpOnly systématiques");
    if (state.headers.banner.server) add(2, `Bannière serveur exposée : ${state.headers.banner.server}`);
  }

  const permissiveCors = state.cors.filter((c) => c.permissive);
  if (permissiveCors.length) add(10, `CORS permissif sur ${permissiveCors.map((c) => c.endpoint).join(", ")}`);

  if (state.http && !state.http.httpsRedirectsFromHttp && state.http.http && state.http.http.code) add(5, "Pas de redirection HTTP → HTTPS détectée");

  if (state.http && state.http.passwordInputs) add(3, `${state.http.passwordInputs} formulaire(s) de connexion exposé(s) en première page`);

  score = Math.min(100, score);
  const level = score >= 50 ? "high" : score >= 25 ? "mid" : "low";
  const label = score >= 50 ? "Élevée" : score >= 25 ? "Modérée" : "Faible";
  return { score, level, label, notes };
}

/* ---------- Rendu ---------- */

function showPanel(id) { $(id).classList.remove("hidden"); }

function badgeFor(verdict) {
  if (verdict === "présent") return "bad";
  if (verdict === "protégé" || verdict === "redirection") return "warn";
  return "info";
}

function renderSummary() {
  const critical = state.paths.filter((p) => p.critical && p.verdict === "présent").length;
  const cards = [
    { lbl: "Sous-domaines résolus", num: state.subdomains.length },
    { lbl: "Ports web ouverts", num: state.ports.filter((p) => p.open).length },
    { lbl: "Technologies", num: state.http ? state.http.techs.length : 0 },
    { lbl: "Fichiers sensibles", num: state.paths.filter((p) => p.verdict === "présent").length },
    { lbl: "Critiques exposés", num: critical },
    { lbl: "Takeover", num: state.takeover.length },
  ];
  $("summary-cards").innerHTML = cards
    .map((c) => `<div class="card"><div class="num">${c.num}</div><div class="lbl">${esc(c.lbl)}</div></div>`)
    .join("");

  if (state.score) {
    const s = state.score;
    $("score-content").innerHTML = `
      <div class="score-box">
        <div class="score-value ${s.level}">${s.score}<span style="font-size:1.2rem;color:var(--text-dim)">/100</span></div>
        <div>Surface d'exposition ACTIVE : <strong>${s.label}</strong></div>
        <ul class="score-notes">${s.notes.map((n) => `<li>+${n.pts} — ${esc(n.note)}</li>`).join("") || "<li>Aucun facteur notable.</li>"}</ul>
      </div>`;
  }
  showPanel("summary-panel");
}

function renderSubs() {
  $("dns-content").innerHTML = `
    ${state.wildcard ? `<p><span class="badge warn">wildcard DNS</span> *.cible → <span class="mono">${esc(state.wildcard.join(", "))}</span> — faux positifs filtrés.</p>` : ""}
    ${state.subdomains.length
      ? `<p>${state.subdomains.length} sous-domaine(s) résolu(s) (wordlist de ${SUBDOMAIN_WORDLIST.length} noms + personnalisés).</p>
         <table><thead><tr><th>Sous-domaine</th><th>IP (A)</th><th>CNAME</th></tr></thead><tbody>
         ${state.subdomains.map((s) => `<tr><td class="mono">${esc(s.host)}</td><td class="mono">${esc(s.ips.join(", ") || "—")}</td><td class="mono">${esc(s.cnames.join(", ") || "—")}</td></tr>`).join("")}
         </tbody></table>`
      : "<p>Aucun sous-domaine de la wordlist ne se résout pour cette cible.</p>"}`;
  showPanel("dns-panel");
}

function renderTakeover() {
  $("takeover-content").innerHTML = state.takeover.length
    ? `<p><span class="badge bad">action requise</span> Ces sous-domaines pointent (CNAME) vers un service tiers mais ne se résoluent plus : quiconque revendique le compte peut potentiellement servir du contenu sur votre domaine.</p>
       <table><thead><tr><th>Sous-domaine</th><th>Chaîne CNAME</th><th>Service</th></tr></thead><tbody>
       ${state.takeover.map((t) => `<tr><td class="mono">${esc(t.host)}</td><td class="mono">${esc(t.cname)}</td><td><span class="badge bad">${esc(t.service)}</span></td></tr>`).join("")}
       </tbody></table>`
    : "<p>Aucun candidat au détournement détecté.</p>";
  showPanel("takeover-panel");
}

function renderPtr() {
  $("ptr-content").innerHTML = state.ptr.length
    ? `<table><thead><tr><th>IP</th><th>PTR</th></tr></thead><tbody>
       ${state.ptr.map((p) => `<tr><td class="mono">${esc(p.ip)}</td><td class="mono">${esc(p.ptr)}</td></tr>`).join("")}
       </tbody></table>`
    : "<p>Aucun enregistrement PTR trouvé pour les IPs résolues.</p>";
  showPanel("ptr-panel");
}

function renderPorts() {
  $("ports-content").innerHTML = `
    <p>Détection via requêtes directes (HTTPS) et proxys publics (HTTP). Un navigateur ne peut pas faire de scan TCP (SYN) : pour un scan complet, utilisez nmap depuis une machine autorisée.</p>
    <table><thead><tr><th>Port</th><th>Service attendu</th><th>État</th><th>Détail</th></tr></thead><tbody>
    ${state.ports.map((p) => `<tr><td class="mono">${p.port}</td><td>${esc(p.service)}</td>
      <td><span class="badge ${p.open ? "bad" : "info"}">${p.open ? "OUVERT" : "fermé/filtré"}</span></td>
      <td>${esc(p.confidence)}${p.ms != null ? ` · ${p.ms} ms` : ""}</td></tr>`).join("")}
    </tbody></table>`;
  showPanel("ports-panel");
}

function renderHttp() {
  const h = state.http;
  if (!h) { $("http-content").innerHTML = "<p>Sonde HTTP indisponible.</p>"; showPanel("http-panel"); return; }
  const rows = [
    ["Titre", h.title || "—"],
    ["Meta generator", h.generator || "—"],
    ["Meta description", h.description || "—"],
    ["HTTPS", h.https ? `code ${h.https.code}${h.https.type ? ` · ${h.https.type}` : ""}` : "inaccessible"],
    ["HTTP", h.http ? `code ${h.http.code}` : "inaccessible"],
    ["Redirection HTTP → HTTPS", h.httpsRedirectsFromHttp ? "oui (bonne pratique)" : "non détectée"],
    ["Formulaires / champs mot de passe / liens", `${h.forms} · ${h.passwordInputs} · ${h.links}`],
    ["Taille de la page d'accueil", `${h.homeBytes} octets`],
  ];
  $("http-content").innerHTML = `
    <table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td class="mono">${esc(v)}</td></tr>`).join("")}</table>
    <h3 style="margin:1rem 0 .4rem">Technologies détectées</h3>
    ${h.techs.length ? h.techs.map((t) => `<span class="badge info">${esc(t)}</span>`).join(" ") : "<p>Aucune signature connue dans le HTML.</p>"}`;
  showPanel("http-panel");
}

function renderHeaders() {
  const h = state.headers;
  if (!h) { $("headers-content").innerHTML = "<p>Module en-têtes indisponible (quota de la source probablement épuisé — réessayez plus tard).</p>"; showPanel("headers-panel"); return; }
  $("headers-content").innerHTML = `
    <table>
      <tr><th>Bannière serveur</th><td class="mono">${esc(h.banner.server || "non exposée")}</td></tr>
      <tr><th>X-Powered-By</th><td class="mono">${esc(h.banner.poweredBy || "non exposé")}</td></tr>
      ${SECURITY_HEADERS.map((sh) => {
        const ok = h.present.includes(sh.label);
        return `<tr><th>${esc(sh.label)}</th><td class="${ok ? "present" : "missing"}">${ok ? "✔ présent" : "✘ MANQUANT"}</td></tr>`;
      }).join("")}
      <tr><th>Cookies (${h.cookieFlags.count})</th><td class="mono">HttpOnly systématique : ${h.cookieFlags.httpOnly ? "oui" : "non"} · Secure systématique : ${h.cookieFlags.secure ? "oui" : "non"}</td></tr>
    </table>`;
  showPanel("headers-panel");
}

function renderCors() {
  const permissive = state.cors.filter((c) => c.permissive);
  $("cors-content").innerHTML = `
    ${permissive.length
      ? `<p><span class="badge bad">CORS permissif</span> N'importe quel site web peut lire ces réponses depuis le navigateur d'une victime :</p>
         <table>${permissive.map((c) => `<tr><td class="mono">https://${esc(state.target)}${esc(c.endpoint)}</td><td>${esc(c.note)}</td></tr>`).join("")}</table>`
      : "<p>Aucune lecture cross-origin possible sur les endpoints testés (comportement attendu).</p>"}
    <p style="color:var(--text-dim);font-size:.8rem">Endpoints testés : ${state.cors.map((c) => esc(c.endpoint)).join(", ") || "—"}</p>`;
  showPanel("cors-panel");
}

function renderPaths() {
  const order = { "présent": 0, "protégé": 1, "redirection": 2, "absent": 3 };
  const sorted = [...state.paths].sort((a, b) => order[a.verdict] - order[b.verdict] || (b.critical - a.critical));
  const extras = [];
  if (state.intel && state.intel.robotsRules && state.intel.robotsRules.length)
    extras.push(`<h3>robots.txt (${state.intel.robotsRules.length} règles)</h3><p class="mono" style="font-size:.8rem">${esc(state.intel.robotsRules.join(" · "))}</p>`);
  if (state.intel && state.intel.sitemapUrls)
    extras.push(`<h3>sitemap.xml</h3><p>${state.intel.sitemapUrls} URL(s) référencée(s).</p>`);
  if (state.intel && state.intel.securityContacts && state.intel.securityContacts.length)
    extras.push(`<h3>security.txt</h3><p class="mono" style="font-size:.8rem">${esc(state.intel.securityContacts.join(" · "))}</p>`);
  $("paths-content").innerHTML = `
    <table><thead><tr><th>Chemin</th><th>État</th><th>Code</th><th>Taille</th><th>URL</th></tr></thead><tbody>
    ${sorted.map((p) => `<tr>
      <td>${p.critical && p.verdict === "présent" ? '<span class="badge bad">CRITIQUE</span> ' : ""}${p.dirListing ? '<span class="badge warn">LISTING</span> ' : ""}${esc(p.label)}</td>
      <td><span class="badge ${badgeFor(p.verdict)}">${esc(p.verdict)}</span></td>
      <td class="mono">${p.status || "—"}</td>
      <td class="mono">${p.size || "—"}</td>
      <td class="mono"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.path)}</a></td>
    </tr>`).join("")}
    </tbody></table>${extras.join("")}`;
  showPanel("paths-panel");
}

function renderIntel() {
  const i = state.intel && state.intel.emails !== undefined ? state.intel : null;
  if (!i) { $("intel-content").innerHTML = "<p>Renseignements indisponibles.</p>"; showPanel("intel-panel"); return; }
  $("intel-content").innerHTML = `
    <div class="kv">
      <div class="card"><h3>E-mails (${i.emails.length})</h3><p>${esc(i.emails.join(", ") || "—")}</p></div>
      <div class="card"><h3>Domaines externes référencés (${i.hosts.length})</h3><p>${esc(i.hosts.join(", ") || "—")}</p></div>
      <div class="card"><h3>Actions de formulaires (${i.formActions.length})</h3><p>${esc(i.formActions.join(", ") || "—")}</p></div>
      <div class="card"><h3>Commentaires HTML intéressants (${i.comments.length})</h3><p>${esc(i.comments.join(" · ") || "—")}</p></div>
    </div>`;
  showPanel("intel-panel");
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
  const out = { tool: "RECON-ACTIVE", edition: "max", generatedAt: new Date().toISOString(), target: state.target, results: state };
  download(`recon-active_${state.target}.json`, JSON.stringify(out, null, 2), "application/json");
}

function exportMarkdown() {
  const t = state.target;
  const lines = [];
  lines.push(`# Rapport RECON-ACTIVE — ${t}`, "", `Généré le ${new Date().toLocaleString("fr-FR")} (reconnaissance ACTIVE — requêtes directes).`, "");
  if (state.score) lines.push(`## Score d'exposition : ${state.score.score}/100 (${state.score.label})`, "", ...state.score.notes.map((n) => `- +${n.pts} ${n.note}`), "");
  lines.push(`## Sous-domaines résolus (${state.subdomains.length})`, "");
  state.subdomains.forEach((s) => lines.push(`- \`${s.host}\` → ${s.ips.join(", ")}${s.cnames.length ? ` (CNAME : ${s.cnames.join(", ")})` : ""}`));
  if (state.wildcard) lines.push("", `_Wildcard DNS : *.${t} → ${state.wildcard.join(", ")}_`);
  if (state.takeover.length) {
    lines.push("", `## ⚠️ Candidats au takeover`, "");
    state.takeover.forEach((x) => lines.push(`- \`${x.host}\` → ${x.cname} (**${x.service}**)`));
  }
  if (state.ptr.length) {
    lines.push("", `## DNS inverse`, "");
    state.ptr.forEach((p) => lines.push(`- \`${p.ip}\` → ${p.ptr}`));
  }
  lines.push("", `## Ports web ouverts`, "");
  state.ports.filter((p) => p.open).forEach((p) => lines.push(`- **${p.port}/${p.scheme}** — ${p.service} (${p.confidence})`));
  if (state.http) {
    lines.push("", `## Sonde HTTP`, "", `- Titre : ${state.http.title || "—"}`, `- Generator : ${state.http.generator || "—"}`,
      `- Technologies : ${state.http.techs.join(", ") || "aucune détectée"}`,
      `- Redirection HTTP→HTTPS : ${state.http.httpsRedirectsFromHttp ? "oui" : "non détectée"}`);
  }
  if (state.headers) {
    lines.push("", `## En-têtes de sécurité`, "", `- Présents : ${state.headers.present.join(", ") || "aucun"}`,
      `- Manquants : ${state.headers.missing.join(", ") || "aucun"}`,
      `- Bannière : ${state.headers.banner.server || "non exposée"} / ${state.headers.banner.poweredBy || "—"}`);
  }
  const pc = state.cors.filter((c) => c.permissive);
  if (pc.length) { lines.push("", `## CORS permissif`, ""); pc.forEach((c) => lines.push(`- \`${c.endpoint}\` — lecture cross-origin possible`)); }
  lines.push("", `## Fichiers & chemins sensibles`, "");
  state.paths.filter((p) => p.verdict !== "absent").forEach((p) =>
    lines.push(`- ${p.verdict === "présent" && p.critical ? "🔴" : "🟠"} **${p.label}** — ${p.verdict}${p.dirListing ? " (LISTING)" : ""} (code ${p.status}) — \`${p.path}\``));
  if (state.intel && state.intel.emails && state.intel.emails.length) lines.push("", `## E-mails trouvés`, "", ...state.intel.emails.map((e) => `- ${e}`));
  lines.push("", "---", "_Rappel : scan réalisé sous la responsabilité de l'opérateur — autorisation requise._");
  download(`recon-active_${t}.md`, lines.join("\n"), "text/markdown");
}

/* ---------- Orchestration ---------- */

async function runRecon(target, extraSubs) {
  state.target = target;
  Object.assign(state, { wildcard: null, subdomains: [], takeover: [], ptr: [], ports: [], http: null, headers: null, cors: [], paths: [], intel: null, score: null });
  run.stopped = false;
  $("stop-btn").classList.remove("hidden");
  ["progress-panel", "summary-panel", "dns-panel", "takeover-panel", "ptr-panel", "ports-panel", "http-panel", "headers-panel", "cors-panel", "paths-panel", "intel-panel", "export-panel"].forEach((id) => $(id).classList.add("hidden"));
  $("log").innerHTML = "";
  setProgress(0, 8);
  showPanel("progress-panel");

  log(`Reconnaissance ACTIVE démarrée sur ${target}`, "ok");
  log("Les requêtes seront envoyées directement à la cible (ou via proxys publics).", "warn");

  try {
    await runDnsScan(target, extraSubs);
    setProgress(1, 8);
    renderSubs(); renderTakeover(); renderPtr();

    state.ports = run.stopped ? [] : await runPortScan(target);
    setProgress(2, 8);
    renderPorts();

    state.http = run.stopped ? null : await runHttpProbe(target);
    setProgress(3, 8);
    renderHttp();

    state.headers = run.stopped ? null : await runHeaders(target);
    setProgress(4, 8);
    renderHeaders();

    state.cors = run.stopped ? [] : await runCorsCheck(target);
    setProgress(5, 8);
    renderCors();

    await runSensitivePaths(target);
    setProgress(6, 8);
    renderPaths();

    const homeIntel = run.stopped ? null : await runIntel(target);
    state.intel = { ...(state.intel || {}), ...(homeIntel || {}) };
    if (!state.intel.emails) state.intel.emails = [];
    setProgress(7, 8);
    renderIntel();

    state.score = computeScore();
    setProgress(8, 8);
    renderSummary();
    showPanel("export-panel");
    log(run.stopped ? "Reconnaissance interrompue par l'utilisateur." : "Reconnaissance active terminée. Rapport exportable en bas de page.", run.stopped ? "warn" : "ok");
  } finally {
    $("stop-btn").classList.add("hidden");
  }
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  $("legal-ok").addEventListener("change", (e) => { $("run-btn").disabled = !e.target.checked; });
  $("stop-btn").addEventListener("click", () => { run.stopped = true; log("Arrêt demandé…", "warn"); });
  $("recon-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("run-btn");
    const target = sanitizeTarget($("target-input").value);
    if (!target || !$("legal-ok").checked) { $("target-input").focus(); return; }
    const extraSubs = $("extra-subs").value.split(",").map((s) => s.trim()).filter(Boolean);
    btn.disabled = true;
    btn.textContent = "Scan en cours…";
    try {
      await runRecon(target, extraSubs);
    } finally {
      btn.disabled = false;
      btn.textContent = "🚀 Lancer la reconnaissance active";
    }
  });
  $("export-json").addEventListener("click", () => state.target && exportJson());
  $("export-md").addEventListener("click", () => state.target && exportMarkdown());
});
