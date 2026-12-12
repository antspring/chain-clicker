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

const Leaderboard: NextPage = () => {
  const { targetNetwork } = useTargetNetwork();
  const { data } = useScaffoldReadContract({
    contractName: "Clicker",
    functionName: "getLeaderboard",
  });
  const entries: readonly LeaderboardEntry[] = data ?? [];

  return (
    <section className={styles.leaderboardStage} aria-labelledby="leaderboard-title">
      <div className={styles.leaderboardContent}>
        <Link href="/" className={styles.routeLink}>
          <span aria-hidden="true">←</span> К игре
        </Link>
        <h1 id="leaderboard-title" className={styles.leaderboardTitle}>
          Рейтинг игроков
        </h1>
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
      </div>
    </section>
  );
};

export default Leaderboard;
