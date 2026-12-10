"use client";

import Link from "next/link";
import { hardhat } from "viem/chains";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";

export const Header = () => {
  const { targetNetwork } = useTargetNetwork();

  return (
    <header className="navbar sticky top-0 z-20 min-h-16 justify-between gap-2 border-b border-base-300 bg-base-100 px-3 sm:static sm:px-6">
      <Link href="/" aria-label="ChainClicker" className="flex shrink-0 items-center gap-2.5 font-bold">
        <span
          aria-hidden="true"
          className="grid h-8 w-8 place-items-center rounded-lg bg-[#161225] text-xl leading-none text-[#c5ff5e]"
        >
          +
        </span>
        <span className="hidden sm:inline">ChainClicker</span>
      </Link>
      <div className="flex items-center">
        <RainbowKitCustomConnectButton />
        {targetNetwork.id === hardhat.id && <FaucetButton />}
      </div>
    </header>
  );
};
