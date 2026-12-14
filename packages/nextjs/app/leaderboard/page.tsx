"use client";

import Link from "next/link";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import type { Address as WalletAddress } from "viem";
import styles from "~~/app/page.module.css";
import { useScaffoldReadContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

type LeaderboardEntry = {
  player: WalletAddress;
  totalPoints: bigint;
};

function LeaderboardResults() {
  const { targetNetwork } = useTargetNetwork();
  const { data, isDeploymentLoading, isContractDeployed, isFetching, isError, refetch } = useScaffoldReadContract({
    contractName: "Clicker",
    functionName: "getLeaderboard",
  });
  const entries: readonly LeaderboardEntry[] = data ?? [];

  if (isDeploymentLoading || (isFetching && !data)) {
    return (
      <div className={styles.leaderboardState} role="status">
        <span className="loading loading-spinner loading-sm" aria-hidden="true" />
        <p>Загружаем рейтинг…</p>
      </div>
    );
  }

  if (!isContractDeployed || isError) {
    function retry() {
      if (isContractDeployed) {
        void refetch();
      } else {
        window.location.reload();
      }
    }

    return (
      <div className={styles.leaderboardState} role="alert">
        <p>
          {isContractDeployed
            ? "Не удалось загрузить рейтинг."
            : "Рейтинг недоступен. Проверь, что Hardhat запущен и контракт Clicker развёрнут."}
        </p>
        <button type="button" className="btn btn-outline btn-sm rounded-lg" onClick={retry}>
          Повторить
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className={styles.leaderboardState} role="status">
        <p>В рейтинге пока нет игроков. Сделай первый клик, чтобы попасть в таблицу.</p>
      </div>
    );
  }

  return (
    <div className={styles.leaderboardTable}>
      <table className="table" aria-labelledby="leaderboard-title">
        <thead>
          <tr>
            <th scope="col">Место</th>
            <th scope="col">Игрок</th>
            <th scope="col" className="text-right">
              Очки
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ player, totalPoints }, position) => (
            <tr key={player}>
              <td className={styles.rank}>{position + 1}</td>
              <td>
                <Address address={player} chain={targetNetwork} onlyEnsOrAddress />
              </td>
              <td className={styles.leaderboardPoints}>{totalPoints.toLocaleString("ru-RU")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Leaderboard: NextPage = () => {
  return (
    <section className={styles.leaderboardStage} aria-labelledby="leaderboard-title">
      <div className={styles.leaderboardContent}>
        <Link href="/" className={styles.routeLink}>
          <span aria-hidden="true">←</span> К игре
        </Link>
        <h1 id="leaderboard-title" className={styles.leaderboardTitle}>
          Рейтинг игроков
        </h1>
        <LeaderboardResults />
      </div>
    </section>
  );
};

export default Leaderboard;
