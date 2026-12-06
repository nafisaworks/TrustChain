// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ProductWarranty {

    address public manufacturer;

    struct Product {
        string productId;
        string productName;
        string manufacturerName;
        address currentOwner;
        uint256 purchaseDate;
        uint256 warrantyMonths;
        bool exists;
    }

    mapping(string => Product) private products;

    event ProductRegistered(
        string productId,
        string productName,
        address owner
    );

    event OwnershipTransferred(
        string productId,
        address previousOwner,
        address newOwner
    );

    constructor() {
        manufacturer = msg.sender;
    }

    modifier onlyManufacturer() {
        require(
            msg.sender == manufacturer,
            "Only manufacturer can perform this action"
        );
        _;
    }

    function registerProduct(
        string memory _productId,
        string memory _productName,
        string memory _manufacturerName,
        uint256 _warrantyMonths
    ) public onlyManufacturer {

        require(
            !products[_productId].exists,
            "Product already registered"
        );

        products[_productId] = Product(
            _productId,
            _productName,
            _manufacturerName,
            manufacturer,
            block.timestamp,
            _warrantyMonths,
            true
        );

        emit ProductRegistered(
            _productId,
            _productName,
            manufacturer
        );
    }

    function verifyProduct(
        string memory _productId
    )
        public
        view
        returns (
            string memory,
            string memory,
            string memory,
            address,
            uint256,
            uint256,
            bool
        )
    {
        require(
            products[_productId].exists,
            "Product not found"
        );

        Product memory product = products[_productId];

        return (
            product.productId,
            product.productName,
            product.manufacturerName,
            product.currentOwner,
            product.purchaseDate,
            product.warrantyMonths,
            product.exists
        );
    }

    function transferOwnership(
        string memory _productId,
        address _newOwner
    ) public {

        require(
            products[_productId].exists,
            "Product not found"
        );

        require(
            msg.sender == products[_productId].currentOwner,
            "Only current owner can transfer ownership"
        );

        require(
            _newOwner != address(0),
            "Invalid new owner"
        );

        address previousOwner =
            products[_productId].currentOwner;

        products[_productId].currentOwner = _newOwner;

        emit OwnershipTransferred(
            _productId,
            previousOwner,
            _newOwner
        );
    }

    function isWarrantyValid(
        string memory _productId
    ) public view returns (bool) {

        require(
            products[_productId].exists,
            "Product not found"
        );

        Product memory product = products[_productId];

        uint256 warrantyEnd =
            product.purchaseDate +
            (product.warrantyMonths * 30 days);

        return block.timestamp <= warrantyEnd;
    }
}