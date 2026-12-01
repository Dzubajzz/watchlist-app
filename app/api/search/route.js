export async function GET(request) {
    // Read what the user searched for
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
        return Response.json({ error: 'Missing search term' }, { status: 400});
    }

    // Ask TMDB
    const url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&include_adult=false`;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}`,
            accept: 'application/json',
        },
    });

    if (!res.ok) {
        return Response.json({ error: 'TMDB request failed' }, { status: 502});
    }

    // Clean up the results
    const data = await res.json();
    const results = data.results
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item) => ({
        tmdb_id: item.id,
        media_type: item.media_type,
        title: item.title || item.name,
        poster_path: item.poster_path,
        year: (item.release_date || item.first_air_date || '').slice(0, 4), 
    }));

    // Send them back
    return Response.json(results);
}
