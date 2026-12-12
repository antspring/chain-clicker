"use client";

import styles from "~~/app/page.module.css";

type ClickButtonProps = {
  disabled: boolean;
  isClicking: boolean;
  onClick: () => void;
};

export function ClickButton({ disabled, isClicking, onClick }: ClickButtonProps) {
  return (
    <button
      type="button"
      className={styles.token}
      aria-label="Клик"
      aria-busy={isClicking}
      disabled={disabled}
      onClick={onClick}
    >
      <span aria-hidden="true">+</span>
    </button>
  );
}
