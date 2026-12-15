import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

// Cifrele se calculează pe server, în SQL (COUNT și SUM), la ruta /api/statistici.
export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [cifre, setCifre] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    async function incarca() {
      try {
        const date = await getStatistici(prag, tara.trim())
        setCifre(date)
        setEroare(null)
      } catch (err) {
        setEroare(err.message)
      }
    }
    incarca()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>
      <label>
        Cel puțin{' '}
        <input type="number" min="1" value={prag} onChange={(e) => setPrag(e.target.value)} />{' '}
        zile
      </label>{' '}
      <label>
        Țara{' '}
        <input type="text" value={tara} placeholder="toate" onChange={(e) => setTara(e.target.value)} />
      </label>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && cifre && (
        <ul>
          <li>Destinații: {cifre.destinatii}</li>
          <li>Total zile: {cifre.zile}</li>
          <li>Media: {cifre.medie} zile</li>
        </ul>
      )}
    </section>
  )
}
