// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Clicker {
    struct Player {
        uint256 balance;
        uint256 totalPoints;
        uint256 upgradeLevel;
    }

    uint256 private constant BASE_POINTS_PER_CLICK = 1;
    uint256 private constant BASE_UPGRADE_COST = 10;
    mapping(address => Player) private players;

    event Clicked(address indexed player, uint256 pointsEarned);

    function click() external {
        Player storage player = players[msg.sender];
        uint256 earned = BASE_POINTS_PER_CLICK + player.upgradeLevel;
        player.balance += earned;
        player.totalPoints += earned;

        emit Clicked(msg.sender, earned);
    }

    function buyUpgrade() external {
        Player storage player = players[msg.sender];
        uint256 cost = upgradeCost(player.upgradeLevel);
        require(player.balance >= cost, "Not enough points");

        player.balance -= cost;
        player.upgradeLevel += 1;
    }

    function getPlayer(
        address account
    ) external view returns (uint256 balance, uint256 totalPoints, uint256 pointsPerClick, uint256 nextUpgradeCost) {
        Player storage player = players[account];
        return (
            player.balance,
            player.totalPoints,
            BASE_POINTS_PER_CLICK + player.upgradeLevel,
            upgradeCost(player.upgradeLevel)
        );
    }

    function upgradeCost(uint256 level) private pure returns (uint256) {
        return BASE_UPGRADE_COST * (level + 1);
    }
}
