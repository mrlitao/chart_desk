import { ref, getCurrentScope, onScopeDispose, type Ref } from "vue";
import {
  fetchEventSource,
  EventStreamContentType,
} from "@microsoft/fetch-event-source";
import type { SseSessionOptions, SseSession } from "../types/comm";
import { resolveAuthToken } from "./useHTTP.hook";

export type { SseSessionOptions, SseSession };

/** 创建一条 SSE 会话（非组件环境也可用） */
export function createSseSession(options: SseSessionOptions): SseSession {
  let controller: AbortController | null = null;
  const retryDelay = options.retryDelay ?? 10000;

  const stop = (): void => {
    if (!controller) return;
    controller.abort();
    controller = null;
    options.onStatus?.("closed");
  };

  const start = (): void => {
    if (controller) return;
    controller = new AbortController();
    const signal = controller.signal;
    options.onStatus?.("connecting");
    const token = resolveAuthToken();
    const headers: Record<string, string> = {
      Accept: "text/event-stream",
      ...(token
        ? { "Authorization-X": token.startsWith("Bearer ") ? token : `Bearer ${token}` }
        : {}),
      ...(options.headers || {}),
    };
    const isPost = (options.method || "GET").toUpperCase() === "POST";
    if (isPost) {
      if (options.body instanceof FormData) {
        delete headers["Content-Type"];
        delete headers["content-type"];
      } else if (!headers["Content-Type"] && !headers["content-type"]) {
        headers["Content-Type"] = options.contentType || "application/json";
      }
    }

    void fetchEventSource(options.url, {
      method: options.method || "GET",
      headers,
      body: isPost ? options.body : undefined,
      signal,
      openWhenHidden: options.openWhenHidden ?? false,
      async onopen(response) {
        const contentType = response.headers.get("content-type") || "";
        if (response.ok && contentType.includes(EventStreamContentType)) {
          options.onStatus?.("connected");
          return;
        }
        throw new Error(
          `SSE 连接失败：${response.status} ${response.statusText}`,
        );
      },
      onmessage(event) {
        if (signal.aborted || !event.data) return;
        options.onMessage(event.data, event.event);
      },
      onclose() {
        // 服务端主动关闭：抛错以触发内置重连
        if (signal.aborted) return;
        throw new Error("SSE 连接已关闭，准备重连");
      },
      onerror(err) {
        if (signal.aborted) throw err;
        options.onStatus?.("error", String((err as Error)?.message || err));
        // 返回数字表示等待多久后重连
        return retryDelay;
      },
    }).catch(() => {
      if (!signal.aborted) options.onStatus?.("error", "SSE 连接中断");
    });
  };

  return { start, stop, isRunning: () => !!controller };
}

/**
 * 组合式封装：在组件 setup 中使用，自动追踪连接状态。
 *
 * ```ts
 * const sse = useSSE(() => ({ url, onMessage: data => console.log(data) }));
 * sse.start();
 * ```
 */
export function useSSE(getOptions: () => SseSessionOptions): {
  status: Ref<CommStatus>;
  error: Ref<string>;
  start: () => void;
  stop: () => void;
} {
  const status = ref<CommStatus>("idle");
  const error = ref("");
  let session: SseSession | null = null;

  const start = (): void => {
    session?.stop();
    session = createSseSession(getOptionsWithStatus());
    session.start();
  };

  const getOptionsWithStatus = (): SseSessionOptions => {
    const base = getOptions();
    return {
      ...base,
      onStatus: (next, message) => {
        status.value = next;
        if (message) error.value = message;
        else if (next === "connected") error.value = "";
        base.onStatus?.(next, message);
      },
    };
  };

  const stop = (): void => {
    session?.stop();
    session = null;
  };

  if (getCurrentScope()) {
    onScopeDispose(stop);
  }

  return { status, error, start, stop };
}
