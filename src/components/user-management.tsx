'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/src/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/src/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/src/components/ui/alert-dialog'
import { Input } from '@/src/components/ui/input'
import { Label } from '@/src/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select'
import { Switch } from '@/src/components/ui/switch'
import { Trash2, Pencil, Plus, UserCheck, User, FileEdit } from 'lucide-react'
import { toast } from 'sonner'

type User = {
  id: string
  email: string
  created_at: string
  last_sign_in_at: string | null
  role?: 'admin' | 'user'
  can_edit?: boolean
  can_delete?: boolean
}

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'admin' | 'user'>('user')
  const [canEdit, setCanEdit] = useState(true)
  const [canDelete, setCanDelete] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      if (res.ok) {
        setUsers(data.users)
      } else {
        toast.error(data.error || 'Failed to fetch users')
      }
    } catch (error) {
      console.error("fetch user fail: " + JSON.stringify(error))
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setRole('user')
    setCanEdit(true)
    setCanDelete(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role, can_edit: canEdit, can_delete: canDelete })
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('User created successfully')
        setCreateOpen(false)
        resetForm()
        fetchUsers()
      } else {
        toast.error(data.error || 'Failed to create user')
      }
    } catch (error) {
      console.error("create user fail:" + JSON.stringify(error))
      toast.error('Failed to create user')
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser) return
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: password || undefined, role, can_edit: canEdit, can_delete: canDelete })
      })
      if (res.ok) {
        toast.success('User updated successfully')
        setEditOpen(false)
        setSelectedUser(null)
        resetForm()
        fetchUsers()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to update user')
      }
    } catch (error) {
      console.error("update user fail:" + JSON.stringify(error))
      toast.error('Failed to update user')
    }
  }

  const handleDelete = async () => {
    if (!selectedUser) return
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('User deleted successfully')
        setDeleteOpen(false)
        setSelectedUser(null)
        fetchUsers()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete user')
      }
    } catch (error) {
      console.error("delete user fail:" + JSON.stringify(error))
      toast.error('Failed to delete user')
    }
  }

  const openEdit = (user: User) => {
    setSelectedUser(user)
    setEmail(user.email)
    setRole(user.role || 'user')
    setPassword('')
    setCanEdit(user.can_edit ?? true)
    setCanDelete(user.can_delete ?? false)
    setEditOpen(true)
  }

  const openDelete = (user: User) => {
    setSelectedUser(user)
    setDeleteOpen(true)
  }

  const PermissionToggles = () => (
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Permissions
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileEdit className="h-4 w-4 text-blue-500" />
            <div>
              <Label className="text-sm font-medium">Can Edit</Label>
              <p className="text-xs text-muted-foreground">User can edit their own notes</p>
            </div>
          </div>
          <Switch checked={canEdit} onCheckedChange={setCanEdit} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="h-4 w-4 text-red-500" />
            <div>
              <Label className="text-sm font-medium">Can Delete</Label>
              <p className="text-xs text-muted-foreground">User can delete their own notes</p>
            </div>
          </div>
          <Switch checked={canDelete} onCheckedChange={setCanDelete} />
        </div>
      </div>
  )

  if (loading) return <div>Loading users...</div>

  return (
      <div className="px-6 mt-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">User Management</h1>
            <p className="text-muted-foreground">Manage user accounts and permissions</p>
          </div>

          {/* Create Dialog */}
          <Dialog open={createOpen} onOpenChange={(open) => { setCreateOpen(open); if (!open) resetForm() }}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Create User</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create New User</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label htmlFor="create-email">Email</Label>
                  <Input id="create-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" required />
                </div>
                <div>
                  <Label htmlFor="create-password">Password</Label>
                  <Input id="create-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} />
                </div>
                <div>
                  <Label htmlFor="create-role">Role</Label>
                  <Select value={role} onValueChange={(v: 'admin' | 'user') => setRole(v)}>
                    <SelectTrigger id="create-role"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <PermissionToggles />
                <DialogFooter>
                  <Button type="submit" className="w-full">Create User</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Can Edit</TableHead><TableHead>Can Delete</TableHead><TableHead>Created</TableHead><TableHead>Last Sign In</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">No users found</TableCell>
                  </TableRow>
              ) : (
                  users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.email}</TableCell><TableCell>
                        <div className="flex items-center gap-2">
                          {user.role === 'admin' ? (
                              <><UserCheck className="h-4 w-4 text-purple-600" /><span className="rounded bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800">Admin</span></>
                          ) : (
                              <><User className="h-4 w-4 text-gray-600" /><span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">User</span></>
                          )}
                        </div>
                      </TableCell><TableCell>
                    <span className={`rounded px-2 py-1 text-xs font-medium ${user.can_edit ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.can_edit ? 'Yes' : 'No'}
                    </span>
                      </TableCell><TableCell>
                    <span className={`rounded px-2 py-1 text-xs font-medium ${user.can_delete ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.can_delete ? 'Yes' : 'No'}
                    </span>
                      </TableCell><TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell><TableCell>{user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'Never'}</TableCell><TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(user)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => openDelete(user)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                      </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={(open) => { setEditOpen(open); if (!open) resetForm() }}>
          <DialogContent>
            <DialogHeader><DialogTitle>Edit User</DialogTitle></DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="edit-password">Password (leave blank to keep current)</Label>
                <Input id="edit-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Leave blank to keep current" minLength={6} />
              </div>
              <div>
                <Label htmlFor="edit-role">Role</Label>
                <Select value={role} onValueChange={(v: 'admin' | 'user') => setRole(v)}>
                  <SelectTrigger id="edit-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <PermissionToggles />
              <DialogFooter>
                <Button type="submit" className="w-full">Update User</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete{' '}
                <span className="font-semibold">{selectedUser?.email}</span>.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
  )
}