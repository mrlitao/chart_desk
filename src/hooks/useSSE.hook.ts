import { ref, type Ref } from "vue";
import {
  fetchEventSource,
  EventStreamContentType,
} from "@microsoft/fetch-event-source";
/**
 * SSE 连接的通用配置。
 * 用 `@microsoft/fetch-event-source` 而不是原生 EventSource：
 * - 支持 POST / 自定义请求头（原生 EventSource 只能 GET）；
 * - 支持断线重连间隔与「页面隐藏时是否保持连接」。
 */
export interface SseSessionOptions {
  url: string;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  /** POST 模式下的请求体，GET 不应传 */
  body?: string;
  /** 页面切到后台时是否保持连接，默认 false */
  openWhenHidden?: boolean;
  /** 断线重连间隔（毫秒），默认 10000 */
  retryDelay?: number;
  onMessage: (data: string, event?: string) => void;
  onStatus?: (status: CommStatus, message?: string) => void;
}

export interface SseSession {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

/** 创建一条 SSE 会话（非组件环境也可用） */
export function createSseSession(options: SseSessionOptions): SseSession {
  let controller: AbortController | null = null;
  const retryDelay = options.retryDelay ?? 10000;

  const stop = (): void => {
    controller?.abort();
    controller = null;
    options.onStatus?.("closed");
  };

  const start = (): void => {
    if (controller) return;
    controller = new AbortController();
    const signal = controller.signal;
    options.onStatus?.("connecting");
    const headers: Record<string, string> = {
      Accept: "text/event-stream",
      "Authorization-X": `Bearer ${localStorage.getItem("CHART-DESK_AUTHORIZATION") || ""}`,
      ...(options.headers || {}),
    };
    const isPost = (options.method || "GET").toUpperCase() === "POST";
    if (isPost)
      headers["Content-Type"] = headers["Content-Type"] || "application/json";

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
        if (!event.data) return;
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

  const getOptionsWithStatus = (): SseSessionOptions => ({
    ...getOptions(),
    onStatus: (next, message) => {
      status.value = next;
      if (message) error.value = message;
    },
  });

  const stop = (): void => {
    session?.stop();
    session = null;
  };

  return { status, error, start, stop };
}
