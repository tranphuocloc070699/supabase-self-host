import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/src/utils/supabase.server'
import { createAdminClient } from '@/src/utils/supabase.admin'
import {logger} from "@/src/libs/logger";

// Helper to check if user is admin
async function requireAdmin() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data } = await supabase.auth.getClaims()

  if (data?.claims?.user_role !== 'admin') {
    throw new Error('Admin access required')
  }

  return user
}

// GET - List all users
export async function GET(request: NextRequest) {
  const requestId = request.headers.get('x-request-id') ?? crypto.randomUUID();

  logger.info('admin.users.list.start', { requestId });

  try {
    const adminUser = await requireAdmin();

    logger.info('admin.users.list.authorized', {
      requestId,
      userId: adminUser.id,
    });

    const supabaseAdmin = await createAdminClient();


    logger.info('admin.users.list.fetched', {
      requestId,
      userId: adminUser.id,
    });

    const resp = await supabaseAdmin.from("users_with_roles").select("*");
    return NextResponse.json({ users:resp.data });

  } catch (error: any) {
    // Auth failures — warn, not error (expected behavior)
    if (error.message === 'Not authenticated') {
      logger.warn('admin.users.list.unauthorized', { requestId });
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (error.message === 'Admin access required') {
      logger.warn('admin.users.list.forbidden', { requestId });
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Unexpected failure — error level
    logger.error('admin.users.list.failed', {
      requestId,
      error: error.message,
      stack: error.stack,
    });

    return NextResponse.json(
        { error: error.message || 'Failed to fetch users' },
        { status: 500 }
    );
  }
}
// POST - Create new user
export async function POST(request: NextRequest) {
  try {
    await requireAdmin()

    const body = await request.json()
    const { email, password, role = 'user' } = body

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
          { error: 'Email and password are required' },
          { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
          { error: 'Password must be at least 6 characters' },
          { status: 400 }
      )
    }

    if (!['admin', 'user'].includes(role)) {
      return NextResponse.json(
          { error: 'Role must be either "admin" or "user"' },
          { status: 400 }
      )
    }

    const supabaseAdmin = await createAdminClient()


    // Create user
    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,  // ✅ Auto-confirm email
      user_metadata: {
        created_by_admin: true
      }
    })

    if (userError) {
      console.error('Create user error:', userError)
      return NextResponse.json(
          { error: userError.message },
          { status: 400 }
      )
    }

    const { error: roleError } = await supabaseAdmin
    .from('user_roles')
    .update({ role })  // ✅ UPDATE
    .eq('user_id', userData.user.id)

    if (roleError) {
      console.error('Update role error:', roleError)
      // Rollback: delete user if role update fails
      await supabaseAdmin.auth.admin.deleteUser(userData.user.id)
      return NextResponse.json(
          { error: 'Failed to assign role' },
          { status: 500 }
      )
    }

    return NextResponse.json({
      user: {
        id: userData.user.id,
        email: userData.user.email,
        role
      }
    })
  } catch (error: any) {
    console.error('POST /api/admin/users error:', error)

    if (error.message === 'Not authenticated') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (error.message === 'Admin access required') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(
        { error: error.message || 'Failed to create user' },
        { status: 500 }
    )
  }
}