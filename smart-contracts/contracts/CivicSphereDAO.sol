// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CivicSphereDAO {
    struct Proposal {
        uint256 id;
        string title;
        string description;
        uint256 votesFor;
        uint256 votesAgainst;
        bool executed;
        address proposer;
    }

    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    address public treasury;

    event ProposalCreated(uint256 indexed id, string title, string description, address indexed proposer);
    event Voted(uint256 indexed id, address indexed voter, bool support, uint256 weight);
    event Executed(uint256 indexed id);
    event Deposit(address indexed from, uint256 amount);

    constructor() {
        treasury = address(0);
    }

    function setTreasury(address _treasury) external {
        require(treasury == address(0) || msg.sender == treasury, "not authorized");
        treasury = _treasury;
    }

    function createProposal(string memory title, string memory description) external returns (uint256) {
        proposalCount += 1;
        proposals[proposalCount] = Proposal({
            id: proposalCount,
            title: title,
            description: description,
            votesFor: 0,
            votesAgainst: 0,
            executed: false,
            proposer: msg.sender
        });
        emit ProposalCreated(proposalCount, title, description, msg.sender);
        return proposalCount;
    }

    function vote(uint256 id, bool support) external {
        require(id > 0 && id <= proposalCount, "invalid id");
        Proposal storage p = proposals[id];
        require(!p.executed, "executed");
        uint256 weight = 1; // simple 1 address = 1 vote
        if (support) p.votesFor += weight; else p.votesAgainst += weight;
        emit Voted(id, msg.sender, support, weight);
    }

    function execute(uint256 id) external {
        require(id > 0 && id <= proposalCount, "invalid id");
        Proposal storage p = proposals[id];
        require(!p.executed, "executed");
        require(p.votesFor >= p.votesAgainst, "not passed");
        p.executed = true;
        emit Executed(id);
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }
}
