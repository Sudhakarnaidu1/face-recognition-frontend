"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, LockKeyhole, UserPlus } from "lucide-react";
import { SigninSchema, type SigninFormValues } from "../lib/auth";
import { useToast } from "../hooks/use_toast";
import { useState } from "react";
import styles from "./signupform.module.css";

export function SigninForm({ onSwitchToFace }: { onSwitchToFace: (email: string) => void }) {
  const { toast } = useToast();
  const [loginMode, setLoginMode] = useState<"password" | "face">("password");
  const form = useForm<SigninFormValues>({
    resolver: zodResolver(SigninSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onPasswordSubmit(values: SigninFormValues) {
    try {
      const res = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      toast({
        title: "Signin Successful",
        description: "Welcome back!",
      });
      form.reset();
    } catch (error: any) {
      toast({
        title: "Signin Failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  }

  async function onFaceLogin() {
    const email = form.getValues('email');
    if (!email || !SigninSchema.shape.email.safeParse(email).success) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email to proceed with face login.",
        variant: "destructive",
      });
      return;
    }
    onSwitchToFace(email);
  }

  return (
    <div className={styles.formContainer}>
      <div className={styles.tabContainer}>
  <div className={styles.tabList}>
    <button
      type="button"
      onClick={() => setLoginMode("password")}
      className={`${styles.tab} ${loginMode === "password" ? styles.tabActive : ""}`}
    >
      Sign In with Password
    </button>
    <button
      type="button"
      onClick={() => setLoginMode("face")}
      className={`${styles.tab} ${loginMode === "face" ? styles.tabActive : ""}`}
    >
      Sign In with Face
    </button>
  </div>
</div>

      <form onSubmit={form.handleSubmit(onPasswordSubmit)} className={styles.form}>
        <div className={styles.formItem}>
          <label className={styles.formLabel}>Email</label>
          <div className={styles.inputWrapper}>
            <Mail className={styles.inputIcon} />
            <input
              type="email"
              placeholder="name@example.com"
              {...form.register("email")}
              className={styles.input}
            />
          </div>
          {form.formState.errors.email && (
            <p className={styles.formMessage}>{form.formState.errors.email.message}</p>
          )}
        </div>

        {loginMode === "password" && (
          <div className={styles.formItem}>
            <label className={styles.formLabel}>Password</label>
            <div className={styles.inputWrapper}>
              <LockKeyhole className={styles.inputIcon} />
              <input
                type="password"
                placeholder="••••••••"
                {...form.register("password")}
                className={styles.input}
              />
            </div>
            {form.formState.errors.password && (
              <p className={styles.formMessage}>{form.formState.errors.password.message}</p>
            )}
          </div>
        )}

        {loginMode === "password" ? (
          <button
            type="submit"
            className={styles.submitButton}
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        ) : (
          <button
            type="button"
            onClick={onFaceLogin}
            className={styles.submitButton}
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Processing..." : "Proceed to Face Login"}
          </button>
        )}
      </form>
    </div>
  );
}