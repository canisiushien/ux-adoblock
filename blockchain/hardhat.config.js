require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
/*
module.exports = {
  solidity: "0.8.34",
  paths: {
    //sources: "./blockchain/contracts"
    artifacts: "../src/assets/artifacts" // pour que l'ABI soit dispo dans Angular
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545", // réseau local Hardhat. Peut être changer pour utiliser Sepolia
      chainId: 31337 //Ce id doit correspondre à celui configuré dans le reseau sur MetaMask
    }
  }
};
*/
//la limite de gas par transaction introduite avec l'hardfork Osaka (EIP-7825) : le plafond est de 16 777 216 (2²⁴) gas par transaction. Hardhat 3 (et les versions récentes de Hardhat 2)
module.exports = {
  solidity: {
    version: "0.8.34",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    //sources: "./blockchain/contracts"
    artifacts: "../src/assets/artifacts", // pour que l'ABI soit dispo dans Angular
  },
  networks: {
    // Réseau interne utilisé par `npx hardhat node`
    hardhat: {
      chainId: 31337, 
      blockGasLimit: 60000000,
      gas: 16000000, // sous le plafond de 16 777 216
    },
    localhost: {
      url: "http://127.0.0.1:8545", // réseau local Hardhat. peut être changé pour Sepolia
      chainId: 31337, // doit correspondre à l'ID du réseau configuré dans MetaMask
      gas: 16000000, // sous le plafond de 16 777 216
    },
  },
};