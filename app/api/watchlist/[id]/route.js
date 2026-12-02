import { supabase } from '@/lib/supabase';

// PUT /api/watchlist/[id] –> update status, rating or notes
export async function PUT(request, { params }) {
    const { id } = await params;

    let body;
    try { 
        body = await request.json();
    } catch {
        return Response.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const updates = {};
    if (body.status !== undefined) updates.status = body.status;
    if (body.rating !== undefined) updates.rating = body.rating;
    if (body.notes !== undefined) updates.notes = body.notes;

    if (Object.keys(updates).length === 0) {
        return Response.json({ error: 'Nothing to update' }, { status: 400 });
    }

    const { data, error } = await supabase
    .from('watchlist')
    .update(updates)
    .eq('id', id)
    .select()
    .maybeSingle();

    if (error) {
        if (error.code === '23514') {
            return Response.json({ error: 'Invalid status or rating' }, { status: 400});
        }
        return Response.json({ error: error.message }, { status:500 });
    }

    if (!data) {
        return Response.json({ error: 'Title not found' }, { status: 404 });
    }
    return Response.json(data);
}

// DELETE /api/watchlist/[id]
export async function DELETE(request, {params}) {
    const {id} = await params;

    const {data, error} = await supabase
    .from('watchlist')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

    if (error) {
        return Response.json({ error: error.message }, { status: 500});
    }

    if (!data) {
        return Response.json({ error: 'Title not found.' }, { status: 404 });
    }

    return Response.json({ deleted: data});
}