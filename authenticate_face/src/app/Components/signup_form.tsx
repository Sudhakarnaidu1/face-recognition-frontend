"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, User, LockKeyhole } from "lucide-react";
import { SignupSchema, type SignupFormValues } from "../lib/auth";
import { useToast } from "../hooks/use_toast";
import styles from "./signupform.module.css";

export function SignupForm({ onFinishFaceRegistration }: { onFinishFaceRegistration: (data: SignupFormValues) => void }) {
  const { toast } = useToast();
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(SignupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const isFormValid = form.formState.isValid;

  async function onSubmit(values: SignupFormValues) {
    try {
      console.log('coming here')
      const res = await fetch('http://localhost:8000/api/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      console.log('coming here 1')
      const data = await res.json();
      console.log('Registration response:', data);
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      
      toast({
        title: "Details Saved",
        description: `Proceed to face registration, ${values.name}!`,
      });
      onFinishFaceRegistration({ ...values, email: data.email });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message === "User already registered" ? "This email is already registered." : error.message,
        variant: "destructive",
      });
    }
  }

  return (
    <div className={styles.formContainer}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.formItem}>
          <label className={styles.formLabel}>Name</label>
          <div className={styles.inputWrapper}>
            <User className={styles.inputIcon} />
            <input
              type="text"
              placeholder="John Doe"
              {...form.register("name")}
              className={styles.input}
            />
          </div>
          {form.formState.errors.name && (
            <p className={styles.formMessage}>{form.formState.errors.name.message}</p>
          )}
        </div>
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
        <button
          type="submit"
          className={styles.submitButton}
          disabled={!isFormValid || form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? "Saving..." : "Finish Face Registration"}
        </button>
      </form>
    </div>
  );
}