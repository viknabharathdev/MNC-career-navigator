import { randomUUID } from 'node:crypto';

export async function recordAudit(db, actor, action, target = null) {
  await db.query('INSERT INTO admin_audit_log (id,actor_id,actor_role,action_name,target_id,occurred_at) VALUES (?,?,?,?,?,?)',
    [randomUUID(), actor.subject, actor.role_name, action, target, Date.now()]);
}
