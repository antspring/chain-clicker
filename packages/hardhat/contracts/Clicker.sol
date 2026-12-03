// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Clicker {
    struct Player {
        uint256 balance;
        uint256 totalPoints;
    }

    uint256 private constant BASE_POINTS_PER_CLICK = 1;
    mapping(address => Player) private players;

    function click() external {
        Player storage player = players[msg.sender];
        player.balance += BASE_POINTS_PER_CLICK;
        player.totalPoints += BASE_POINTS_PER_CLICK;
    }

    function getPlayer(address account) external view returns (uint256 balance, uint256 totalPoints) {
        Player storage player = players[account];
        return (player.balance, player.totalPoints);
    }
}
