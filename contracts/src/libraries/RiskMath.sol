// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

library RiskMath {
    uint256 internal constant BPS = 10_000;

    function weightedAverageBps(uint256 aBps, uint256 aWeight, uint256 bBps, uint256 bWeight)
        internal
        pure
        returns (uint256)
    {
        uint256 total = aWeight + bWeight;
        if (total == 0) return 0;
        return ((aBps * aWeight) + (bBps * bWeight)) / total;
    }

    function cappedScore(uint256 score) internal pure returns (uint256) {
        if (score > BPS) return BPS;
        return score;
    }
}
