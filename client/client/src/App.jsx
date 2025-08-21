import { useEffect, useState } from 'react'
import './App.css'

function Step({ data }) {
  if (!data) return null;
  return (
    <div className="step">
      {data.value}
    </div>
  );
}

function App() {
  const [doc1, setDoc1] = useState(null)
  const [doc2, setDoc2] = useState(null)
  const [doc3, setDoc3] = useState(null)

  useEffect(() => {
    let cancelled = false;
    async function fetchInSequence() {
      try {
        const r1 = await fetch('/api/step/1');
        const d1 = await r1.json();
        if (cancelled) return; setDoc1(d1);

        const r2 = await fetch('/api/step/2');
        const d2 = await r2.json();
        if (cancelled) return; setDoc2(d2);

        const r3 = await fetch('/api/step/3');
        const d3 = await r3.json();
        if (cancelled) return; setDoc3(d3);
      } catch (e) {
        console.error('Failed to fetch steps', e);
      }
    }
    fetchInSequence();
    return () => { cancelled = true; }
  }, [])

  return (
    <div style={{ display: 'flex', gap: '1rem', fontSize: '2rem' }}>
      <Step data={doc1} />
      <Step data={doc2} />
      <Step data={doc3} />
    </div>
  )
}

export default App
