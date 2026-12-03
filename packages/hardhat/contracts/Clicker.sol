// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Clicker {
    struct Player {
        uint256 balance;
        uint256 totalPoints;
        uint256 upgradeLevel;
    }

    struct LeaderboardEntry {
        address player;
        uint256 totalPoints;
    }

    uint256 private constant BASE_POINTS_PER_CLICK = 1;
    uint256 private constant BASE_UPGRADE_COST = 10;
    uint256 private constant LEADERBOARD_SIZE = 10;
    mapping(address => Player) private players;
    address[] private playerAccounts;

    event Clicked(address indexed player, uint256 pointsEarned);

    function click() external {
        Player storage player = players[msg.sender];
        if (player.totalPoints == 0) {
            playerAccounts.push(msg.sender);
        }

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

    function getLeaderboard() external view returns (LeaderboardEntry[] memory entries) {
        uint256 playerCount = playerAccounts.length;
        uint256 size = playerCount < LEADERBOARD_SIZE ? playerCount : LEADERBOARD_SIZE;
        entries = new LeaderboardEntry[](size);

        // Scan in first-click order so earlier players stay ahead on ties.
        for (uint256 i = 0; i < playerCount; i++) {
            address account = playerAccounts[i];
            uint256 totalPoints = players[account].totalPoints;
            uint256 position = size - 1;
            if (totalPoints <= entries[position].totalPoints) {
                continue;
            }

            while (position > 0 && totalPoints > entries[position - 1].totalPoints) {
                entries[position] = entries[position - 1];
                position -= 1;
            }
            entries[position] = LeaderboardEntry(account, totalPoints);
        }
    }

    function upgradeCost(uint256 level) private pure returns (uint256) {
        return BASE_UPGRADE_COST * (level + 1);
    }
}
