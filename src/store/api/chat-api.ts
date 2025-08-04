import { chatBaseApi as api } from "./chat-base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    uploadFileUploadPost: build.mutation<
      UploadFileUploadPostApiResponse,
      UploadFileUploadPostApiArg
    >({
      query: (queryArg) => ({
        url: `/upload`,
        method: "POST",
        body: queryArg.bodyUploadFileUploadPost,
      }),
    }),
    createChatForSupportChatsPost: build.mutation<
      CreateChatForSupportChatsPostApiResponse,
      CreateChatForSupportChatsPostApiArg
    >({
      query: () => ({ url: `/chats`, method: "POST" }),
    }),
    getChatMessagesChatsChatIdMessagesGet: build.query<
      GetChatMessagesChatsChatIdMessagesGetApiResponse,
      GetChatMessagesChatsChatIdMessagesGetApiArg
    >({
      query: (queryArg) => ({
        url: `/chats/${queryArg.chatId}/messages`,
        params: {
          limit: queryArg.limit,
          offset: queryArg.offset,
        },
      }),
    }),
    getMyChatsMyChatsGet: build.query<
      GetMyChatsMyChatsGetApiResponse,
      GetMyChatsMyChatsGetApiArg
    >({
      query: (queryArg) => ({
        url: `/my_chats`,
        params: {
          limit: queryArg.limit,
          offset: queryArg.offset,
          user_name: queryArg.userName,
        },
      }),
    }),
    sendMessageSendMessagePost: build.mutation<
      SendMessageSendMessagePostApiResponse,
      SendMessageSendMessagePostApiArg
    >({
      query: (queryArg) => ({
        url: `/send_message`,
        method: "POST",
        body: queryArg.messageIn,
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as chatApi };
export type UploadFileUploadPostApiResponse = any;
export type UploadFileUploadPostApiArg = {
  bodyUploadFileUploadPost: BodyUploadFileUploadPost;
};
export type CreateChatForSupportChatsPostApiResponse = any;
export type CreateChatForSupportChatsPostApiArg = void;
export type GetChatMessagesChatsChatIdMessagesGetApiResponse = ChatMessagesResponse;
export type GetChatMessagesChatsChatIdMessagesGetApiArg = {
  chatId: number;
  limit?: number;
  offset?: number;
};
export type GetMyChatsMyChatsGetApiResponse = ChatListResponse;
export type GetMyChatsMyChatsGetApiArg = {
  limit?: number;
  offset?: number;
  userName?: string | null;
};
export type SendMessageSendMessagePostApiResponse = any;
export type SendMessageSendMessagePostApiArg = {
  messageIn: MessageIn;
};
export type ValidationError = {
  loc: (string | number)[];
  msg: string;
  type: string;
};
export type HttpValidationError = {
  detail?: ValidationError[];
};
export type BodyUploadFileUploadPost = FormData;
export type MessageFileResponse = {
  id: number;
  filename: string;
  file_url: string;
  file_size?: number | null;
};
export type MessageResponse = {
  id: number;
  content?: string | null;
  timestamp: string;
  chat_id: number;
  status: string;
  sender_id?: number;
  receiver_id?: number | null;
  sender_name: string;
  files?: MessageFileResponse[];
};
export type ChatMessagesResponse = {
  offset: number;
  limit: number;
  total: number;
  results: MessageResponse[];
};
export type LastMessage = {
  id: number;
  content: string;
  timestamp: string;
  sender_id: number;
};
export type ChatItem = {
  id: number;
  user_id: number;
  user_name: string;
  admin_id?: number | null;
  created_at: string;
  last_message: LastMessage | null;
  unread_count: number;
};
export type ChatListResponse = {
  offset: number;
  limit: number;
  total: number;
  results: ChatItem[];
};
export type MessageIn = {
  chat_id: number;
  content?: string;
  file_ids?: number[] | null;
};
export const {
  useUploadFileUploadPostMutation,
  useCreateChatForSupportChatsPostMutation,
  useGetChatMessagesChatsChatIdMessagesGetQuery,
  useGetMyChatsMyChatsGetQuery,
  useSendMessageSendMessagePostMutation,
} = injectedRtkApi;
