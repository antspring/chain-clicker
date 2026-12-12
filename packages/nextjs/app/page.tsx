"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import type { NextPage } from "next";
import { hardhat } from "viem/chains";
import { useAccount } from "wagmi";
import { ClickButton } from "~~/app/_components/ClickButton";
import { PlayerStats } from "~~/app/_components/PlayerStats";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

type GameAction = "click" | "buyUpgrade";

const Play: NextPage = () => {
  const { chainId, isConnected } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "Clicker" });
  const actionInFlight = useRef(false);
  const [pendingAction, setPendingAction] = useState<GameAction | null>(null);
  const actionsDisabled = !isConnected || chainId !== targetNetwork.id || pendingAction !== null;

  async function runAction(functionName: GameAction) {
    if (actionsDisabled || actionInFlight.current) return;

    actionInFlight.current = true;
    setPendingAction(functionName);
    try {
      await writeContractAsync({ functionName });
    } catch {
      // The Scaffold-ETH write hook already displays the transaction error.
    } finally {
      actionInFlight.current = false;
      setPendingAction(null);
    }
  }

  return (
    <section aria-labelledby="game-title" className={styles.stage}>
      <div className={styles.content}>
        <h1 id="game-title" className={styles.title}>
          Chain<span>Clicker</span>
        </h1>
        <p className={styles.description}>
          Зарабатывай очки за клики, покупай улучшения и поднимайся в общем рейтинге.
        </p>

        <ConnectButton.Custom>
          {({ account, mounted, openConnectModal }) =>
            mounted && account ? (
              <>
                <div className={styles.wallet}>
                  <span>Кошелёк игрока</span>
                  <div className="flex flex-wrap items-center justify-center gap-y-2">
                    <RainbowKitCustomConnectButton />
                    {targetNetwork.id === hardhat.id && <FaucetButton />}
                  </div>
                </div>
                <PlayerStats
                  address={account.address}
                  actionsDisabled={actionsDisabled}
                  isBuying={pendingAction === "buyUpgrade"}
                  onBuyUpgrade={() => runAction("buyUpgrade")}
                />
              </>
            ) : (
              <button type="button" className={`btn ${styles.connect}`} disabled={!mounted} onClick={openConnectModal}>
                Подключить кошелёк <span aria-hidden="true">↗</span>
              </button>
            )
          }
        </ConnectButton.Custom>
        <div className="mt-5">
          <Link href="/leaderboard" className={styles.routeLink}>
            Общий рейтинг <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className={styles.artwork}>
        <div className={styles.orbits} aria-hidden="true" />
        <ClickButton
          disabled={actionsDisabled}
          isClicking={pendingAction === "click"}
          onClick={() => runAction("click")}
        />
      </div>
    </section>
  );
};

export default Play;
