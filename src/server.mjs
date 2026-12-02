import http from 'node:http'
import {readFile} from 'node:fs/promises'
const routes = new Map([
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
const port = Number(process.env.PORT ?? 4173)
export const server = http.createServer(async (req,res) => {
  const route = routes.get(req.url)
  if (req.method !== 'GET' || !route) {
    res.writeHead(404).end()
    return
  }
  try {
    const data = await readFile(new URL('../'+route[0], import.meta.url))
    res.writeHead(200, {'Content-Type':route[1]+'; charset=utf-8'}).end(data)
  } catch {
    res.writeHead(500).end()
  }
})
server.listen(port, '127.0.0.1', () => console.log('Replay ready at http://127.0.0.1:'+server.address().port))

