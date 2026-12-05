#!/usr/bin/env node
/*
 * Points every absolute URL in index.html (canonical, og:url, og:image, twitter:image, JSON-LD image)
 * at your real deployment address.
 *
 *   1. Set SITE_URL in config.js (or pass the address as an argument)
 *   2. node set-url.mjs                       -> uses SITE_URL from config.js
 *      node set-url.mjs https://example.com/  -> uses the address you pass
 */
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const cfg = readFileSync("config.js", "utf8");
let next = process.argv[2] || (cfg.match(/SITE_URL:\s*"([^"]+)"/) || [])[1];
if (!next || !/^https?:\/\//.test(next)) { console.error("Provide a full URL, e.g. https://your-site.vercel.app/"); process.exit(1); }
if (!next.endsWith("/")) next += "/";

const current = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
if (!current) { console.error("Could not find the canonical link in index.html"); process.exit(1); }
if (current === next) { console.log("index.html already uses " + next); process.exit(0); }

writeFileSync("index.html", html.split(current).join(next));
if (/SITE_URL:\s*"[^"]+"/.test(cfg)) writeFileSync("config.js", cfg.replace(/SITE_URL:\s*"[^"]+"/, 'SITE_URL: "' + next + '"'));
console.log("Updated URLs: " + current + " -> " + next);
