import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'
import { jurnal } from './jurnal.js'

const app = express()

// Fișă, pregătire: tipărește fiecare cerere primită, în ordinea în care sosește.
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

app.use(jurnal) // Exercițiul 4a. Scrie fiecare cerere în tabela jurnal.
app.use(cors()) // permite paginii să folosească răspunsul
app.use(express.json()) // citește corpul cererilor POST și PATCH


// Exercițiul 1b. Toate destinațiile, ordonate după identificator.
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )
  res.json(randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })))
})

// Exercițiul 5a. Căutare exactă după numele orașului, cu parametru.
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''
  if (oras === '') {
    return res.status(400).json({ eroare: 'Parametrul oras lipsește.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )
  res.json(randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })))
})

// Exercițiul 2. Adăugarea unei destinații, cu validare pe server.
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body

  const textValid = (v) => typeof v === 'string' && v.trim() !== ''
  if (!textValid(oras) || !textValid(tara) || !Number.isInteger(zile) || zile < 1 || zile > 30) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Exercițiul 3a. Marcarea unei destinații ca vizitată sau nevizitată.
app.patch('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { vizitat } = req.body

  if (!Number.isInteger(id) || typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query('UPDATE destinatii SET vizitat = ? WHERE id = ?', [vizitat, id])

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )
  const d = randuri[0]
  res.json({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })
})

// Exercițiul 3c. Panoul de statistici (router din fișier separat).
app.use('/api/statistici', statistici)

// Exercițiul 4b. Raportul jurnalului.
app.use('/api/jurnal', raportJurnal)

// Exercițiul 1c. Rută temporară de ecou, pentru punctul 1 al fișei.
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})
