import { useEffect, useState } from 'react'
import { getDestinatii, postDestinatie, patchVizitat } from './api/destinatii.js'
import {
  getNevizitate,
  totalZile,
  stergeDestinatie,
} from './utils/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import Cautare from './components/Cautare.jsx'
import './App.css'

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')
  const [pagina, setPagina] = useState(1)
  const [totalPagini, setTotalPagini] = useState(1)

  useEffect(() => {
    async function incarca() {
      try {
        const raspuns = await getDestinatii(pagina)
        setDestinatii(raspuns.data)
        setTotalPagini(raspuns.pages)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [pagina])

  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
    } catch (error) {
      setEroare(error.message)
    }
  }

  // Întoarce true dacă destinația a ajuns pe server, ca formularul să se golească
  async function handleAdd(destinatie) {
    setSeTrimite(true)
    try {
      const salvata = await postDestinatie(destinatie)
      setDestinatii((curent) => [...curent, salvata])
      return true
    } catch (error) {
      setEroare(error.message)
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  function handleDelete(id) {
    setDestinatii((curent) => stergeDestinatie(curent, id))
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare">Se încarcă destinațiile...</p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare eroare">A apărut o eroare: {eroare}</p>
      </main>
    )
  }

  // Rezumatul descrie toată aplicația, deci se calculează din lista completă
  const nevizitate = getNevizitate(destinatii)

  // Doar lista afișată se filtrează
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) || d.tara.toLowerCase().includes(text),
  )

  return (
    <main>
      <h1>City Explorer</h1>
      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      <Cautare valoare={cautare} onChange={setCautare} />
      {destinatii.length === 0 ? (
        <p className="gol">Nu ai încă nicio destinație. Adaug-o pe prima din formularul de mai sus.</p>
      ) : afisate.length === 0 ? (
        <p className="gol">Niciun rezultat pentru «{cautare.trim()}».</p>
      ) : (
        <ListaDestinatii
          destinatii={afisate}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}
      <div className="paginare">
        <button
          type="button"
          onClick={() => setPagina((p) => p - 1)}
          disabled={pagina === 1}
        >
          Înapoi
        </button>
        <span>pagina {pagina} din {totalPagini}</span>
        <button
          type="button"
          onClick={() => setPagina((p) => p + 1)}
          disabled={pagina === totalPagini}
        >
          Înainte
        </button>
      </div>
    </main>
  )
}
