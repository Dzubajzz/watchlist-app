'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');

  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;

    setMessage('Searching...');
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error);
      return;
    }

    setResults(data);
    setMessage(data.length === 0 ? 'No results found.' : '');

  }

  async function addToWatchList(item) {
    const res = await fetch(`/api/watchlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    const data = await res.json();

    setMessage(res.ok ? `Added "${item.title}" to your watchlist!` : data.error);

  }

  return (
    <main>
      <h1>Watchlist</h1>
      <Link href="/watchlist">My Watchlist</Link>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies and TV shows..."
          />
          <button type="submit">Search</button>
      </form>

      {message && <p>{message}</p>}

      <ul>
        {results.map((item) => (
          <li key={`${item.media_type}-${item.tmdb_id}`}>
            {item.title} ({item.year || 'n/a'}) · {item.media_type === 'tv' ? 'TV' : 'Movie'}
            <button onClick={() => addToWatchList(item)}>Add</button>
          </li>
        ))}
      </ul>
    </main>
  );

}
  