import { boolean, text, pgTable, timestamp, uuid, varchar, integer, uniqueIndex, numeric } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => /* @__PURE__ */ new Date())
        .notNull(),
});

export const session = pgTable("session", {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .$onUpdate(() => /* @__PURE__ */ new Date())
        .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .$onUpdate(() => /* @__PURE__ */ new Date())
        .notNull(),
});

export const verification = pgTable("verification", {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => /* @__PURE__ */ new Date())
        .notNull(),
});

export const dailyProgress = pgTable(
    "daily_progress",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: text("user_id")
            .references(() => user.id, { onDelete: "cascade" })
            .notNull(),

        description: varchar({ length: 1000 }),
        remark: varchar({ length: 1000 }),

        date: integer().default(1).notNull(),
        month: integer().default(1).notNull(),
        year: integer().default(2000).notNull(),

        createdAt: timestamp({ withTimezone: true }).defaultNow(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => /* @__PURE__ */ new Date()),
    },
    (table) => ({
        uniqueUserDate: uniqueIndex("unique_user_date").on(table.userId, table.date),
    }),
);

export const usersOtherInfo = pgTable("users_other_info", {
    id: uuid().primaryKey().defaultRandom(),
    user_id: text("user_id")
        .references(() => user.id, { onDelete: "cascade" })
        .notNull(),

    heading: varchar({ length: 1000 }).notNull().default("Monthly Report"),
    project_name: varchar({ length: 1000 }).notNull().default("Pradhan Mantri Awas Yojna - Urban"),

    user_name: varchar({ length: 1000 }).notNull().default("Ayush Singh"),
    designation: varchar({ length: 1000 }).notNull().default("CLTC Expert"),
    place: varchar({ length: 1000 }).notNull().default("Jashpur"),

    totalCLTaken: integer().default(0).notNull(),
    totalLeaveTaken: integer().default(0).notNull(),
    netWorkingDays: integer().default(0).notNull(),

    employeeSignatureLabel: varchar({ length: 1000 }).notNull().default("Signature of Employee"),
    officerSignatureLabel: varchar({ length: 1000 }).notNull().default("Signature of NODAL OFFICER with seal"),

    createdAt: timestamp({ withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => /* @__PURE__ */ new Date()),
});

export const usersAILimit = pgTable("users_ai_limit", {
    id: uuid().primaryKey().defaultRandom(),
    userId: text("user_id")
        .references(() => user.id, { onDelete: "cascade" })
        .notNull(),
    prompt: varchar({ length: 4000 }).notNull(),
    response: varchar({ length: 8000 }),
    createdAt: timestamp({ withTimezone: true }).defaultNow(),
    requestDate: timestamp("request_date").notNull().defaultNow(),
});
