import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { env } = vi.hoisted(() => ({
  env: {
    TURNSTILE_SECRET_KEY: "turnstile-secret-value",
    TELEGRAM_BOT_TOKEN: "bot-token-value",
    TELEGRAM_CHAT_ID: "chat-id-value",
  } as Record<string, string | undefined>,
}))

vi.mock("cloudflare:workers", () => ({ env }))

import { POST } from "../src/pages/api/contact"

const valid = {
  name: "Ada",
  email: "ada@example.com",
  message: "A message that is definitely longer than thirty characters.",
  token: "visitor-token-value",
}

const withPhone = { ...valid, phone: "0664 1234567", callingCode: "+43" }

const unloggable = [
  valid.name,
  valid.email,
  "definitely longer",
  valid.token,
  "0664",
  "1234567",
  "203.0.113.7",
  "turnstile-secret-value",
  "bot-token-value",
  "chat-id-value",
  "https://",
]

function request(body: unknown): Request {
  return new Request("https://example.com/api/contact/", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.7" },
    body: JSON.stringify(body),
  })
}

const fetchMock = vi.fn()
const logMock = vi.fn()

const turnstileResult = (body: unknown) => () => Promise.resolve(Response.json(body))
const turnstileOk = turnstileResult({ success: true })

function leakyError(name: string): Error {
  const error = new Error(
    `failed: https://api.telegram.org/botbot-token-value/sendMessage ${JSON.stringify(withPhone)}`,
    { cause: { chat: "chat-id-value", secret: "turnstile-secret-value" } },
  )
  error.name = name
  return error
}

beforeEach(() => {
  env.TURNSTILE_SECRET_KEY = "turnstile-secret-value"
  env.TELEGRAM_BOT_TOKEN = "bot-token-value"
  env.TELEGRAM_CHAT_ID = "chat-id-value"
  logMock.mockReset()
  vi.stubGlobal("console", new Proxy({}, { get: () => logMock }))
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("POST /api/contact", () => {
  it("accepts a valid submission", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }))
    const response = await POST({ request: request(valid) } as never)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("rejects invalid JSON", async () => {
    const response = await POST({
      request: new Request("https://example.com/api/contact/", {
        method: "POST",
        body: "not json",
      }),
    } as never)
    expect(response.status).toBe(400)
  })

  it("rejects a misconfigured deployment before parsing the body", async () => {
    delete env.TURNSTILE_SECRET_KEY
    const response = await POST({
      request: new Request("https://example.com/api/contact/", {
        method: "POST",
        body: "not json",
      }),
    } as never)
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: "Server misconfigured",
      code: "SERVER_MISCONFIGURED",
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("rejects invalid input", async () => {
    const response = await POST({
      request: request({ name: "Ada", message: valid.message, token: "token" }),
    } as never)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Email or phone required", field: "email" })
  })

  it.each([
    [{ phone: "0664 1234567", callingCode: "+43" }, "Email: -\nPhone: +43 / 0664 1234567\n"],
    [{ phone: "06 6982 1234", callingCode: "+39" }, "Email: -\nPhone: +39 / 06 6982 1234\n"],
    [{ phone: "+49 30 1234", callingCode: "+43" }, "Email: -\nPhone: +49 30 1234\n"],
    [{ phone: "0043 664 1234567", callingCode: "+43" }, "Email: -\nPhone: 0043 664 1234567\n"],
    [{ email: "ada@example.com" }, "Email: ada@example.com\nPhone: -\n"],
    [{ email: "ada@example.com", phone: "n/a" }, "Email: ada@example.com\nPhone: -\n"],
  ])("delivers the contact details of %j", async (contact, expected) => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }))
    const response = await POST({
      request: request({ ...valid, email: "", ...contact }),
    } as never)
    expect(response.status).toBe(200)
    const { text } = JSON.parse(fetchMock.mock.calls[1]?.[1].body)
    expect(text).toContain(expected)
  })

  it("rejects a digit-free phone as the only contact", async () => {
    const response = await POST({
      request: request({ ...valid, email: "", phone: "n/a", callingCode: "+43" }),
    } as never)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Email or phone required", field: "email" })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("rejects an invalid calling code", async () => {
    const response = await POST({
      request: request({ ...valid, phone: "0664 1234567", callingCode: "43" }),
    } as never)
    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ field: "callingCode" })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each(["missing-input-response", "invalid-input-response", "timeout-or-duplicate"])(
    "asks the visitor to repeat a Turnstile check that failed with %s",
    async (code) => {
      fetchMock.mockImplementationOnce(turnstileResult({ success: false, "error-codes": [code] }))
      const response = await POST({ request: request(withPhone) } as never)
      expect(response.status).toBe(400)
      expect(logMock).not.toHaveBeenCalled()
    },
  )

  it("logs nothing for a delivered message or invalid input", async () => {
    fetchMock.mockImplementationOnce(turnstileOk).mockResolvedValueOnce(new Response("{}"))
    await POST({ request: request(withPhone) } as never)
    await POST({ request: request({ ...withPhone, message: "short" }) } as never)
    await POST({ request: request("not an object") } as never)
    expect(logMock).not.toHaveBeenCalled()
  })

  const rejectedBy = (name: string) => () => Promise.reject(leakyError(name))
  const telegramError = (status: number) => () =>
    Promise.resolve(
      Response.json(
        {
          ok: false,
          description: `chat-id-value ${valid.message}`,
          parameters: { migrate_to_chat_id: "chat-id-value" },
        },
        { status },
      ),
    )

  it.each([
    {
      failure: "a missing Turnstile secret",
      unset: "TURNSTILE_SECRET_KEY",
      upstream: [],
      status: 500,
      log: { code: "SERVER_MISCONFIGURED", missing: ["TURNSTILE_SECRET_KEY"] },
    },
    {
      failure: "a missing bot token",
      unset: "TELEGRAM_BOT_TOKEN",
      upstream: [],
      status: 500,
      log: { code: "SERVER_MISCONFIGURED", missing: ["TELEGRAM_BOT_TOKEN"] },
    },
    {
      failure: "a missing chat id",
      unset: "TELEGRAM_CHAT_ID",
      upstream: [],
      status: 500,
      log: { code: "SERVER_MISCONFIGURED", missing: ["TELEGRAM_CHAT_ID"] },
    },
    {
      failure: "a Turnstile timeout",
      upstream: [rejectedBy("TimeoutError")],
      status: 502,
      log: { code: "TURNSTILE_UNAVAILABLE", reason: "timeout" },
    },
    {
      failure: "an unreachable Turnstile service",
      upstream: [rejectedBy("TypeError")],
      status: 502,
      log: { code: "TURNSTILE_UNAVAILABLE", reason: "unreachable" },
    },
    {
      failure: "an unreadable Turnstile response",
      upstream: [() => Promise.resolve(new Response(valid.token, { status: 503 }))],
      status: 502,
      log: { code: "TURNSTILE_UNAVAILABLE", reason: "invalid-response", upstreamStatus: 503 },
    },
    {
      failure: "a rejected Turnstile secret",
      upstream: [turnstileResult({ success: false, "error-codes": ["invalid-input-secret"] })],
      status: 502,
      log: {
        code: "TURNSTILE_REJECTED",
        upstreamStatus: 200,
        upstreamCodes: ["invalid-input-secret"],
      },
    },
    {
      failure: "an undocumented Turnstile error code",
      upstream: [turnstileResult({ success: false, "error-codes": [valid.token] })],
      status: 502,
      log: { code: "TURNSTILE_REJECTED", upstreamStatus: 200, upstreamCodes: ["unknown"] },
    },
    {
      failure: "a Turnstile rejection without error codes",
      upstream: [turnstileResult({ success: false })],
      status: 502,
      log: { code: "TURNSTILE_REJECTED", upstreamStatus: 200, upstreamCodes: [] },
    },
    {
      failure: "an expired bot token",
      upstream: [turnstileOk, telegramError(401)],
      status: 500,
      log: { code: "TELEGRAM_REJECTED", upstreamStatus: 401 },
    },
    {
      failure: "a Telegram timeout",
      upstream: [turnstileOk, rejectedBy("TimeoutError")],
      status: 502,
      log: { code: "TELEGRAM_UNAVAILABLE", reason: "timeout" },
    },
    {
      failure: "an unreachable Telegram service",
      upstream: [turnstileOk, rejectedBy("TypeError")],
      status: 502,
      log: { code: "TELEGRAM_UNAVAILABLE", reason: "unreachable" },
    },
  ])("logs $failure once, without submitted data or secrets", async (scenario) => {
    if (scenario.unset) delete env[scenario.unset]
    for (const respond of scenario.upstream) fetchMock.mockImplementationOnce(respond)

    const response = await POST({ request: request(withPhone) } as never)

    expect(response.status).toBe(scenario.status)
    expect(await response.json()).toMatchObject({ code: scenario.log.code })
    expect(fetchMock).toHaveBeenCalledTimes(scenario.upstream.length)
    expect(logMock.mock.calls).toEqual([[{ event: "contact_failure", ...scenario.log }]])
    const logged = JSON.stringify(logMock.mock.calls)
    for (const value of unloggable) expect(logged).not.toContain(value)
  })
})
