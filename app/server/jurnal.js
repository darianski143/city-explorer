// Exercițiul 4a. Scrie în tabela jurnal câte un rând pentru fiecare cerere terminată.
import { pool } from './db.js'

export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()
  // Calea se reține aici, înainte de next(): req.path se schimbă în routerele montate cu app.use.
  const metoda = req.method
  const cale = req.originalUrl.slice(0, 255)

  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [metoda, cale, res.statusCode, Math.round(durata)],
      )
    } catch (err) {
      // Răspunsul a plecat deja; eroarea doar se semnalează, nu oprește serverul.
      console.error('Jurnal: nu am putut scrie rândul:', err.message)
    }
  })

  next()
}
