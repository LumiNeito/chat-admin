import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { ChatListResponse, GetMyChatsMyChatsGetApiArg, GetChatMessagesChatsChatIdMessagesGetApiArg, GetChatMessagesChatsChatIdMessagesGetApiResponse } from './chat-api';
import { mockChatList, mockMessages } from './fake-data';

// export const mockSplitApi = createApi({
//     reducerPath: 'mockApi',
//     baseQuery: fakeBaseQuery(),
//     endpoints: (builder) => ({
//         mockChats: builder.query<ChatListResponse, GetMyChatsMyChatsGetApiArg>({
//             async queryFn({ limit = 10, offset = 0, userName = '' }) {
//                 let filtered = [...mockChatList];
//                 if (userName) {
//                     filtered = mockChatList.filter(chat =>
//                         chat.user_name.toLowerCase().includes(userName.toLowerCase())
//                     );
//                 }

//                 const results = filtered.slice(offset, offset + limit);

//                 const res = {
//                     offset,
//                     limit,
//                     total: filtered.length,
//                     results,
//                 };

//                 return new Promise((resolve) => {
//                     setTimeout(() => {
//                         resolve({
//                             data: res as ChatListResponse,
//                         });
//                     }, 2000);
//                 });
//             },
//         }),
//         mockMessages: builder.query<GetChatMessagesChatsChatIdMessagesGetApiResponse, GetChatMessagesChatsChatIdMessagesGetApiArg>({
//             async queryFn({ limit = 10, offset = 0, chatId }: GetChatMessagesChatsChatIdMessagesGetApiArg) {
//                 console.log('chatId:', chatId, 'type:', typeof chatId);
//                 console.log('Sample message chatId:', mockMessages[0]?.chatId, 'type:', typeof mockMessages[0]?.chatId);

//                 const filteredMessages = mockMessages.filter(message =>
//                     message.chatId === chatId ||
//                     message.chatId === Number(chatId) ||
//                     String(message.chatId) === String(chatId)
//                 );

//                 console.log('Filtered messages count:', filteredMessages.length);
//                 console.log('Filtered messages:', filteredMessages);

//                 const results = filteredMessages.slice(offset, offset + limit);

//                 console.log('Pagination - offset:', offset, 'limit:', limit);
//                 console.log('Results after pagination:', results);

//                 const res = {
//                     offset,
//                     limit,
//                     total: filteredMessages.length,
//                     results
//                 };

//                 return new Promise((resolve) => {
//                     setTimeout(() => {
//                         resolve({
//                             data: res as GetChatMessagesChatsChatIdMessagesGetApiResponse,
//                         });
//                     }, 2000);
//                 });
//             },
//         }),
//     }),
// });

// export const {
//     useMockChatsQuery,
//     useMockMessagesQuery
// } = mockSplitApi