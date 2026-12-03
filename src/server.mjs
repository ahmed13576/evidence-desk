import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {readdirSync, existsSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const starterRoutes = new Map([
  ['/', ['index.html','text/html']],
  ['/register.html', ['register.html','text/html']],
  ['/src/register.mjs', ['src/register.mjs','text/javascript']],
  ['/data/pudar-wbt-s6.csv', ['data/pudar-wbt-s6.csv','text/csv']],
  ['/style.css', ['style.css','text/css']],
  ['/src/browser.mjs', ['src/browser.mjs','text/javascript']],
  ['/src/replay.mjs', ['src/replay.mjs','text/javascript']],
  ['/fixtures/correction.json', ['fixtures/correction.json','application/json']],
  ['/fixtures/readings.json', ['fixtures/readings.json','application/json']]
])
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json',
  '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.map':'application/json'}
const deskHeaders = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff'
}

/** The desk allow list is built once from the files Vite emitted. No request path is ever joined to the filesystem. */
function deskRoutes(distDir) {
  const routes = new Map()
  if (!existsSync(distDir)) return routes
  for (const entry of readdirSync(distDir, {recursive: true, withFileTypes: true})) {
    if (!entry.isFile()) continue
    const file = path.join(entry.parentPath, entry.name)
    const rel = path.relative(distDir, file).split(path.sep).join('/')
    const type = types[path.extname(rel)]
    if (!type) continue
    routes.set(rel === 'desk.html' ? '/desk' : '/' + rel, [file, type])
  }
  return routes
}

export function createServer(options = {}) {
  const desk = deskRoutes(options.distDir ?? path.join(root, 'dist'))
  return http.createServer(async (req,res) => {
    const starter = starterRoutes.get(req.url)
    const emitted = desk.get(req.url)
    if (req.method !== 'GET' || (!starter && !emitted)) {
      const missing = req.method === 'GET' && req.url === '/desk'
      res.writeHead(404, missing ? {'Content-Type':'text/plain; charset=utf-8'} : {}).end(missing ? 'Build the desk first: npm run build' : undefined)
      return
    }
    try {
      const data = starter ? await readFile(new URL('../'+starter[0], import.meta.url)) : await readFile(emitted[0])
      const headers = {'Content-Type': (starter ?? emitted)[1] + '; charset=utf-8', ...(emitted ? deskHeaders : {})}
      res.writeHead(200, headers).end(data)
    } catch {
      res.writeHead(500).end()
    }
  })
}

if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) {
  const server = createServer()
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => console.log('Replay ready at http://127.0.0.1:'+server.address().port))
}
