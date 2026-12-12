"use client";

import type { Address } from "viem";
import styles from "~~/app/page.module.css";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const pointsFormat = new Intl.NumberFormat("ru-RU");

type PlayerStatsProps = {
  address: Address;
  actionsDisabled: boolean;
  isBuying: boolean;
  onBuyUpgrade: () => void;
};

export function PlayerStats({ address, actionsDisabled, isBuying, onBuyUpgrade }: PlayerStatsProps) {
  const { data, isLoading, isError } = useScaffoldReadContract({
    contractName: "Clicker",
    functionName: "getPlayer",
    args: [address],
  });

  if (!data) {
    const message = isLoading
      ? "Загружаем статистику…"
      : isError
        ? "Не удалось загрузить статистику."
        : "Статистика пока недоступна.";

    return (
      <p className={styles.statsStatus} role="status">
        {message}
      </p>
    );
  }

  const [balance, totalPoints, pointsPerClick, nextUpgradeCost] = data;
  const stats = [
    { label: "Баланс очков", value: balance },
    { label: "Всего заработано", value: totalPoints },
    { label: "Очков за клик", value: pointsPerClick },
    { label: "Цена улучшения", value: nextUpgradeCost },
  ];

  return (
    <div className={styles.statsPanel}>
      <dl className={styles.stats} aria-label="Статистика игрока">
        {stats.map(({ label, value }) => (
          <div key={label} className={styles.stat}>
            <dt>{label}</dt>
            <dd>{pointsFormat.format(value)}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className={`btn ${styles.upgrade}`}
        aria-busy={isBuying}
        disabled={actionsDisabled || balance < nextUpgradeCost}
        onClick={onBuyUpgrade}
      >
        Купить улучшение
      </button>
    </div>
  );
}
