import { useCallback, useEffect, useRef, useState } from 'react';

export function useRealtimeComments(initialState) {
    const [items, setItems] = useState(() => initialState?.items ?? []);
    const [total, setTotal] = useState(() => initialState?.total ?? 0);
    const [hasMore, setHasMore] = useState(() => Boolean(initialState?.has_more));
    const [nextPage, setNextPage] = useState(() => initialState?.next_page ?? null);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState('connected');

    const latestIdRef = useRef(initialState?.latest_id ?? 0);
    const loadedPageRef = useRef(1);
    const reconnectAttemptRef = useRef(0);
    const sseFailuresRef = useRef(0);
    const modeRef = useRef('sse');
    const reconnectTimerRef = useRef(null);
    const eventSourceRef = useRef(null);
    const scheduleSyncRef = useRef(null);

    const mergeIncomingComment = useCallback((comment, reportedTotal) => {
        if (!comment?.id) {
            return;
        }

        if (comment.id > latestIdRef.current) {
            latestIdRef.current = comment.id;
        }

        setItems((prev) => {
            if (prev.some((existing) => existing.id === comment.id)) {
                return prev;
            }
            return [comment, ...prev];
        });

        if (typeof reportedTotal === 'number') {
            setTotal(reportedTotal);
        } else {
            setTotal((prev) => prev + 1);
        }
    }, []);

    const fetchComments = useCallback(async ({ page = 1, append = false, silent = false } = {}) => {
        if (append) {
            setLoadingMore(true);
        } else if (!silent) {
            setLoading(true);
            setFetchError(null);
        }

        try {
            const response = await fetch(`/api/comments?page=${page}`, {
                cache: 'no-store',
                headers: { Accept: 'application/json' },
            });

            if (!response.ok) {
                throw new Error('Gagal memuat daftar komentar dari server.');
            }

            const payload = await response.json();
            const incoming = payload.data ?? [];

            if (typeof payload.latest_id === 'number' && payload.latest_id > latestIdRef.current) {
                latestIdRef.current = payload.latest_id;
            }

            setItems((prev) => {
                if (append) {
                    const existingIds = new Set(prev.map((item) => item.id));
                    const filtered = incoming.filter((item) => !existingIds.has(item.id));
                    return [...prev, ...filtered];
                }
                if (!silent) {
                    return incoming;
                }
                if (incoming.length === 0) {
                    return [];
                }
                const incomingIds = new Set(incoming.map((item) => item.id));
                const oldestIncomingId = incoming.reduce(
                    (min, item) => (typeof item.id === 'number' ? Math.min(min, item.id) : min),
                    Number.POSITIVE_INFINITY,
                );
                const olderTail = prev.filter(
                    (item) => !incomingIds.has(item.id) && Number(item.id) < oldestIncomingId,
                );
                return [...incoming, ...olderTail];
            });

            setTotal(payload.total ?? incoming.length);
            setFetchError(null);

            if (append) {
                loadedPageRef.current = Math.max(loadedPageRef.current, page);
                setHasMore(Boolean(payload.has_more));
                setNextPage(payload.next_page ?? null);
            } else if (!silent) {
                loadedPageRef.current = 1;
                setHasMore(Boolean(payload.has_more));
                setNextPage(payload.next_page ?? null);
            } else if (loadedPageRef.current <= 1) {
                setHasMore(Boolean(payload.has_more));
                setNextPage(payload.next_page ?? null);
            }

            return true;
        } catch (error) {
            if (!silent) {
                setFetchError(error.message || 'Terjadi gangguan jaringan saat memuat komentar.');
            }
            return false;
        } finally {
            if (append) {
                setLoadingMore(false);
            } else if (!silent) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') {
            setConnectionStatus('disconnected');
            return undefined;
        }

        let disposed = false;

        const isDocumentHidden = () => typeof document !== 'undefined' && document.hidden;

        const clearTimersAndSource = () => {
            if (reconnectTimerRef.current) {
                clearTimeout(reconnectTimerRef.current);
                reconnectTimerRef.current = null;
            }
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
                eventSourceRef.current = null;
            }
        };

        const runPollCycle = async () => {
            clearTimersAndSource();
            if (disposed || isDocumentHidden()) {
                return;
            }

            const ok = await fetchComments({ page: 1, append: false, silent: true });
            if (disposed || isDocumentHidden()) {
                return;
            }

            if (ok) {
                reconnectAttemptRef.current = 0;
                setConnectionStatus('polling');
                reconnectTimerRef.current = setTimeout(runPollCycle, 8000);
                return;
            }

            reconnectAttemptRef.current += 1;
            setConnectionStatus('reconnecting');
            const delayMs = Math.min(30000, 3000 * Math.pow(2, reconnectAttemptRef.current - 1));
            reconnectTimerRef.current = setTimeout(runPollCycle, delayMs);
        };

        const startPolling = () => {
            modeRef.current = 'polling';
            runPollCycle();
        };

        const openStream = () => {
            if (disposed || isDocumentHidden()) {
                return;
            }

            clearTimersAndSource();
            modeRef.current = 'sse';

            const url = `/api/comments/stream?after_id=${latestIdRef.current}`;
            const source = new EventSource(url);
            eventSourceRef.current = source;

            // Track whether this short-lived SSE cycle ended normally after a heartbeat.
            let cycleCompletedCleanly = false;

            source.onopen = () => {
                if (disposed) {
                    return;
                }
                sseFailuresRef.current = 0;
                reconnectAttemptRef.current = 0;
                setConnectionStatus('connected');
            };

            source.addEventListener('comment', (event) => {
                if (disposed) {
                    return;
                }
                sseFailuresRef.current = 0;
                reconnectAttemptRef.current = 0;
                setConnectionStatus('connected');
                try {
                    const parsed = JSON.parse(event.data);
                    mergeIncomingComment(parsed.comment, parsed.total);
                } catch {
                    // Ignore malformed SSE payload frames.
                }
            });

            source.addEventListener('heartbeat', (event) => {
                if (disposed) {
                    return;
                }
                cycleCompletedCleanly = true;
                sseFailuresRef.current = 0;
                reconnectAttemptRef.current = 0;
                setConnectionStatus('connected');
                try {
                    const parsed = JSON.parse(event.data);
                    if (typeof parsed.latest_id === 'number' && parsed.latest_id > latestIdRef.current) {
                        latestIdRef.current = parsed.latest_id;
                    }
                } catch {
                    // Ignore malformed heartbeat payload.
                }

                source.close();
                eventSourceRef.current = null;

                if (!isDocumentHidden()) {
                    reconnectTimerRef.current = setTimeout(openStream, 4000);
                }
            });

            source.onerror = () => {
                if (disposed) {
                    return;
                }
                source.close();
                eventSourceRef.current = null;

                if (cycleCompletedCleanly || isDocumentHidden()) {
                    return;
                }

                sseFailuresRef.current += 1;

                if (sseFailuresRef.current === 1) {
                    reconnectTimerRef.current = setTimeout(openStream, 2000);
                    return;
                }

                startPolling();
            };
        };

        const resumeActiveSync = () => {
            if (disposed || isDocumentHidden()) {
                return;
            }
            if (modeRef.current === 'polling' || typeof EventSource === 'undefined') {
                startPolling();
                return;
            }
            openStream();
        };

        scheduleSyncRef.current = () => {
            if (disposed || isDocumentHidden()) {
                return;
            }
            clearTimersAndSource();
            if (modeRef.current === 'polling' || typeof EventSource === 'undefined') {
                reconnectTimerRef.current = setTimeout(runPollCycle, 8000);
                return;
            }
            reconnectTimerRef.current = setTimeout(openStream, 4000);
        };

        const handleVisibilityChange = () => {
            if (disposed) {
                return;
            }
            if (isDocumentHidden()) {
                clearTimersAndSource();
            } else {
                resumeActiveSync();
            }
        };

        const handleOnline = () => {
            resumeActiveSync();
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('online', handleOnline);

        if (typeof EventSource === 'undefined') {
            startPolling();
        } else {
            openStream();
        }

        return () => {
            disposed = true;
            scheduleSyncRef.current = null;
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('online', handleOnline);
            clearTimersAndSource();
        };
    }, [fetchComments, mergeIncomingComment]);

    const loadMore = () => {
        if (!hasMore || !nextPage || loadingMore) {
            return;
        }
        fetchComments({ page: nextPage, append: true });
    };

    const refresh = useCallback(async () => {
        const ok = await fetchComments({ page: 1, append: false, silent: false });
        if (ok) {
            reconnectAttemptRef.current = 0;
            setConnectionStatus(modeRef.current === 'polling' ? 'polling' : 'connected');
            scheduleSyncRef.current?.();
        }
    }, [fetchComments]);

    return {
        items,
        total,
        hasMore,
        loading,
        loadingMore,
        fetchError,
        connectionStatus,
        loadMore,
        refresh,
        mergeIncomingComment,
    };
}
