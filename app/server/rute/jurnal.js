// Exercițiul 4b. Raportul cererilor: cele mai cerute adrese, cu durata medie.
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  let sql = `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
             FROM jurnal`
  const valori = []

  if (metoda !== '') {
    // Valoarea nu se lipește în text: semnul ? ține locul ei, iar ea se trimite separat.
    sql += ' WHERE metoda = ?'
    valori.push(metoda)
  }

  sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

  const [randuri] = await pool.query(sql, valori)
  res.json(
    randuri.map((r) => ({
      ...r,
      cereri: Number(r.cereri),
      medie_ms: Number(r.medie_ms), // AVG sosește ca șir
    })),
  )
})

export default router
