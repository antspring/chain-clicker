"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import type { NextPage } from "next";
import type { Address } from "viem";
import { hardhat } from "viem/chains";
import { useAccount } from "wagmi";
import { ClickButton } from "~~/app/_components/ClickButton";
import { PlayerStats } from "~~/app/_components/PlayerStats";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";
import { getParsedError } from "~~/utils/scaffold-eth";

type GameAction = "click" | "buyUpgrade";

type TransactionStatus = {
  address: Address;
  action: GameAction;
  state: "sending" | "confirming" | "success" | "error";
  message: string;
};

function describeTransactionError(error: unknown) {
  const reason = getParsedError(error);
  if (/rejected|denied transaction/i.test(reason)) return "Подпись транзакции отклонена.";
  if (/insufficient funds|not enough funds|doesn.t have enough funds/i.test(reason)) {
    return "На кошельке не хватает ETH для комиссии.";
  }
  if (/nonce too high/i.test(reason)) return "Кошелёк хранит старый nonce. Проверь данные сети Hardhat в MetaMask.";
  if (/Not enough points/i.test(reason)) return "Недостаточно очков для покупки улучшения.";
  return reason;
}

const Play: NextPage = () => {
  const { address, chainId, isConnected } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "Clicker" });
  const actionInFlight = useRef(false);
  const [transaction, setTransaction] = useState<TransactionStatus | null>(null);
  const pendingAction =
    transaction?.state === "sending" || transaction?.state === "confirming" ? transaction.action : null;
  const actionsDisabled = !isConnected || chainId !== targetNetwork.id || pendingAction !== null;
  const visibleTransaction = transaction?.address === address ? transaction : null;

  async function runAction(functionName: GameAction) {
    if (!address || actionsDisabled || actionInFlight.current) return;

    const details = { address, action: functionName };
    actionInFlight.current = true;
    setTransaction({ ...details, state: "sending", message: "Отправляем транзакцию…" });
    try {
      const hash = await writeContractAsync(
        { functionName },
        {
          showNotifications: false,
          onSuccess: () => setTransaction({ ...details, state: "confirming", message: "Ждём подтверждения сети…" }),
        },
      );

      if (hash) {
        const message = functionName === "click" ? "Клик подтверждён." : "Улучшение куплено.";
        setTransaction({ ...details, state: "success", message });
      } else {
        setTransaction({
          ...details,
          state: "error",
          message: "Транзакция не отправлена. Проверь подключение к игре.",
        });
      }
    } catch (error) {
      setTransaction({ ...details, state: "error", message: describeTransactionError(error) });
    } finally {
      actionInFlight.current = false;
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
      {visibleTransaction && (
        <p className={styles.transactionStatus} data-state={visibleTransaction.state} role="status">
          {visibleTransaction.message}
        </p>
      )}
    </section>
  );
};

export default Play;
