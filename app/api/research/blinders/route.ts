import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/require-auth'

// GET /api/research/blinders — every Blinders target video, grouped for the
// Research tab. Read-only reference data pulled once from Grok (see
// bpe_blinders_research migration); promoting a video to Content Command goes
// through the normal POST /api/content codepath, not this route.
export async function GET() {
  const { supabase, unauthorized } = await requireAuth()
  if (unauthorized) return unauthorized

  const { data, error } = await supabase
    .from('bpe_blinders_research')
    .select('id, category, rank_in_category, title, channel, views, uploaded_at, length_label, is_short, video_url, promoted_content_id')
    .order('category', { ascending: true })
    .order('views', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data ?? [])
}

// PATCH /api/research/blinders — mark a video as promoted once it's been
// turned into a Content Command card, so the Research tab doesn't offer the
// same "Add to Content Command" action twice.
export async function PATCH(req: NextRequest) {
  const { supabase, unauthorized } = await requireAuth()
  if (unauthorized) return unauthorized

  const body = await req.json().catch(() => null)
  if (!body?.id || !body?.promoted_content_id) {
    return NextResponse.json({ error: 'id and promoted_content_id are required' }, { status: 400 })
  }

  const { error } = await supabase
    .from('bpe_blinders_research')
    .update({ promoted_content_id: body.promoted_content_id })
    .eq('id', body.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
