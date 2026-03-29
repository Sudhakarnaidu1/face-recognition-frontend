import Link from "next/link";
import { AuthCard } from "../Components/auth_card";
import { AuthForm } from "../FaceCapture/authform";
import styles from "./signin.module.css";

export default function SigninPage() {
  return (
    <div
      className={styles.container}
      style={{
        background: 'linear-gradient(135deg, #F0F8FF 0%, hsl(207, 60%, 85%) 100%)',
      }}
    >
      <div className={styles.cardWrapper}>
        <AuthCard
          title="Sign In"
          description="Welcome back! Sign in with your credentials or face."
          footerContent={
            <p className={styles.footerText}>
              Don't have an account?{' '}
              <Link href="/Signup" className={styles.footerLink}>
                Sign Up
              </Link>
            </p>
          }
        >
          <AuthForm isSignup={false} />
        </AuthCard>
      </div>
    </div>
  );
}