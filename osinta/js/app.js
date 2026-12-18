"use strict";

/* ============================================================
   OSINTA — Reconnaissance passive de domaine
   Sources 100 % tierces (aucune requête directe vers la cible) :
   RDAP/WHOIS, DNS-over-HTTPS, crt.sh, HackerTarget,
   Wayback Machine, urlscan.io, Shodan InternetDB, ipwho.is
   ============================================================ */

const PROXIES = [
  (u) => u,
  (u) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u),
  (u) => "https://corsproxy.io/?url=" + encodeURIComponent(u),
];

const DNS_TYPES = ["A", "AAAA", "MX", "NS", "TXT", "SOA", "CAA"];
const TYPE_NAMES = { 1: "A", 28: "AAAA", 5: "CNAME", 15: "MX", 2: "NS", 16: "TXT", 6: "SOA", 257: "CAA" };
const DKIM_SELECTORS = ["default", "google", "selector1", "selector2", "s1", "s2", "k1", "dkim", "mail", "smtp"];

const state = {
  domain: null,
  whois: null,
  dns: null,
  subdomains: [],
  infra: [],
  email: null,
  history: { waybackUrls: [], urlscan: null },
  score: null,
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

function sanitizeDomain(raw) {
  let d = (raw || "").trim().toLowerCase();
  d = d.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  d = d.replace(/[^a-z0-9.\-]/g, "");
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(d)) return null;
  if (d.length > 253) return null;
  return d;
}

async function fetchWithFallback(url, { timeout = 15000, asText = false } = {}) {
  let lastErr = null;
  for (const wrap of PROXIES) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(wrap(url), { signal: ctrl.signal, headers: { Accept: "application/json, text/plain" } });
      clearTimeout(timer);
      if (!res.ok) { lastErr = new Error(`HTTP ${res.status}`); continue; }
      const text = await res.text();
      return asText ? text : JSON.parse(text);
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
    }
  }
  throw lastErr || new Error("échec réseau");
}

function uniqSorted(arr) { return [...new Set(arr)].sort(); }

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Module WHOIS / RDAP ---------- */

async function runWhois(domain) {
  const data = await fetchWithFallback(`https://rdap.org/domain/${encodeURIComponent(domain)}`);
  const events = {};
  (data.events || []).forEach((e) => { events[e.eventAction] = e.eventDate; });
  const registrar = (data.entities || []).find((en) => (en.roles || []).includes("registrar"));
  let registrarName = null;
  if (registrar) {
    const fn = ((registrar.vcardArray || [])[1] || []).find((v) => v[0] === "fn");
    registrarName = fn ? fn[3] : null;
  }
  const status = data.status || [];
  const clean = domain.replace(/^www\./, "");
  return {
    registrar: registrarName,
    events,
    statuses: status,
    nameservers: uniqSorted((data.nameservers || []).map((n) => String(n.ldhName || "").toLowerCase())),
    isIdn: data.ldhName && data.ldhName.toLowerCase() !== clean,
  };
}

/* ---------- Module DNS (DoH) ---------- */

async function dohQuery(name, type) {
  try {
    const r = await fetchWithFallback(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { timeout: 10000 });
    return (r.Answer || []).map((a) => ({ type: TYPE_NAMES[a.type] || String(a.type), data: a.data }));
  } catch {
    return [];
  }
}

async function runDns(domain) {
  const records = {};
  await Promise.all(DNS_TYPES.map(async (t) => {
    const answers = await dohQuery(domain, t);
    if (answers.length) records[t] = answers.map((a) => a.data);
  }));

  const txtAll = records.TXT || [];
  const spf = txtAll.filter((t) => t.toLowerCase().startsWith("v=spf1"));
  const dmarcAnswers = await dohQuery(`_dmarc.${domain}`, "TXT");
  const dmarc = dmarcAnswers.map((a) => a.data).filter((t) => t.toLowerCase().startsWith("v=dmarc1"));

  const dkim = {};
  await Promise.all(DKIM_SELECTORS.map(async (sel) => {
    const ans = await dohQuery(`${sel}._domainkey.${domain}`, "TXT");
    if (ans.length) dkim[sel] = ans.map((a) => a.data).join("");
  }));

  return { records, spf, dmarc, dkim };
}

/* ---------- Module Sous-domaines ---------- */

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase(); } catch { return null; }
}

async function runSubdomains(domain) {
  const found = new Map();

  const add = (host, source, ip) => {
    if (!host || !host.endsWith("." + domain)) return;
    if (host === domain) return;
    if (!found.has(host)) found.set(host, { sources: new Set(), ips: new Set() });
    const e = found.get(host);
    e.sources.add(source);
    if (ip) e.ips.add(ip);
  };

  const tasks = [
    (async () => {
      const data = await fetchWithFallback(`https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`, { timeout: 30000 });
      const names = new Set();
      (Array.isArray(data) ? data : []).forEach((c) => {
        String(c.name_value || "").split(/\n/).forEach((n) => names.add(n.trim().toLowerCase().replace(/^\*\./, "")));
      });
      names.forEach((n) => add(n, "crt.sh"));
      return names.size;
    })(),

    (async () => {
      const text = await fetchWithFallback(`https://api.hackertarget.com/hostsearch/?q=${encodeURIComponent(domain)}`, { timeout: 20000, asText: true });
      if (!text || text.includes("API count exceeded") || text.includes("error")) return 0;
      text.split(/\n/).forEach((line) => {
        const [host, ip] = line.split(",").map((s) => s && s.trim());
        add(host, "HackerTarget", ip);
      });
      return 1;
    })(),

    (async () => {
      const data = await fetchWithFallback(
        `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(domain)}/*&output=json&fl=original&collapse=urlkey&limit=3000`,
        { timeout: 30000 }
      );
      (Array.isArray(data) ? data.slice(1) : []).forEach((row) => {
        const h = hostOf(row[0]);
        add(h, "Wayback");
      });
      return 1;
    })(),

    (async () => {
      const data = await fetchWithFallback(`https://urlscan.io/api/v1/search/?q=domain:${encodeURIComponent(domain)}&size=1000`, { timeout: 20000 });
      ((data && data.results) || []).forEach((r) => {
        add(r.page && r.page.domain, "urlscan.io", r.page && r.page.ip);
      });
      return 1;
    })(),
  ];

  const results = await Promise.allSettled(tasks);
  results.forEach((r, i) => {
    if (r.status === "rejected") log(`Source sous-domaines #${i + 1} : ${r.reason && r.reason.message}`, "warn");
  });

  return [...found.entries()]
    .map(([host, e]) => ({ host, sources: [...e.sources], ips: [...e.ips] }))
    .sort((a, b) => b.sources.length - a.sources.length || a.host.localeCompare(b.host));
}

/* ---------- Module IP & Infrastructure ---------- */

async function runInfra(ips) {
  const out = [];
  await Promise.all(ips.map(async (ip) => {
    const info = { ip, ports: [], vulns: [], tags: [], hostnames: [], country: null, org: null, asn: null };
    const jobs = [
      fetchWithFallback(`https://internetdb.shodan.io/${ip}`, { timeout: 10000 })
        .then((d) => {
          info.ports = d.ports || [];
          info.vulns = d.vulns || [];
          info.tags = d.tags || [];
          info.hostnames = d.hostnames || [];
        })
        .catch(() => {}),
      fetchWithFallback(`https://ipwho.is/${ip}`, { timeout: 10000 })
        .then((d) => {
          if (d && d.success !== false) {
            info.country = [d.country, d.city].filter(Boolean).join(", ") || null;
            info.org = (d.connection && (d.connection.org || d.connection.isp)) || null;
            info.asn = d.connection && d.connection.asn ? `AS${d.connection.asn}` : null;
          }
        })
        .catch(() => {}),
    ];
    await Promise.allSettled(jobs);
    out.push(info);
  }));
  return out;
}

/* ---------- Analyse e-mail ---------- */

function analyzeEmail(dns) {
  const findings = [];
  const spf = (dns.spf || [])[0] || null;
  if (!spf) findings.push({ key: "SPF", badge: "bad", text: "Aucun enregistrement SPF — usurpation d'e-mails possible" });
  else if (/\+all/.test(spf)) findings.push({ key: "SPF", badge: "bad", text: `SPF permissif (+all) : ${spf}` });
  else if (/~all/.test(spf)) findings.push({ key: "SPF", badge: "warn", text: `SPF en softfail (~all) : ${spf}` });
  else if (/-all/.test(spf)) findings.push({ key: "SPF", badge: "good", text: `SPF strict (-all) : ${spf}` });
  else findings.push({ key: "SPF", badge: "warn", text: `SPF sans mécanisme de fin : ${spf}` });

  const dmarc = (dns.dmarc || [])[0] || null;
  if (!dmarc) findings.push({ key: "DMARC", badge: "bad", text: "Aucun enregistrement DMARC (_dmarc)" });
  else {
    const p = (dmarc.match(/p=([a-z]+)/i) || [])[1] || "none";
    if (p === "reject") findings.push({ key: "DMARC", badge: "good", text: `DMARC p=reject : ${dmarc}` });
    else if (p === "quarantine") findings.push({ key: "DMARC", badge: "warn", text: `DMARC p=quarantine : ${dmarc}` });
    else findings.push({ key: "DMARC", badge: "bad", text: `DMARC p=none (surveillance seulement) : ${dmarc}` });
  }

  const mx = dns.records.MX || [];
  if (!mx.length) findings.push({ key: "MX", badge: "info", text: "Aucun MX — aucun e-mail reçu sur ce domaine" });
  else findings.push({ key: "MX", badge: "info", text: `${mx.length} serveur(s) MX : ${mx.join(" · ")}` });

  const dkimKeys = Object.keys(dns.dkim || {});
  findings.push(
    dkimKeys.length
      ? { key: "DKIM", badge: "good", text: `Sélecteurs DKIM publics trouvés : ${dkimKeys.join(", ")}` }
      : { key: "DKIM", badge: "info", text: "Aucun sélecteur DKIM commun détecté (peut rester normal)" }
  );
  return findings;
}

/* ---------- Rendu ---------- */

function showPanel(id) { $(id).classList.remove("hidden"); }

function renderSummary() {
  const s = state;
  const cards = [
    { lbl: "Sous-domaines", num: s.subdomains.length },
    { lbl: "Adresses IP", num: s.infra.length },
    { lbl: "Ports exposés", num: s.infra.reduce((n, i) => n + i.ports.length, 0) },
    { lbl: "CVE vues", num: s.infra.reduce((n, i) => n + i.vulns.length, 0) },
    { lbl: "URLs Wayback", num: s.history.waybackUrls.length },
    { lbl: "Sources CT", num: s.whois ? (s.subdomains.filter((x) => x.sources.includes("crt.sh")).length) : 0 },
  ];
  $("summary-cards").innerHTML = cards
    .map((c) => `<div class="card"><div class="num">${c.num}</div><div class="lbl">${esc(c.lbl)}</div></div>`)
    .join("");
  showPanel("summary-panel");
}

function renderWhois(w) {
  const rows = [];
  const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" }) : "—");
  rows.push(["Registrar", w.registrar || "—"]);
  rows.push(["Création", fmt(w.events.registration)]);
  rows.push(["Expiration", fmt(w.events.expiration)]);
  rows.push(["Dernière mise à jour", fmt(w.events["last changed"])]);
  if (w.nameservers.length) rows.push(["Nameservers (RDAP)", w.nameservers.join(", ")]);
  if (w.statuses.length) rows.push(["Statuts EPP", w.statuses.join(", ")]);
  $("whois-content").innerHTML = `<table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td class="mono">${esc(v)}</td></tr>`).join("")}</table>`;
  showPanel("whois-panel");
}

function renderDns(d) {
  const sections = [];
  const label = { A: "A (IPv4)", AAAA: "AAAA (IPv6)", MX: "MX (e-mail)", NS: "NS (nameservers)", TXT: "TXT", SOA: "SOA", CAA: "CAA (ACME)" };
  Object.keys(label).forEach((t) => {
    const vals = d.records[t];
    if (!vals || !vals.length) return;
    sections.push(`<h3>${label[t]}</h3><table>${vals.map((v) => `<tr><td class="mono">${esc(v)}</td></tr>`).join("")}</table>`);
  });
  const dkimKeys = Object.keys(d.dkim || {});
  if (dkimKeys.length) {
    sections.push(`<h3>DKIM</h3><table>${dkimKeys.map((k) => `<tr><th>${esc(k)}</th><td class="mono">${esc(String(d.dkim[k]).slice(0, 180))}…</td></tr>`).join("")}</table>`);
  }
  $("dns-content").innerHTML = sections.join("") || "<p>Aucun enregistrement DNS récupéré.</p>";
  showPanel("dns-panel");
}

function renderSubs(subs) {
  if (!subs.length) {
    $("subs-content").innerHTML = "<p>Aucun sous-domaine trouvé dans les sources passives.</p>";
  } else {
    $("subs-content").innerHTML = `
      <p>${subs.length} sous-domaine(s) découverts via sources passives.</p>
      <table><thead><tr><th>Sous-domaine</th><th>Sources</th><th>IPs vues</th></tr></thead><tbody>
      ${subs.map((s) => `<tr><td class="mono">${esc(s.host)}</td><td>${s.sources.map((x) => `<span class="badge info">${esc(x)}</span>`).join(" ")}</td><td class="mono">${esc(s.ips.join(", ") || "—")}</td></tr>`).join("")}
      </tbody></table>`;
  }
  showPanel("subs-panel");
}

function renderInfra(infra) {
  if (!infra.length) {
    $("infra-content").innerHTML = "<p>Aucune adresse IP résolue passivement.</p>";
    showPanel("infra-panel");
    return;
  }
  $("infra-content").innerHTML = infra
    .map((i) => {
      const badges = [];
      if (i.ports.length) badges.push(`<span class="badge warn">${i.ports.length} port(s)</span>`);
      if (i.vulns.length) badges.push(`<span class="badge bad">${i.vulns.length} CVE</span>`);
      if (i.tags.length) badges.push(i.tags.map((t) => `<span class="badge bad">${esc(t)}</span>`).join(" "));
      return `<div class="card" style="margin-bottom:.8rem">
        <h3 style="margin:.0 0 .4rem;font-family:var(--mono);font-size:1rem">${esc(i.ip)} ${badges.join(" ")}</h3>
        <p style="color:var(--text-dim)">Org : ${esc(i.org || "—")} · ${esc(i.asn || "")} ${esc(i.country || "")}</p>
        ${i.ports.length ? `<p class="mono" style="font-size:.82rem">Ports : ${esc(i.ports.join(", "))}</p>` : ""}
        ${i.vulns.length ? `<p class="mono" style="font-size:.82rem;color:var(--danger)">CVEs : ${esc(i.vulns.join(", "))}</p>` : ""}
        ${i.hostnames.length ? `<p class="mono" style="font-size:.82rem">Hostnames vus : ${esc(i.hostnames.slice(0, 8).join(", "))}</p>` : ""}
      </div>`;
    })
    .join("");
  showPanel("infra-panel");
}

function renderEmail(findings) {
  $("email-content").innerHTML = `<table>${findings
    .map((f) => `<tr><th>${esc(f.key)}</th><td><span class="badge ${f.badge}">${f.badge === "good" ? "OK" : f.badge === "bad" ? "Critique" : f.badge === "warn" ? "Attention" : "Info"}</span> <span class="mono">${esc(f.text)}</span></td></tr>`)
    .join("")}</table>`;
  showPanel("email-panel");
}

function renderHistory() {
  const h = state.history;
  const urls = h.waybackUrls.slice(0, 200);
  const parts = [];
  if (urls.length) {
    parts.push(`<h3>Wayback Machine (${h.waybackUrls.length} URLs au total, 200 affichées)</h3>
      <table>${urls.map((u) => `<tr><td class="mono"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a></td></tr>`).join("")}</table>`);
  }
  if (h.urlscan && h.urlscan.results && h.urlscan.results.length) {
    parts.push(`<h3>urlscan.io (${h.urlscan.results.length} scans connus)</h3>
      <table><thead><tr><th>URL scannée</th><th>Date</th></tr></thead><tbody>
      ${h.urlscan.results.slice(0, 100).map((r) => `<tr><td class="mono">${esc(r.page && r.page.url)}</td><td class="mono">${esc(r.task && r.task.time)}</td></tr>`).join("")}
      </tbody></table>`);
  }
  $("history-content").innerHTML = parts.join("") || "<p>Aucune donnée historique trouvée.</p>";
  showPanel("history-panel");
}

/* ---------- Score de surface d'exposition ---------- */

function computeScore() {
  const notes = [];
  let score = 0;
  const add = (pts, note) => { score += pts; notes.push({ pts, note }); };

  const subCount = state.subdomains.length;
  if (subCount > 50) add(15, `${subCount} sous-domaines exposés dans les sources publiques`);
  else if (subCount > 20) add(10, `${subCount} sous-domaines découverts passivement`);
  else if (subCount > 5) add(5, `${subCount} sous-domaines découverts passivement`);

  const openPorts = state.infra.reduce((n, i) => n + i.ports.length, 0);
  if (openPorts) add(Math.min(15, openPorts * 3), `${openPorts} port(s) ouvert(s) vus par Shodan InternetDB`);

  const cves = state.infra.reduce((n, i) => n + i.vulns.length, 0);
  if (cves) add(Math.min(15, cves * 5), `${cves} CVE associée(s) aux infrastructures vues`);

  state.infra.forEach((i) => i.tags.forEach((t) => add(5, `Tag Shodan sur ${i.ip} : ${t}`)));

  const e = state.email;
  e.forEach((f) => {
    if (f.badge === "bad") add(8, f.text);
    else if (f.badge === "warn") add(3, f.text);
  });

  score = Math.min(100, score);
  const level = score >= 50 ? "high" : score >= 25 ? "mid" : "low";
  const label = score >= 50 ? "Élevée" : score >= 25 ? "Modérée" : "Faible";
  return { score, level, label, notes: notes.filter((n) => n.pts > 0) };
}

function renderScore() {
  const s = computeScore();
  state.score = s;
  $("score-content").innerHTML = `
    <div class="score-box">
      <div class="score-value ${s.level}">${s.score}<span style="font-size:1.2rem;color:var(--text-dim)">/100</span></div>
      <div>Surface d'exposition : <strong>${s.label}</strong></div>
      <ul class="score-notes">${s.notes.map((n) => `<li>+${n.pts} — ${esc(n.note)}</li>`).join("") || "<li>Aucun facteur d'exposition notable détecté via les sources passives.</li>"}</ul>
    </div>`;
  showPanel("score-panel");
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
  const out = { tool: "OSINTA", generatedAt: new Date().toISOString(), domain: state.domain, results: state };
  download(`osinta_${state.domain}.json`, JSON.stringify(out, null, 2), "application/json");
}

function exportMarkdown() {
  const d = state.domain;
  const w = state.whois;
  const fmt = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : "—");
  const lines = [];
  lines.push(`# Rapport OSINTA — ${d}`, "", `Généré le ${new Date().toLocaleString("fr-FR")} (reconnaissance 100 % passive).`, "");
  if (w) {
    lines.push(`## WHOIS / RDAP`, "", `- Registrar : ${w.registrar || "—"}`, `- Création : ${fmt(w.events.registration)}`, `- Expiration : ${fmt(w.events.expiration)}`);
    if (w.statuses.length) lines.push(`- Statuts : ${w.statuses.join(", ")}`);
    lines.push("");
  }
  lines.push(`## Sous-domaines (${state.subdomains.length})`, "");
  state.subdomains.forEach((s) => lines.push(`- \`${s.host}\` (${s.sources.join(", ")})`));
  lines.push("", `## Infrastructure`, "");
  state.infra.forEach((i) =>
    lines.push(`- **${i.ip}** — ${i.org || "?"} ${i.asn || ""} ${i.country || ""}${i.ports.length ? ` · ports : ${i.ports.join(", ")}` : ""}${i.vulns.length ? ` · CVE : ${i.vulns.join(", ")}` : ""}`)
  );
  lines.push("", `## Sécurité e-mail`, "");
  state.email.forEach((f) => lines.push(`- **${f.key}** : ${f.text}`));
  lines.push("", `## Surface d'exposition`, "");
  if (state.score) lines.push(`Score : **${state.score.score}/100 (${state.score.label})**`, "", ...state.score.notes.map((n) => `- +${n.pts} ${n.note}`));
  download(`osinta_${d}.md`, lines.join("\n"), "text/markdown");
}

/* ---------- Orchestration ---------- */

async function runRecon(domain) {
  state.domain = domain;
  ["progress-panel", "summary-panel", "whois-panel", "dns-panel", "subs-panel", "infra-panel", "email-panel", "history-panel", "score-panel"].forEach((id) => $(id).classList.add("hidden"));
  $("log").innerHTML = "";
  showPanel("progress-panel");

  log(`Démarrage de la reconnaissance passive sur ${domain}`, "ok");
  log("Aucune requête ne sera envoyée au domaine cible — sources tierces uniquement.");

  const whoisTask = runWhois(domain)
    .then((w) => { state.whois = w; log("WHOIS/RDAP : OK", "ok"); renderWhois(w); })
    .catch((e) => log(`WHOIS/RDAP : échec (${e.message})`, "warn"));

  const dnsTask = runDns(domain)
    .then((d) => { state.dns = d; log("DNS (DoH) : OK", "ok"); renderDns(d); state.email = analyzeEmail(d); renderEmail(state.email); })
    .catch((e) => log(`DNS : échec (${e.message})`, "err"));

  const subsTask = runSubdomains(domain)
    .then((subs) => { state.subdomains = subs; log(`Sous-domaines : ${subs.length} trouvé(s)`, "ok"); renderSubs(subs); })
    .catch((e) => log(`Sous-domaines : échec (${e.message})`, "warn"));

  await Promise.allSettled([whoisTask, dnsTask, subsTask]);

  const ips = uniqSorted([
    ...((state.dns && state.dns.records.A) || []),
    ...((state.dns && state.dns.records.AAAA) || []),
    ...state.subdomains.flatMap((s) => s.ips),
  ]).filter((ip) => /^[0-9a-f.:]+$/i.test(ip));

  if (ips.length) {
    log(`Résolution passive : ${ips.length} adresse(s) IP, interrogation Shodan InternetDB + ipwho.is…`);
    state.infra = await runInfra(ips);
    log(`Infrastructure : ${state.infra.length} IP enrichie(s)`, "ok");
    renderInfra(state.infra);
  } else {
    log("Aucune IP résolue passivement.", "warn");
  }

  const wb = await fetchWithFallback(
    `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(domain)}/*&output=json&fl=original&collapse=urlkey&limit=3000`,
    { timeout: 30000 }
  ).catch(() => []);
  state.history.waybackUrls = uniqSorted((Array.isArray(wb) ? wb.slice(1) : []).map((r) => r[0]).filter(Boolean));
  state.history.urlscan = await fetchWithFallback(`https://urlscan.io/api/v1/search/?q=domain:${encodeURIComponent(domain)}&size=1000`, { timeout: 20000 }).catch(() => null);
  log(`Historique : ${state.history.waybackUrls.length} URL(s) Wayback, ${state.history.urlscan ? state.history.urlscan.results.length : 0} scan(s) urlscan.io`, "ok");
  renderHistory();

  renderSummary();
  renderScore();
  log("Reconnaissance terminée. Rapport exportable en bas de page.", "ok");
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  $("recon-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("run-btn");
    const domain = sanitizeDomain($("domain-input").value);
    if (!domain) { $("domain-input").focus(); return; }
    btn.disabled = true;
    btn.textContent = "Analyse en cours…";
    try {
      await runRecon(domain);
    } finally {
      btn.disabled = false;
      btn.textContent = "Lancer la reconnaissance";
    }
  });
  $("export-json").addEventListener("click", () => state.domain && exportJson());
  $("export-md").addEventListener("click", () => state.domain && exportMarkdown());
});
