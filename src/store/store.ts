import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query'
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import { chatApi } from './api/chat-api';
import chatSlice from './slices/chatSlice';
import { authApi } from './api/auth-api';
import logger from 'redux-logger';

export const store = configureStore({
    reducer: {
        [chatApi.reducerPath]: chatApi.reducer,
        [authApi.reducerPath]: authApi.reducer,
        chatSetter: chatSlice
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(chatApi.middleware)
            .concat(authApi.middleware)
            .concat(logger)
});

setupListeners(store.dispatch)
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;