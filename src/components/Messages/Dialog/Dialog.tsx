import React, { useEffect, useState, useRef, JSX } from "react";
import styles from "./Dialog.module.css";
import { DialogItem } from "./DialogItem/DialogItem";
import { DialogTime } from "./DialogTime/DialogTime";
import { useAppSelector } from "@/store/store";
import {
    GetChatMessagesChatsChatIdMessagesGetApiArg,
    useGetChatMessagesChatsChatIdMessagesGetQuery,
    MessageResponse,
} from "@/store/api/chat-api";
import { pendingMessagesSelector } from "@/store/slices/chatSlice";
import { useInView } from "react-intersection-observer";
import socketService from "@/services/socketService";

type MessageSide = "left" | "right";

export const Dialog = ({ chatId }: { chatId: number }) => {
    const limit = 10;
    const [offset, setOffset] = useState(0);
    const userId = 1;

    const pendingMessages = useAppSelector(pendingMessagesSelector(chatId));
    const [messages, setMessages] = useState<MessageResponse[]>([]);
    const [loadedOffsets, setLoadedOffsets] = useState<Set<number>>(new Set());
    const [cachedMessages, setCachedMessages] = useState<Record<number, MessageResponse[]>>({});
    const [hasMore, setHasMore] = useState(true);

    const shouldSkip = offset === 0 && !!cachedMessages[chatId];

    const messagesQuery: GetChatMessagesChatsChatIdMessagesGetApiArg = {
        chatId,
        limit,
        offset,
    };

    const { data, isFetching } =
        useGetChatMessagesChatsChatIdMessagesGetQuery(messagesQuery, { skip: shouldSkip });
    const [ref, inView] = useInView({ threshold: 1 });
    const messagesContainerRef = useRef<HTMLDivElement>(null);

    const getMessageType = (message: MessageResponse): MessageSide => {
        return message.receiver_id === userId ? "right" : "left";
    };

    const scrollToBottom = () => {
        const container = messagesContainerRef.current;
        if (!container) return;

        requestAnimationFrame(() => {
            container.scrollTop = container.scrollHeight;
        });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        setOffset(0);
        setHasMore(true);
        setLoadedOffsets(new Set());

        const cached = cachedMessages[chatId] ?? [];
        const existingIds = new Set(cached.map((m) => m.id));
        const newPending = pendingMessages.filter(
            (msg) => !existingIds.has(msg.id) && msg.sender_id !== userId
        );

        setMessages([
            ...cached,
            ...newPending,
        ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
    }, [chatId]);

    useEffect(() => {
        if (data?.results && !isFetching && !loadedOffsets.has(offset)) {
            const existingIds = new Set(messages.map((msg) => msg.id));
            const newMessages = data.results.filter(
                (msg: MessageResponse) => !existingIds.has(msg.id)
            );

            if (newMessages.length > 0) {
                const updated = [...messages, ...newMessages].sort(
                    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
                );

                setMessages(updated);
                setCachedMessages((cache) => ({
                    ...cache,
                    [chatId]: updated,
                }));
            }

            if (data.results.length < limit) {
                setHasMore(false);
            }

            setLoadedOffsets((prev) => new Set(prev).add(offset));
        }
    }, [data, isFetching, offset, loadedOffsets, messages]);

    useEffect(() => {
        if (inView && !isFetching && hasMore) {
            setOffset((prev) => prev + limit);
        }
    }, [inView, isFetching, hasMore]);

    useEffect(() => {
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken || !chatId) return;

        const handleNewMessage = (message: MessageResponse) => {
            if (message.chat_id === chatId) {
                setMessages((prev) => {
                    const exists = prev.some((msg) => msg.id === message.id);
                    if (exists) return prev;

                    const updated = [...prev, message].sort(
                        (a, b) =>
                            new Date(a.timestamp).getTime() -
                            new Date(b.timestamp).getTime()
                    );

                    setCachedMessages((cache) => ({
                        ...cache,
                        [chatId]: updated,
                    }));

                    return updated;
                });
            }
        };

        socketService.connect(accessToken);
        socketService.subscribe(handleNewMessage);
        socketService.joinChat(chatId);

        return () => {
            socketService.unsubscribe(handleNewMessage);
        };
    }, [chatId]);

    const getRussianDate = (dateString: string): string => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.getMonth();

        const months = [
            "января", "февраля", "марта", "апреля", "мая", "июня",
            "июля", "августа", "сентября", "октября", "ноября", "декабря",
        ];

        return `${day} ${months[month]}`;
    };

    return (
        <div ref={messagesContainerRef} className={styles.container}>
            {(() => {
                const elements: JSX.Element[] = [];
                let lastDate: string | null = null;

                messages.forEach((el) => {
                    const currentDate = getRussianDate(el.timestamp);

                    if (currentDate !== lastDate) {
                        elements.push(
                            <div key={`date-${currentDate}-${el.id}`} className={styles.dateSeparator}>
                                {currentDate}
                            </div>
                        );
                        lastDate = currentDate;
                    }

                    elements.push(
                        <DialogTime key={el.id} type={getMessageType(el)} time={el.timestamp}>
                            <DialogItem
                                type={getMessageType(el)}
                                text={el.content || ""}
                                files={el.files}
                            />
                        </DialogTime>
                    );
                });

                return elements;
            })()}
            {hasMore && <div ref={ref} style={{ height: "20px" }} />}
        </div>
    );
};
