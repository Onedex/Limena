import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const PRIMARY_ADMIN_EMAIL = (
  process.env['ADMIN_EMAIL']?.trim() || 'yudhajakharia@gmail.com'
).toLowerCase();

export async function getOrCreateUser(
  uid: string,
  email: string,
  name: string,
) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing[0]) {
      const nextRole =
        normalizedEmail === PRIMARY_ADMIN_EMAIL ? 'ADMIN' : existing[0].role;
      const updated = await db
        .update(users)
        .set({
          email: normalizedEmail || existing[0].email,
          name: name || existing[0].name,
          role: nextRole,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const totalUsersResult = await db.select({ value: count() }).from(users);
    const totalUsers = Number(totalUsersResult[0]?.value ?? 0);
    const initialRole =
      normalizedEmail === PRIMARY_ADMIN_EMAIL || totalUsers === 0
        ? 'ADMIN'
        : 'USER';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        name: name || 'Pengguna LIMENA',
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          name: name || 'Pengguna LIMENA',
          updatedAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Gagal memproses profil pengguna.', { cause: error });
  }
}
