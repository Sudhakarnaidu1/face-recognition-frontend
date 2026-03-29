import Link from "next/link";
import { AuthCard } from "../Components/auth_card";
import { AuthForm } from "../FaceCapture/authform";
import styles from "./signup.module.css";

export default function SignupPage() {
  return (
    <div
      className={styles.container}
      style={{
        background: 'linear-gradient(135deg, #F0F8FF 0%, hsl(207, 60%, 85%) 100%)',
      }}
    >
      <div className={styles.cardWrapper}>
        <AuthCard
          title="Create Account"
          description="Join today! It's quick and easy."
          footerContent={
            <p className={styles.footerText}>
              Already have an account?{' '}
              <Link href="/Signin" className={styles.footerLink}>
                Sign In
              </Link>
            </p>
          }
        >
          <AuthForm isSignup />
        </AuthCard>
      </div>
    </div>
  );
}