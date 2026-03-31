import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/src/utils/supabase.server'
import { createAdminClient } from '@/src/utils/supabase.admin'
import {UUID} from "node:crypto";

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

// PATCH - Update user
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const {id : userId} = await params
    const body = await request.json()
    const { email, password, role, can_edit, can_delete  } = body

    const supabaseAdmin = await createAdminClient()

    // Update auth user (email and/or password)
    const updateData: any = {}
    if (email) updateData.email = email
    if (password && password.length >= 6) updateData.password = password

    if (Object.keys(updateData).length > 0) {
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
          userId,
          updateData
      )

      if (authError) {
        console.error('Update auth user error:', authError)
        return NextResponse.json(
            { error: authError.message },
            { status: 400 }
        )
      }
    }

    // Update role
    if (role && ['admin', 'user'].includes(role)) {
      const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .update({ role,can_edit,can_delete })
      .eq('user_id', userId)

      if (roleError) {
        console.error('Update role error:', roleError)
        return NextResponse.json(
            { error: 'Failed to update role' },
            { status: 500 }
        )
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('PATCH /api/admin/users/[id] error:', error)

    if (error.message === 'Not authenticated') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (error.message === 'Admin access required') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(
        { error: error.message || 'Failed to update user' },
        { status: 500 }
    )
  }
}

// DELETE - Delete user
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireAdmin()

    const {id : userId} = await params
    console.log(`userId: ${userId}`);

    // Prevent admin from deleting themselves
    if (currentUser.id === userId) {
      return NextResponse.json(
          { error: 'You cannot delete your own account' },
          { status: 400 }
      )
    }

    const supabaseAdmin = await createAdminClient()

    // ✅ Just pass the string directly (no casting needed)
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

    if (error) {
      console.error('Delete user error:', error)
      return NextResponse.json(
          { error: error.message },
          { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('DELETE /api/admin/users/[id] error:', error)

    if (error.message === 'Not authenticated') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (error.message === 'Admin access required') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(
        { error: error.message || 'Failed to delete user' },
        { status: 500 }
    )
  }
}