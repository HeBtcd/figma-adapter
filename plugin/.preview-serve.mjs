import http from "node:http";
import { readFileSync, appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOG = ".preview/probe-log.txt";
writeFileSync(LOG, "");

http.createServer((q, s) => {
  if (q.url === "/report" && q.method === "POST") {
    let body = "";
    q.on("data", (c) => (body += c));
    q.on("end", () => {
      appendFileSync(LOG, body + "\n");
      s.writeHead(200);
      s.end();
    });
    return;
  }
  const p = join(".preview", q.url.split("?")[0] === "/" ? "index.html" : q.url.split("?")[0]);
  try {
    const d = readFileSync(p);
    s.writeHead(200, { "content-type": "text/html" });
    s.end(d);
  } catch {
    s.writeHead(404);
    s.end();
  }
}).listen(8931, () => console.log("serving 8931"));
