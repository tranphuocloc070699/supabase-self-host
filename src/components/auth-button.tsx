import Link from "next/link";
import { Button } from "./ui/button";
import { createClient } from "@/src/utils/supabase.server";
import { LogoutButton } from "./logout-button";
import { UserInfoDialog } from "./user-info-dialog";
import { userModelMapper } from "@/src/models/user.model";
import { logger } from "@/src/libs/logger";
import { LogEvents } from "@/src/utils/constants";

export async function AuthButton() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    // Unexpected auth error — this shouldn't happen, surface it
    logger.error(LogEvents.auth.getClaims, {
      error,
      context: { component: 'AuthButton' },
    });
    return <SignedOutButtons />;
  }

  logger.debug(LogEvents.auth.getClaims, {
    userId: data?.claims?.sub,
   component: 'AuthButton' ,
  });

  const user = userModelMapper(data?.claims);

  return user ? (
      <div className="flex items-center gap-2 text-sm">
        <UserInfoDialog userData={user} claimsData={data?.claims}>
          <button className="hover:underline cursor-pointer">{user.email}</button>
        </UserInfoDialog>
        <LogoutButton />
      </div>
  ) : (
      <SignedOutButtons />
  );
}

function SignedOutButtons() {
  return (
      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href="/auth/login">Sign in</Link>
        </Button>
        <Button asChild size="sm" variant="default">
          <Link href="/auth/sign-up">Sign up</Link>
        </Button>
      </div>
  );
}