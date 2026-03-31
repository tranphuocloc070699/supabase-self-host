import {JwtPayload} from "@supabase/auth-js/src/lib/types";

export type UserModel = {
  id:string;
  email:string;
  can_edit_note:boolean;
  can_delete_note:boolean;
  role:"user" | "admin";
}

export const userModelDummy : UserModel = {
  id: "",
  email:"",
  can_edit_note:false,
  can_delete_note:false,
  role:"user",
}

export function userModelMapper(claims? : JwtPayload ): UserModel{
  if(!claims) return userModelDummy;

  const userModel : UserModel = {
    id: claims?.sub ?? "",
    email:claims?.email ?? "",
    can_edit_note:claims?.can_edit ?? false,
    can_delete_note:claims?.can_delete ?? false,
    role:claims?.user_role ?? "user",

  }
  return userModel;
}

