import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { ChatItem, MessageResponse } from '../api/chat-api';

interface ChatState {
    selectedChatId: number | null;
    chats: ChatItem[];
    offset: number;
    pendingMessagesByChatId: Record<number, MessageResponse[]>;
}

const initialState: ChatState = {
    selectedChatId: null,
    chats: [],
    offset: 0,
    pendingMessagesByChatId: {},
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setSelectedChat(state, action: PayloadAction<number>) {
            state.selectedChatId = action.payload;
        },
        clearSelectedChat(state) {
            state.selectedChatId = null;
        },
        addChats(state, action: PayloadAction<ChatState['chats']>) {
            const existingIds = new Set(state.chats.map(chat => chat.id));
            const newChats = action.payload.filter(chat => !existingIds.has(chat.id));

            state.chats = [...state.chats, ...newChats];
            state.offset += newChats.length;
        },
        addMessage(state, { payload }: PayloadAction<Omit<MessageResponse, 'files' | 'status'>>) {
            const existingChatIndex = state.chats.findIndex(chat => chat.id === payload.chat_id);

            if (existingChatIndex !== -1) {
                const chat = state.chats[existingChatIndex];

                const updatedChat: ChatItem = {
                    ...chat,
                    last_message: {
                        id: payload.id,
                        content: payload.content,
                        timestamp: payload.timestamp,
                        sender_id: payload.sender_id
                    },
                    unread_count:
                        payload.sender_id !== chat.user_id
                            ? chat.unread_count + 1
                            : chat.unread_count
                };

                state.chats = [
                    updatedChat,
                    ...state.chats.filter((_, i) => i !== existingChatIndex)
                ];
            } else {
                const newChat: ChatItem = {
                    id: payload.chat_id,
                    user_id: payload.sender_id,
                    user_name: payload.sender_name,
                    admin_id: payload.receiver_id,
                    created_at: payload.timestamp,
                    last_message: {
                        id: payload.id,
                        content: payload.content,
                        timestamp: payload.timestamp,
                        sender_id: payload.sender_id
                    },
                    unread_count: 1
                };

                state.chats = [newChat, ...state.chats];
            }

            state.offset = state.chats.length;
        },
        addPendingMessage(state, action: PayloadAction<{ message: MessageResponse; currentUserId: number }>) {
            const { message, currentUserId } = action.payload;
            const chatId = message.chat_id;

            const isOwnMessage = message.sender_id === currentUserId;
            const exists = state.pendingMessagesByChatId[chatId]?.some((m) => m.id === message.id);

            if (!exists && !isOwnMessage) {
                state.pendingMessagesByChatId[chatId] = [
                    ...(state.pendingMessagesByChatId[chatId] ?? []),
                    message,
                ];
            }
        }
    },
});

export const {
    setSelectedChat,
    clearSelectedChat,
    addChats,
    addMessage,
    addPendingMessage
} = chatSlice.actions;

export default chatSlice.reducer;

export const currentChatUsername = (state: RootState) => {
    const id = state.chatSetter.selectedChatId;
    const chats = state.chatSetter.chats;
    const selectedChat = chats.find((el) => el.id === id);
    return selectedChat?.user_name;
};

export const chatsSelector = (state: RootState) => state.chatSetter.chats;
export const offsetSelector = (state: RootState) => state.chatSetter.offset;
export const pendingMessagesSelector = (chatId: number) => (state: RootState) =>
  state.chatSetter.pendingMessagesByChatId[chatId] || [];
