// node tools/art/shipStudy.mjs regenerates the standalone design study.
import { build } from "vite";
import { writeFileSync } from "node:fs";
const result = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: { entry: "tools/art/shipStudy.ts", name: "ShipStudy", formats: ["iife"] },
  },
});
const script = (Array.isArray(result) ? result[0] : result).output[0].code;
writeFileSync(
  "docs/design/ship-growth.html",
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SpaceRogue · Ship growth</title>
<style>
body{color:var(--foreground,inherit);margin:0;font:14px/1.5 var(--font-sans,system-ui)}
section{margin-bottom:18px}header,form{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}
small{margin-left:auto}p{margin:4px 0 12px;font-size:13px;opacity:.85}
button,select,input{font:inherit;color:inherit;background:var(--secondary,transparent);border:1px solid var(--border,#8894a788);border-radius:6px;padding:4px 8px;cursor:pointer}
input{width:7em;font-family:monospace;cursor:text}select{font-weight:600}
@media(max-width:540px){header,form,p{font-size:12px}header{gap:4px}header span{flex:1}small{font-size:10px}}small{opacity:.7;font:12px var(--font-mono,monospace)}
article{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#273448;border-radius:10px;overflow:hidden}
article button{cursor:zoom-in;border:none;border-radius:0;padding:0;text-transform:uppercase;background:radial-gradient(ellipse at 50% 46%,#162337,#080f1c);text-align:center;color:#97aec8;letter-spacing:1.6px;font:10px monospace;padding-bottom:11px}
canvas{display:block;width:100%;image-rendering:pixelated}
article button.large{grid-column:1/-1;grid-row:1;cursor:zoom-out}
article:has(.large) button:not(.large){display:none}
</style><form><label>Hull seed <input id="seed" type="number" value="6213" min="0" max="4294967295" required></label><button>Compare all paths</button><button type="button" id="next">Next seeds</button><button type="reset">Reset</button></form>
<p>Choose a path for each ship or compare one hull across all six. Click a ship to zoom. All stages use the same pixel scale.</p><main></main><script>${script}</script>`,
);
