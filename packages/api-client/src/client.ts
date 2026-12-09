import { ApiErrorSchema, createApiResponseSchema } from "@retaileye/shared"
import type { z } from "zod"

export class ApiClientError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, unknown>

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export interface ApiClientConfig {
  baseUrl: string
  getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>
}

export interface RequestOptions<TResponse extends z.ZodType> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
  responseSchema: TResponse
}

export function createApiClient(config: ApiClientConfig) {
  const normalizedBaseUrl = config.baseUrl.replace(/\/+$/, "")

  async function request<TResponse extends z.ZodType>(
    path: string,
    options: RequestOptions<TResponse>,
  ): Promise<z.infer<TResponse>> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    }

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json"
    }

    const token = await config.getAccessToken?.()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`
    const response = await fetch(`${normalizedBaseUrl}${normalizedPath}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    })

    const rawText = await response.text()
    let json: unknown = undefined
    if (rawText) {
      try {
        json = JSON.parse(rawText)
      } catch {
        throw new ApiClientError(
          response.status,
          "INVALID_JSON",
          "Máy chủ trả về dữ liệu không phải JSON hợp lệ",
        )
      }
    }

    if (!response.ok) {
      const parsedError = ApiErrorSchema.safeParse(json)
      if (parsedError.success) {
        throw new ApiClientError(
          response.status,
          parsedError.data.code,
          parsedError.data.message,
          parsedError.data.details,
        )
      }
      throw new ApiClientError(
        response.status,
        "HTTP_ERROR",
        `Yêu cầu thất bại với mã trạng thái ${response.status}`,
      )
    }

    const EnvelopeSchema = createApiResponseSchema(options.responseSchema)
    const parsedEnvelope = EnvelopeSchema.safeParse(json)
    if (parsedEnvelope.success) {
      return (parsedEnvelope.data as { data: z.infer<TResponse> }).data
    }

    const parsedDirect = options.responseSchema.safeParse(json)
    if (parsedDirect.success) {
      return parsedDirect.data
    }

    throw new ApiClientError(
      response.status,
      "SCHEMA_MISMATCH",
      "Dữ liệu trả về từ API không khớp Zod schema",
    )
  }

  return { request }
}

export type ApiClient = ReturnType<typeof createApiClient>
