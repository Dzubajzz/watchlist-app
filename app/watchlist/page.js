'use client';

import { useState, useEffect} from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function WatchlistPage() 
{
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState('Loading...');
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        let ignore = false;

        async function loadWatchlist() {
            const res = await fetch('/api/watchlist');
            const data = await res.json();
            if (ignore) return;

            if (!res.ok) {
                setMessage(data.error);
                return;
            }

            setItems(data);
            setMessage(data.length === 0 ? 'Your watchlist is empty.' : '');
        }

        loadWatchlist();

        return () => {
            ignore = true;
        };
    }, []);

    async function updateItem(id, changes)
    {
        const res = await fetch(`/api/watchlist/${id}`, 
            {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(changes),
            }
        );
        const data = await res.json();

        if (!res.ok)
        {
            setMessage(data.error);
            return;
        }

        setItems(items.map((item) => (item.id === id ? data : item)));
    }

    async function deleteItem(id)
    {
        const res = await fetch(`/api/watchlist/${id}`, {method: 'DELETE'});

        if (!res.ok)
        {
            const data = await res.json();
            setMessage(data.error);
            return;
        }

        setItems(items.filter((item) => item.id !== id));
    }

    const shown = items.filter((item) => filter === 'all' || item.status === filter);

    return (
        <main>
            <div className="page-header">
                <h1>My Watchlist</h1>
                <Link href="/" className="nav-link">← Back to search</Link>
            </div>

            <div className="filter">
                <label htmlFor="filter">Filter by status:</label>
                <select
                    className="filter-select"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    >
                    <option value="plan_to_watch">Plan to watch</option>
                    <option value="watching">Watching</option>
                    <option value="watched">Watched</option>
                    <option value="all">All</option>
                </select>
            </div>
            {message && <p className="message">{message}</p>}

            <ul className="grid">
                    {shown.map((item) => (
                    <li key={item.id} className="card">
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
                        <span className="card-meta">{item.media_type === 'tv' ? 'TV' : 'Movie'}</span>

                        <select
                            value={item.status}
                            onChange={(e) => updateItem(item.id, { status: e.target.value })}
                            >
                            <option value="plan_to_watch">Plan to watch</option>
                            <option value="watching">Watching</option>
                            <option value="watched">Watched</option>
                        </select>

                        <select
                            value={item.rating ?? ''}
                            onChange={(e) =>
                            updateItem(item.id, {
                            rating: e.target.value === '' ? null : Number(e.target.value),
                         })
                        }
                        >
                        <option value="">No rating</option>
                            {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{'★'.repeat(n)}</option>
                        ))}
                        </select>

                        <textarea
                            placeholder="Notes..."
                            defaultValue={item.notes ?? ''}
                            onBlur={(e) => {
                                if (e.target.value !== (item.notes ?? '')) {
                                    updateItem(item.id, { notes: e.target.value });
                                }
                            }}
                        />

                <button className="remove-button" onClick={() => deleteItem(item.id)}>
                    Remove
                </button>
            </div>
        </li>
    ))}
</ul>
        </main>
    );


}