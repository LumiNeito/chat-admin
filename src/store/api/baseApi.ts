import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'


export const baseSplitApi = createApi({
    baseQuery: fetchBaseQuery({
        baseUrl: `${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://rm-hotline.ru'}/api/chat`,

        prepareHeaders: (headers, {  }) => {
            const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

            if (token) {
                headers.set('Authorization', token)
            }

            return headers
        },
    }),
    endpoints: () => ({}),
})

