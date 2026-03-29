import type { ReactNode } from 'react';
import styles from './signinform.module.css';

interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  footerContent?: ReactNode;
  className?: string;
}

export function AuthCard({ title, description, children, footerContent, className }: AuthCardProps) {
  return (
    <div className={`${styles.card} ${className || ''}`}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {description && <p className={styles.cardDescription}>{description}</p>}
      </div>
      <div className={styles.cardContent}>
        {children}
      </div>
      {footerContent && (
        <div className={styles.cardFooter}>
          {footerContent}
        </div>
      )}
    </div>
  );
}