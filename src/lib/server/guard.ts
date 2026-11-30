import { cookies } from "next/headers";
import { readSession, SESSION_COOKIE } from "./auth";
import { getUsers, type User } from "./store";

export type PublicUser = Omit<User, "passwordHash">;
export const toPublic = ({ passwordHash: _p, ...u }: User): PublicUser => u;

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const uid = await readSession(token);
  if (!uid) return null;
  return (await getUsers()).find((u) => u.id === uid) ?? null;
}
