'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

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
      <div className="page-header">
        <h1>Watchlist</h1>
        <Link href="/watchlist" className="nav-link">
          My Watchlist
        </Link>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies and TV shows..."
          />
          <button type="submit">Search</button>
      </form>

      {message && <p className="message">{message}</p>}

      <ul className="grid">
    {results.map((item) => (
        <li key={`${item.media_type}-${item.tmdb_id}`} className="card">
            <div className="poster">
                {item.poster_path ? (
                    <Image
                        src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                        alt={`Poster for ${item.title}`}
                        fill
                        sizes="200px"
                    />
                ) : (
                    <div className="no-poster">No poster</div>
                )}
            </div>
            <div className="card-body">
                <span className="card-title">{item.title}</span>
                <span className="card-meta">
                    {item.year || 'n/a'} · {item.media_type === 'tv' ? 'TV' : 'Movie'}
                </span>
                <button onClick={() => addToWatchList(item)}>+ Add</button>
            </div>
        </li>
    ))}
</ul>
    </main>
  );

}
  