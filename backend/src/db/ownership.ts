export const DEMO_USER_ID = "user-demo";

const DEMO_RECORD_TTL_MS = 24 * 60 * 60 * 1000;

/** Sample records have no owner and everyone sees them. Other records belong to whoever added them. */
export interface Ownership {
  ownerId?: string;
  /** MongoDB deletes the record after this time. */
  expiresAt?: Date;
}

export const ownershipFields = {
  ownerId: { type: String, index: true },
  expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
};

/** Query filter for the sample records plus the user's own. A missing owner matches null. */
export function visibleTo(userId: string) {
  return { ownerId: { $in: [null, userId] } };
}

/** The demo is public, so what a visitor adds is removed after a day. */
export function ownedBy(userId: string): Ownership {
  return userId.startsWith(DEMO_USER_ID)
    ? { ownerId: userId, expiresAt: new Date(Date.now() + DEMO_RECORD_TTL_MS) }
    : { ownerId: userId };
}
