import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import Router from 'next/router'

const rawBaseQuery = fetchBaseQuery({
    baseUrl: `/api/chat`,

    prepareHeaders: (headers) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

        if (token) {
            headers.set('Authorization', token)
        }

        return headers
    },
})

export const baseQueryWithAuthRedirect: BaseQueryFn<
    string | FetchArgs,
    unknown,
    any
> = async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.error && result.error.status === 401) {
        localStorage.removeItem('accessToken')
        Router.push('/auth');
    }

    return result;
};

export const chatBaseApi = createApi({
    baseQuery: baseQueryWithAuthRedirect,
    endpoints: () => ({}),
})