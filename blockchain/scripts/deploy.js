//on importe le module hardhat
const hre = require("hardhat");

//on definit la fonction principale de deploiement
async function main() {
  //on recupere le compte EOA qui execute le deploiement du contrat
  const [deployer] = await hre.ethers.getSigners();
  console.log("Déploiement avec le compte :", deployer.address);

  //on recupere le contrat pour la construction de l'abi et autres
  const Contract = await hre.ethers.getContractFactory("DocumentAdministratif");
  //on deploie le contrat
  const contract = await Contract.deploy();
  //on s'assure que le contrat est deployé car le deploiement peut prendre quelques instants de retard
  //await contract.deployed(); //pour ethers v5
  await contract.waitForDeployment(); //pour ethers v6 dans notre cas. ie Attend que le contrat soit réellement miné
  console.log("Déploiement en cours...", Contract);

  //console.log("Contrat déployé à l'adresse :", contract.address); //pour ethers v5
  const contractAddress = await contract.getAddress();
  console.log("Contrat déployé à l'adresse :", contractAddress);//pour ethers v6 dans notre cas
}

//on appelle la fonction principale de deploiement
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});