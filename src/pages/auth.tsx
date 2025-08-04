import { LoginForm } from "@/components/LoginForm/LoginForm";
import styles from '../styles/auth.module.css'




export default function AuthPage() {
    return (
        <div className={styles.authPage}>
            <div className={styles.loginFormBlock}>
                <LoginForm />
            </div>
        </div>
    )
}