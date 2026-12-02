'use client';

import { useState, useEffect} from 'react';
import Link from 'next/link';

export default function WatchlistPage() 
{
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState('Loading...');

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

    return (
        <main>
            <h1>My Watchlist</h1>
            <Link href="/">← Back to search</Link>

            {message && <p>{message}</p>}

            <ul>
                {items.map((item) => (
                    <li key={item.id}>
                        <strong>{item.title}</strong> · {item.media_type === 'tv' ? 'TV' : 'Movie'}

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
                                    <option key={n} value={n}>{n} ★</option>
                                ))}
                            </select>

                            <button onClick={() => deleteItem(item.id)}>Remove</button>
                        </li>
                ))}
            </ul>
        </main>
    );


}