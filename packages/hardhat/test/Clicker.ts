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
});
