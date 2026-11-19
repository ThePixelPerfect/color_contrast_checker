import type { ReactNode } from 'react';
import { AppIcon } from '../Icons';
import styles from './AppHeader.module.css';

interface AppHeaderProps {
  children?: ReactNode;
}

export function AppHeader({ children }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.title}>
        <AppIcon size={22} />
        <h1 className={styles.name}>Contrast Checker</h1>
      </div>
      <div className={styles.actions}>{children}</div>
    </header>
  );
}
