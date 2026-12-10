import { type AuthSession, AuthSessionSchema, type User, UserSchema } from "@retaileye/shared"

/**
 * Typed mock user fixtures validated against @retaileye/shared UserSchema.
 * Any schema change in packages/shared immediately surfaces via tsc and Zod.
 */
export const MOCK_USERS: readonly User[] = UserSchema.array().parse([
  {
    id: "usr-admin-01",
    email: "admin@retaileye.vn",
    fullName: "Trần Minh Quản",
    role: "ADMIN",
  },
  {
    id: "usr-mgr-01",
    email: "manager.q1@retaileye.vn",
    fullName: "Nguyễn Thị Lan",
    role: "STORE_MANAGER",
    storeId: "store-hcm-01",
  },
  {
    id: "usr-chain-01",
    email: "chain@retaileye.vn",
    fullName: "Hoàng Thu E",
    role: "CHAIN_MANAGER",
  },
  {
    id: "usr-staff-01",
    email: "staff.q1@retaileye.vn",
    fullName: "Lê Hoàng Nam",
    role: "STAFF",
    storeId: "store-hcm-01",
  },
  {
    id: "usr-staff-02",
    email: "staff.q3@retaileye.vn",
    fullName: "Phạm Thu Hà",
    role: "STAFF",
    storeId: "store-hcm-03",
  },
])

export function createMockUser(overrides: Partial<User> = {}): User {
  const index = Math.floor(Math.random() * 10_000)
  return UserSchema.parse({
    id: `usr-${index}`,
    email: `user.${index}@retaileye.vn`,
    fullName: `Nhân viên ${index}`,
    role: "STAFF",
    storeId: "store-hcm-01",
    ...overrides,
  })
}

export function createMockAuthSession(user: User = MOCK_USERS[1]!): AuthSession {
  return AuthSessionSchema.parse({
    accessToken: `mock-access-token-${user.id}`,
    refreshToken: `mock-refresh-token-${user.id}`,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    user,
  })
}

/**
 * Lightweight in-memory store for interactive UI prototyping without a database.
 */
export function createMockUserStore(initialUsers: readonly User[] = MOCK_USERS) {
  let users: User[] = [...initialUsers]

  return {
    list(): readonly User[] {
      return users
    },
    findById(id: string): User | undefined {
      return users.find((user) => user.id === id)
    },
    findByEmail(email: string): User | undefined {
      return users.find((user) => user.email.toLowerCase() === email.toLowerCase())
    },
    create(input: Partial<User>): User {
      const created = createMockUser(input)
      users = [created, ...users]
      return created
    },
    reset(): void {
      users = [...initialUsers]
    },
  }
}
