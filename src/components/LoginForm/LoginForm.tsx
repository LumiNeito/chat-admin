import React from "react";
import styles from './LoginForm.module.css'
import logo from './assets/logo.png'
import { BaseError, useLoginMutation } from "@/store/api/auth-api";
import { useRouter } from "next/router";
import { ToastContainer, toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as Yup from 'yup';

export const LoginForm = () => {


    const notify = (message: string) => toast.error(message);
    const router = useRouter()
    const [login, { isLoading }] = useLoginMutation()


    const {
        handleSubmit,
        handleChange,
        handleBlur,
        values,
        errors,
        touched
    } = useFormik({
        initialValues: {
            username: '',
            password: '',
        },
        validationSchema: Yup.object({
            username: Yup.string()
                .required('Поле не может быть пустым'),
            password: Yup.string()
                .required('Поле не может быть пустым'),
        }),
        onSubmit: async (values, { setErrors }) => {
            try {
                await handleLogin(values.username, values.password);
            } catch (error) {
                setErrors({
                    username: 'Неправильный логин',
                    password: 'Неправильный пароль'
                });
            }
        },
    });


    const handleLogin = async (username: string, password: string) => {
        if (username.trim().length === 0 || password.trim().length === 0) {
            notify('Введите данные')
            throw new Error('Введите данные');
        }

        try {
            const result = await login({
                username: username,
                password: password
            });

            if (result.error && 'data' in result.error || !result.data) {
                const err = result.error as BaseError
                notify(err.data?.detail)
                throw new Error(err.data?.detail || 'Ошибка авторизации');
            }

            localStorage.setItem('accessToken', result.data.access_token)
            localStorage.setItem('refreshToken', result.data.refresh_token)
            router.push('/')
        } catch (error) {
            throw error;
        }
    }

    return (
        <form onSubmit={handleSubmit} className={styles.container}>
            <div className={styles.title}>
                <img src={logo.src} className={styles.logo} />
                <div className={styles.titleText}>Горячая линия</div>
            </div>
            <div className={styles.inputsBlock}>
                <div className={styles.inputsTitle}>Добро пожаловать!</div>
                <div className={styles.inputWrapper}>
                    <div className={styles.inputBlock}>
                        <input
                            id='username'
                            name='username'
                            className={styles.input}
                            placeholder='Телефон'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.username} />
                    </div>
                    {touched.username && errors.username && (
                        <div className={styles.error}>{errors.username}</div>
                    )}
                </div>
                <div className={styles.inputWrapper}>
                    <div className={styles.inputBlock}>
                        <input
                            id='password'
                            name='password'
                            className={styles.input}
                            placeholder='Пароль'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values.password}
                            type="password" />
                    </div>
                    {touched.password && errors.password && (
                        <div className={styles.error}>{errors.password}</div>
                    )}
                </div>
            </div>
            <button className={styles.button} disabled={isLoading} type="submit" >Войти</button>
            <ToastContainer position="bottom-left" />
        </form>
    )
}