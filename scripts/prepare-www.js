#!/usr/bin/env node
/**
 * Copy static/ into www/ for Capacitor.
 * Also nest a copy at www/static/ so existing "/static/..." URLs resolve
 * when the WebView serves this folder as document root.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "static");
const dest = path.join(root, "www");

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

function copydir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const fp = path.join(from, entry.name);
    const tp = path.join(to, entry.name);
    if (entry.isDirectory()) copydir(fp, tp);
    else fs.copyFileSync(fp, tp);
  }
}

if (!fs.existsSync(src)) {
  console.error("static/ not found");
  process.exit(1);
}

rmrf(dest);
copydir(src, dest);
copydir(src, path.join(dest, "static"));

// Capacitor serves www/ at the WebView origin, so also expose the manifest
// and service worker at the root (already copied) and as /manifest.webmanifest.
console.log("Prepared www/ for Capacitor (webDir).");
