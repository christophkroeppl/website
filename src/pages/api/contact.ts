import { z } from "zod"
import type { APIRoute } from "astro"
import { env as cfEnv } from "cloudflare:workers"
import { dialablePhone } from "../../lib/phone"

export const prerender = false

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  })
}

const schema = z
  .object({
    name: z.string().min(1).max(100),
    email: z.email().optional().or(z.literal("")),
    phone: z.string().max(50).optional(),
    callingCode: z
      .string()
      .regex(/^\+\d{1,3}$/)
      .optional(),
    message: z.string().min(30).max(1500),
    token: z.string().min(1),
  })
  .transform(({ callingCode, phone, ...data }) => ({
    ...data,
    phone: dialablePhone(phone, callingCode),
  }))
  .refine((data) => Boolean(data.email || data.phone), {
    message: "Email or phone required",
    path: ["email"],
  })

const requiredSettings = [
  "TURNSTILE_SECRET_KEY",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
] as const satisfies (keyof typeof cfEnv)[]

const visitorTurnstileCodes = [
  "missing-input-response",
  "invalid-input-response",
  "timeout-or-duplicate",
] as const

const turnstileCode = z
  .enum([
    ...visitorTurnstileCodes,
    "unknown",
    "missing-input-secret",
    "invalid-input-secret",
    "bad-request",
    "internal-error",
  ])
  .catch("unknown")

const siteverifyResult = z.object({
  success: z.boolean(),
  "error-codes": z.array(turnstileCode).default([]),
})

type FailureCode =
  | "SERVER_MISCONFIGURED"
  | "TURNSTILE_UNAVAILABLE"
  | "TURNSTILE_REJECTED"
  | "TELEGRAM_UNAVAILABLE"
  | "TELEGRAM_REJECTED"

type FailureDetails = {
  missing?: string[]
  reason?: "timeout" | "unreachable" | "invalid-response"
  upstreamStatus?: number
  upstreamCodes?: string[]
}

function fail(code: FailureCode, error: string, status: number, details: FailureDetails): Response {
  console.error({ event: "contact_failure", code, ...details })
  return json({ error, code }, status)
}

function requestFailure(error: unknown): "timeout" | "unreachable" {
  return error instanceof Error && error.name === "TimeoutError" ? "timeout" : "unreachable"
}

export const POST: APIRoute = async ({ request }) => {
  const missing = requiredSettings.filter((name) => !cfEnv[name])
  if (missing.length > 0) {
    return fail("SERVER_MISCONFIGURED", "Server misconfigured", 500, { missing })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: "Invalid JSON" }, 400)
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return json({ error: issue?.message ?? "Invalid input", field: issue?.path[0] }, 400)
  }
  const { name, email, phone, message, token } = parsed.data

  let verifyRes: Response
  try {
    verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: cfEnv.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(5000),
    })
  } catch (error) {
    return fail("TURNSTILE_UNAVAILABLE", "Upstream unavailable", 502, {
      reason: requestFailure(error),
    })
  }

  const verify = siteverifyResult.safeParse(await verifyRes.json().catch(() => undefined))
  if (!verify.success) {
    return fail("TURNSTILE_UNAVAILABLE", "Upstream unavailable", 502, {
      reason: "invalid-response",
      upstreamStatus: verifyRes.status,
    })
  }
  if (!verify.data.success) {
    const upstreamCodes = verify.data["error-codes"]
    if (visitorTurnstileCodes.some((code) => upstreamCodes.includes(code))) {
      return json({ error: "Turnstile failed" }, 400)
    }
    return fail("TURNSTILE_REJECTED", "Turnstile failed", 502, {
      upstreamStatus: verifyRes.status,
      upstreamCodes,
    })
  }

  const text = `New contact form message\nName: ${name}\nEmail: ${email || "-"}\nPhone: ${phone || "-"}\n\n${message}`
  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${cfEnv.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: cfEnv.TELEGRAM_CHAT_ID, text }),
        signal: AbortSignal.timeout(5000),
      },
    )
    if (!tgRes.ok) {
      return fail("TELEGRAM_REJECTED", "Failed to send", 500, { upstreamStatus: tgRes.status })
    }
  } catch (error) {
    return fail("TELEGRAM_UNAVAILABLE", "Upstream unavailable", 502, {
      reason: requestFailure(error),
    })
  }

  return json({ ok: true }, 200)
}
