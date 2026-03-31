import {Database} from "@/src/models/database.type"

export type Note = Database["public"]["Tables"]["notes"]["Row"]

export type Result<T> = {
  success: boolean,
  error?:string;
  message?:string;
  data?:T
}


