import React, { useState } from 'react'
import './App.css'

const App = () => {
  const [cat, setCat] = useState(null)
  const [banList, setBanList] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('Click Discover to meet a random cat.')

  const isBanned = (breed) => {
    return [breed.name, breed.origin, breed.life_span].some((value) =>
      banList.includes(value)
    )
  }

  const discoverCat = async () => {
    setLoading(true)
    setMessage('')

    try {
      const breedResponse = await fetch('https://api.thecatapi.com/v1/breeds')
      const breeds = await breedResponse.json()
      const allowedBreeds = breeds.filter((breed) => !isBanned(breed))
      const breed = allowedBreeds[Math.floor(Math.random() * allowedBreeds.length)]

      if (breed) {
        const imageResponse = await fetch(
          `https://api.thecatapi.com/v1/images/search?breed_ids=${breed.id}`
        )
        const imageData = await imageResponse.json()
        const image = imageData[0]?.url
        const foundCat = {
          id: `${breed.id}-${Date.now()}`,
          image: image,
          name: breed.name,
          origin: breed.origin,
          lifeSpan: breed.life_span,
          temperament: breed.temperament,
        }

        setCat(foundCat)
        setHistory((previousHistory) => [foundCat, ...previousHistory])
      } else {
        setMessage('No new cat matched your ban list. Remove a banned value and try again.')
      }
    } catch (error) {
      setMessage('Something went wrong while fetching a cat.')
    }

    setLoading(false)
  }

  const addBan = (value) => {
    if (!banList.includes(value)) {
      setBanList((previousBanList) => [...previousBanList, value])
    }
  }

  const removeBan = (value) => {
    setBanList((previousBanList) =>
      previousBanList.filter((bannedValue) => bannedValue !== value)
    )
  }

  return (
    <div className="App">
      <main className="main">
        <section className="discover-panel">
          <p className="eyebrow">Veni Vici</p>
          <h1>Discover Cat Breeds</h1>
          <button className="discover-button" onClick={discoverCat} disabled={loading}>
            {loading ? 'Discovering...' : 'Discover'}
          </button>

          {message && <p className="message">{message}</p>}

          {cat && (
            <div className="cat-card">
              <img src={cat.image} alt={cat.name} />
              <div className="cat-info">
                <button onClick={() => addBan(cat.name)}>{cat.name}</button>
                <button onClick={() => addBan(cat.origin)}>{cat.origin}</button>
                <button onClick={() => addBan(cat.lifeSpan)}>{cat.lifeSpan} years</button>
                <p>{cat.temperament}</p>
              </div>
            </div>
          )}
        </section>

        <aside className="sidebar">
          <section>
            <h2>Ban List</h2>
            {banList.length === 0 ? (
              <p className="empty">Click a cat detail to ban it.</p>
            ) : (
              <div className="pill-list">
                {banList.map((value) => (
                  <button key={value} onClick={() => removeBan(value)}>
                    {value}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2>History</h2>
            {history.length === 0 ? (
              <p className="empty">Cats you discover will appear here.</p>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div className="history-item" key={`${item.id}-${item.name}`}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.origin}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </main>
    </div>
  )
}

export default App
