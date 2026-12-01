import { supabase } from '@/lib/supabase';

// GET /api/watchlist –> return everything on the list
export async function GET() {
    const { data, error } = await supabase
        .from('watchlist')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        return Response.json({ error: error.message }, { status: 500});
    }

    return Response.json(data);
}

// POST /api/watchlist –> add a title
export async function POST(request) {
    const body = await request.json();
    const { tmdb_id, media_type, title, poster_path } = body;

    if (!tmdb_id || !media_type || !title) {
        return Response.json(
            { error: 'tmdb_id, media_type and title are required' },
            { status: 400 }
        );
    }

    const { data, error } = await supabase
    .from('watchlist')
    .insert({ tmdb_id, media_type, title, poster_path })
    .select()
    .single();

    if (error) {
        if (error.code === '23505') {
            return Response.json({ error: 'Already on your watchlist' }, { status: 409 });
        }
        return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json(data, { status: 201 });
}