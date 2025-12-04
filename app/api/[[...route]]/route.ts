import { Hono } from "hono";
import { handle } from "hono/vercel";
import { logger } from "hono/logger";

import {
    getUsersMonthlyData,
    saveAIRequestWithLimit,
    saveDailyProgress,
    getUsersOtherInfoByUserId,
    saveUsersOtherInfo,
} from "@/src/db/queries";
import { auth } from "@/lib/auth";
import { getAIResponse } from "@/lib/ai-response";

export const app = new Hono();
app.use(logger());

const router = app
    .basePath("/api")
    .on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw))
    .get("/monthlyReport/:userId/:month/:year", async (c) => {
        try {
            const { userId, month, year } = c.req.param();
            if (!userId || !month || !year) return c.json({ success: false, message: "Missing params" }, 400);
            const monthlyReport = await getUsersMonthlyData(userId, Number(month), Number(year));
            return c.json({ success: true, monthlyReport });
        } catch (error) {
            console.error(error);
            return c.json({ success: false, message: "Failed to fetch report" }, 500);
        }
    })
    .post("/saveDailyProgress", async (c) => {
        try {
            const body = await c.req.json();
            const inserted = await saveDailyProgress(body);
            return c.json({ success: true, data: inserted });
        } catch (err) {
            console.error(err);
            return c.json({ success: false, message: "Server error" }, 500);
        }
    })
    .get("/usersOtherInfo/:userId", async (c) => {
        try {
            const { userId } = c.req.param();
            if (!userId) return c.json({ success: false, message: "Missing userId" }, 400);
            const row = await getUsersOtherInfoByUserId(userId);
            return c.json({ success: true, data: row ?? null });
        } catch (err) {
            console.error(err);
            return c.json({ success: false, message: "Server error" }, 500);
        }
    })
    .post("/usersOtherInfo", async (c) => {
        try {
            const body = await c.req.json();
            const inserted = await saveUsersOtherInfo(body);
            return c.json({ success: true, data: inserted });
        } catch (err) {
            console.error(err);
            return c.json({ success: false, message: "Server error" }, 500);
        }
    })
    .post("/getAIResponse", async (c) => {
        try {
            const { prompt, userId } = await c.req.json();
            if (!userId || !prompt) return c.json({ success: false, message: "User Id and Prompt required" }, 400);

            const aiResponse = await getAIResponse(prompt);
            const result = await saveAIRequestWithLimit(userId, prompt, aiResponse);

            return c.json({ success: true, response: aiResponse, remaining: result.remaining });
        } catch (err) {
            if (`${err}`.includes("limit")) {
                return c.json({ success: false, message: "Limit exceeded!" }, 429);
            }
            console.error(err);
            return c.json({ success: false, message: "Server error" }, 500);
        }
    });

// IMPORTANT: if your server-side libraries need Node.js APIs (Drizzle, native DB drivers, some auth libs),
// set the runtime to 'nodejs' — otherwise you can try 'edge' if everything is Web-API compatible.
export const runtime = "nodejs";

// Export route handlers expected by Next.js App Router:
export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const PATCH = handle(app);
export const OPTIONS = handle(app);
export const HEAD = handle(app);

export type AppType = typeof router;
