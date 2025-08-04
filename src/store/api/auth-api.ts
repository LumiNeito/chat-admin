import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

interface LoginRequest {
    username: string;
    password: string
}

export interface BaseError {
    data: {
        detail: string
    }
}

interface LoginResponse {
    access_token: string;
    refresh_token: string
}



export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery: fetchBaseQuery({
        baseUrl: `/api/chat`,
        credentials: 'include'
    }),
    endpoints: (build) => ({
        login: build.mutation<LoginResponse, LoginRequest>
            ({
                query: (args) => ({
                    url: `/v1/auth/staff-token`,
                    method: 'POST',
                    body: args
                })
            })
    }),
})

export const {
    useLoginMutation
} = authApi