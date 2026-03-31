"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs"
import { UserModel } from "@/src/models/user.model"

interface UserInfoDialogProps {
  children: React.ReactNode
  userData: UserModel
  claimsData: Record<string, unknown> | null | undefined
}

function JsonViewer({ value }: { value: unknown }) {
  return (
    <pre className="max-h-96 overflow-auto rounded-md border bg-stone-50 p-4 font-mono text-xs leading-5 text-stone-700">
      {JSON.stringify(value, null, 2)}
    </pre>
  )
}

export function UserInfoDialog({
  children,
  userData,
  claimsData,
}: UserInfoDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>
            Inspect mapped user data and raw auth claims.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="userData" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="userData">userData</TabsTrigger>
            <TabsTrigger value="claimsData">claimsData</TabsTrigger>
          </TabsList>

          <TabsContent value="userData">
            <JsonViewer value={userData} />
          </TabsContent>

          <TabsContent value="claimsData">
            <JsonViewer value={claimsData ?? null} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
