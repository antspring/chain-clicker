import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

async function deployFixture() {
  const [firstPlayer, secondPlayer] = await ethers.getSigners();
  const clicker = await ethers.deployContract("Clicker", firstPlayer);
  await clicker.waitForDeployment();

  return { clicker, firstPlayer, secondPlayer };
}

describe("Clicker", function () {
  it("tracks points separately for each player", async function () {
    const { clicker, firstPlayer, secondPlayer } = await networkHelpers.loadFixture(deployFixture);
    const secondPlayerClicker = await ethers.getContractAt("Clicker", clicker, secondPlayer);

    const initialStats = await clicker.getPlayer(firstPlayer.address);
    expect(initialStats.balance).to.equal(0n);
    expect(initialStats.totalPoints).to.equal(0n);

    await (await clicker.click()).wait();
    await (await clicker.click()).wait();
    await (await secondPlayerClicker.click()).wait();

    const firstPlayerStats = await clicker.getPlayer(firstPlayer.address);
    expect(firstPlayerStats.balance).to.equal(2n);
    expect(firstPlayerStats.totalPoints).to.equal(2n);

    const secondPlayerStats = await clicker.getPlayer(secondPlayer.address);
    expect(secondPlayerStats.balance).to.equal(1n);
    expect(secondPlayerStats.totalPoints).to.equal(1n);
  });

  it("emits Clicked with the player address and points earned", async function () {
    const { clicker, firstPlayer } = await networkHelpers.loadFixture(deployFixture);

    await expect(clicker.click()).to.emit(clicker, "Clicked").withArgs(firstPlayer.address, 1n);
  });

  it("spends points on an upgrade and increases the next click reward", async function () {
    const { clicker, firstPlayer } = await networkHelpers.loadFixture(deployFixture);

    for (let count = 0; count < 10; count += 1) {
      await (await clicker.click()).wait();
    }

    await (await clicker.buyUpgrade()).wait();

    const upgradedStats = await clicker.getPlayer(firstPlayer.address);
    expect(upgradedStats.balance).to.equal(0n);
    expect(upgradedStats.totalPoints).to.equal(10n);
    expect(upgradedStats.pointsPerClick).to.equal(2n);
    expect(upgradedStats.nextUpgradeCost).to.equal(20n);

    await expect(clicker.click()).to.emit(clicker, "Clicked").withArgs(firstPlayer.address, 2n);

    const statsAfterClick = await clicker.getPlayer(firstPlayer.address);
    expect(statsAfterClick.balance).to.equal(2n);
    expect(statsAfterClick.totalPoints).to.equal(12n);
  });

  it("rejects an upgrade when the player has too few points", async function () {
    const { clicker, firstPlayer } = await networkHelpers.loadFixture(deployFixture);
    await (await clicker.click()).wait();
    const statsBeforePurchase = await clicker.getPlayer(firstPlayer.address);

    await expect(clicker.buyUpgrade()).to.be.revertedWith("Not enough points");

    expect(await clicker.getPlayer(firstPlayer.address)).to.deep.equal(statsBeforePurchase);
  });
});
