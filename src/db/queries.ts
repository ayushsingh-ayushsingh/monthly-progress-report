import { eq, gte, lte, sql, and } from "drizzle-orm";
import { db } from "./db";
import { dailyProgress, usersAILimit, usersOtherInfo } from "./schema";

export const getUsersMonthlyData = async (userId: string, month: number, year: number) => {
    const data = await db
        .selectDistinctOn([dailyProgress.date], {
            id: dailyProgress.id,
            userId: dailyProgress.userId,
            description: dailyProgress.description,
            remark: dailyProgress.remark,
            date: dailyProgress.date,
            month: dailyProgress.month,
            year: dailyProgress.year,
            createdAt: dailyProgress.createdAt,
            updatedAt: dailyProgress.updatedAt,
        })
        .from(dailyProgress)
        .where(and(eq(dailyProgress.year, year), eq(dailyProgress.month, month), eq(dailyProgress.userId, userId)))
        .orderBy(dailyProgress.date);

    return data;
};

export const saveDailyProgress = async (payload: {
    user_id: string;
    description: string;
    remark: string;
    date: number;
    month: number;
    year: number;
}) => {
    const [result] = await db
        .insert(dailyProgress)
        .values({
            date: payload.date,
            month: payload.month,
            year: payload.year,
            userId: payload.user_id,
            remark: payload.remark,
            description: payload.description,
        })
        .onConflictDoUpdate({
            target: [dailyProgress.userId, dailyProgress.date],
            set: {
                remark: payload.remark,
                description: payload.description,
                updatedAt: new Date(),
            },
        })
        .returning();

    return result;
};

export const getUsersOtherInfoByUserId = async (userId: string) => {
    const row = await db.select().from(usersOtherInfo).where(eq(usersOtherInfo.user_id, userId)).limit(1);

    return row[0] ?? null;
};

export const saveUsersOtherInfo = async (payload: {
    user_id: string;
    heading: string;
    project_name: string;
    user_name: string;
    designation: string;
    place: string;
    totalCLTaken: number;
    totalLeaveTaken: number;
    netWorkingDays: number;
    employeeSignatureLabel: string;
    officerSignatureLabel: string;
}) => {
    const existing = await db.select().from(usersOtherInfo).where(eq(usersOtherInfo.user_id, payload.user_id)).limit(1);

    if (existing.length === 0) {
        const [inserted] = await db.insert(usersOtherInfo).values(payload).returning();
        return inserted;
    } else {
        const [updated] = await db
            .update(usersOtherInfo)
            .set({
                heading: payload.heading,
                project_name: payload.project_name,
                user_name: payload.user_name,
                designation: payload.designation,
                place: payload.place,
                totalCLTaken: payload.totalCLTaken,
                totalLeaveTaken: payload.totalLeaveTaken,
                netWorkingDays: payload.netWorkingDays,
                employeeSignatureLabel: payload.employeeSignatureLabel,
                officerSignatureLabel: payload.officerSignatureLabel,
            })
            .where(eq(usersOtherInfo.user_id, payload.user_id))
            .returning();
        return updated;
    }
};

export async function saveAIRequestWithLimit(userId: string, prompt: string, response: string) {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    return await db.transaction(async (tx) => {
        const [{ count }] = await tx
            .select({
                count: sql<number>`COUNT(*)`.as("count"),
            })
            .from(usersAILimit)
            .where(
                and(
                    eq(usersAILimit.userId, userId),
                    gte(usersAILimit.createdAt, startOfDay),
                    lte(usersAILimit.createdAt, endOfDay),
                ),
            );

        const usageCount = Number(count) || 0;

        if (usageCount >= 5) {
            throw new Error("Daily AI usage limit (5) exceeded.");
        }

        // Insert new record
        await tx.insert(usersAILimit).values({
            userId,
            prompt,
            response,
        });

        return { success: true, remaining: 50 - (usageCount + 1) };
    });
}
