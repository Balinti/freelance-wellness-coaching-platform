import { NextRequest, NextResponse } from 'next/server'
import { getAdminSupabaseClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    // Get user from auth header
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const supabase = getAdminSupabaseClient()

    if (!supabase) {
      return NextResponse.json(
        { error: 'Storage not configured' },
        { status: 503 }
      )
    }

    // Verify the user
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      )
    }

    const { storagePath } = await request.json()

    if (!storagePath) {
      return NextResponse.json(
        { error: 'Missing storagePath' },
        { status: 400 }
      )
    }

    // Check if user owns the asset or is coach/admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    const isCoachOrAdmin = profile?.role === 'coach' || profile?.role === 'admin'

    if (!isCoachOrAdmin) {
      // Verify user owns this asset
      const { data: asset } = await supabase
        .from('video_assets')
        .select('submission_id, video_submissions!inner(user_id)')
        .eq('storage_path', storagePath)
        .single()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const assetData = asset as any
      if (!assetData || assetData.video_submissions?.user_id !== user.id) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    // Generate signed URL (5 minute expiry)
    const { data, error } = await supabase.storage
      .from('user-videos')
      .createSignedUrl(storagePath, 300)

    if (error) {
      console.error('Error creating signed URL:', error)
      return NextResponse.json(
        { error: 'Failed to generate signed URL' },
        { status: 500 }
      )
    }

    return NextResponse.json({ signedUrl: data.signedUrl })
  } catch (error) {
    console.error('Sign URL error:', error)
    return NextResponse.json(
      { error: 'Failed to generate signed URL' },
      { status: 500 }
    )
  }
}
