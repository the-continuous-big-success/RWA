// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IPaymentManager {
    function depositRepayment(bytes32 assetId, uint256 amount) external;
    function distributePayments(bytes32 assetId) external;
    function claimEarnings(bytes32 assetId) external;
}
