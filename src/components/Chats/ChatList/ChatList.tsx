import React, { useEffect, useState, memo } from "react";
import styles from './ChatList.module.css';
import { ChatItem } from "./ChatItem/ChatItem";
import {
    useGetMyChatsMyChatsGetQuery,
    MessageResponse
} from '@/store/api/chat-api';
import { useInView } from 'react-intersection-observer';
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
    addChats,
    chatsSelector,
    offsetSelector,
    setSelectedChat,
    addMessage,
    addPendingMessage
} from "@/store/slices/chatSlice";
import socketService from "@/services/socketService";

type WsMessage = {
    chat_id: number;
    id: number;
    content: string;
    timestamp: string;
    sender_id: number;
    receiver_id?: number;
    sender_name: string;
};

export const ChatList = () => {
    const limit = 10;
    const dispatch = useAppDispatch();
    const offset = useAppSelector(offsetSelector);
    const chats = useAppSelector(chatsSelector);

    const [ref, inView] = useInView({ threshold: 1 });

    const { data, isFetching } = useGetMyChatsMyChatsGetQuery(
        { limit, offset },
        { skip: !inView }
    );

    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const accessToken = localStorage.getItem("accessToken");
        if (accessToken) {
            setToken(accessToken);
        }
    }, []);

    useEffect(() => {
        if (data?.results?.length && !isFetching) {
            dispatch(addChats(data.results));
        }
    }, [data]);

    useEffect(() => {
        if (!token) return;

        const handleNewMessage = (message: WsMessage) => {
            dispatch(addMessage({
                id: message.id,
                chat_id: message.chat_id,
                content: message.content,
                timestamp: message.timestamp,
                sender_id: message.sender_id,
                sender_name: message.sender_name,
                receiver_id: 1
            }));

            dispatch(addPendingMessage({
                message: message as MessageResponse,
                currentUserId: 1,
            }));
        };

        socketService.connect(token);
        socketService.subscribe(handleNewMessage);
        socketService.joinAllChats();

        return () => {
            socketService.unsubscribe(handleNewMessage);
        };
    }, [token]);

    const MemoizedChatItem = memo(ChatItem);

    return (
        <div className={styles.container}>
            {chats.map((el) => (
                <MemoizedChatItem
                    key={el.id}
                    name={el.user_name}
                    description={el.last_message?.content || 'file'}
                    date={el.last_message.timestamp}
                    onClick={() => {
                        dispatch(setSelectedChat(el.id));
                    }}
                />
            ))}
            <div ref={ref} style={{ height: '20px' }} />
        </div>
    );
};
