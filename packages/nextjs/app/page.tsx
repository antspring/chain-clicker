"use client";

import styles from "./page.module.css";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import type { NextPage } from "next";
import { hardhat } from "viem/chains";
import { ClickButton } from "~~/app/_components/ClickButton";
import { PlayerStats } from "~~/app/_components/PlayerStats";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";

const Play: NextPage = () => {
  const { targetNetwork } = useTargetNetwork();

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
                <PlayerStats address={account.address} />
              </>
            ) : (
              <button type="button" className={`btn ${styles.connect}`} disabled={!mounted} onClick={openConnectModal}>
                Подключить кошелёк <span aria-hidden="true">↗</span>
              </button>
            )
          }
        </ConnectButton.Custom>
      </div>

      <div className={styles.artwork}>
        <div className={styles.orbits} aria-hidden="true" />
        <ClickButton />
      </div>
    </section>
  );
};

export default Play;
