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
    const reconnectAttemptRef = useRef(0);
    const reconnectTimerRef = useRef(null);
    const eventSourceRef = useRef(null);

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

    const fetchComments = useCallback(async ({ page = 1, append = false } = {}) => {
        if (append) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }
        setFetchError(null);

        try {
            const response = await fetch(`/api/comments?page=${page}`, {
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
                if (!append) {
                    return incoming;
                }
                const existingIds = new Set(prev.map((item) => item.id));
                const filtered = incoming.filter((item) => !existingIds.has(item.id));
                return [...prev, ...filtered];
            });

            setTotal(payload.total ?? incoming.length);
            setHasMore(Boolean(payload.has_more));
            setNextPage(payload.next_page ?? null);
        } catch (error) {
            setFetchError(error.message || 'Terjadi gangguan jaringan saat memuat komentar.');
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
            setConnectionStatus('disconnected');
            return undefined;
        }

        let disposed = false;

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

        const openStream = () => {
            if (disposed) {
                return;
            }

            clearTimersAndSource();

            const url = `/api/comments/stream?after_id=${latestIdRef.current}`;
            const source = new EventSource(url);
            eventSourceRef.current = source;

            // Track whether this short-lived SSE cycle ended normally after a heartbeat.
            let cycleCompletedCleanly = false;

            source.onopen = () => {
                if (disposed) {
                    return;
                }
                reconnectAttemptRef.current = 0;
                setConnectionStatus('connected');
            };

            source.addEventListener('comment', (event) => {
                if (disposed) {
                    return;
                }
                try {
                    const parsed = JSON.parse(event.data);
                    mergeIncomingComment(parsed.comment, parsed.total);
                    reconnectAttemptRef.current = 0;
                    setConnectionStatus('connected');
                } catch {
                    // Ignore malformed SSE payload frames.
                }
            });

            source.addEventListener('heartbeat', (event) => {
                if (disposed) {
                    return;
                }
                cycleCompletedCleanly = true;
                try {
                    const parsed = JSON.parse(event.data);
                    if (typeof parsed.latest_id === 'number' && parsed.latest_id > latestIdRef.current) {
                        latestIdRef.current = parsed.latest_id;
                    }
                } catch {
                    // Ignore malformed heartbeat payload.
                }

                reconnectAttemptRef.current = 0;
                setConnectionStatus('connected');
                source.close();
                eventSourceRef.current = null;

                reconnectTimerRef.current = setTimeout(openStream, 3500);
            });

            source.onerror = () => {
                if (disposed) {
                    return;
                }
                source.close();
                eventSourceRef.current = null;

                if (cycleCompletedCleanly) {
                    return;
                }

                reconnectAttemptRef.current += 1;
                setConnectionStatus('reconnecting');

                const delayMs = Math.min(30000, 2000 * Math.pow(2, reconnectAttemptRef.current - 1));
                reconnectTimerRef.current = setTimeout(async () => {
                    await fetchComments({ page: 1, append: false });
                    openStream();
                }, delayMs);
            };
        };

        openStream();

        return () => {
            disposed = true;
            clearTimersAndSource();
        };
    }, [fetchComments, mergeIncomingComment]);

    const loadMore = () => {
        if (!hasMore || !nextPage || loadingMore) {
            return;
        }
        fetchComments({ page: nextPage, append: true });
    };

    const refresh = () => {
        fetchComments({ page: 1, append: false });
    };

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
