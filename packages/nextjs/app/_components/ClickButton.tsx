"use client";

import { useRef } from "react";
import { useAccount } from "wagmi";
import styles from "~~/app/page.module.css";
import { useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

export function ClickButton() {
  const { chainId, isConnected } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const { writeContractAsync, isMining } = useScaffoldWriteContract({ contractName: "Clicker" });
  const clickInFlight = useRef(false);
  const disabled = !isConnected || chainId !== targetNetwork.id || isMining;

  async function handleClick() {
    if (disabled || clickInFlight.current) return;

    clickInFlight.current = true;
    try {
      await writeContractAsync({ functionName: "click" });
    } catch {
      // The Scaffold-ETH write hook already displays the transaction error.
    } finally {
      clickInFlight.current = false;
    }
  }

  return (
    <button
      type="button"
      className={styles.token}
      aria-label="Клик"
      aria-busy={isMining}
      disabled={disabled}
      onClick={handleClick}
    >
      <span aria-hidden="true">+</span>
    </button>
  );
}
