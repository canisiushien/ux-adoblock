import { Injectable } from '@angular/core';
import { ethers } from 'ethers';
import DocumentAdministratifAbi from '../../../assets/artifacts/contracts/DocumentAdministratif.sol/DocumentAdministratif.json';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EthereumService {
  private provider!: ethers.BrowserProvider;
  private signer!: ethers.Signer;
  private contract!: ethers.Contract;

  private readonly CHAIN_ID = 31337n;
  private readonly CHAIN_ID_HEX = '0x7a69';
  private readonly gasLimit = 16000000; // sous le plafond de 16 777 216

  // Initialisation du client web
  async initContract() {
    const ethereum = (window as any).ethereum;

    if (!ethereum) {
      alert('MetaMask non détecté !');
      return;
    }

    // 1. Forcer le bon réseau AVANT de créer le provider
    await this.ensureHardhatNetwork(ethereum);

    // 2. Créer le provider et demander l'accès au compte
    this.provider = new ethers.BrowserProvider(ethereum);
    await this.provider.send('eth_requestAccounts', []);

    // 3. Garde-fou : refuser tout autre réseau
    const network = await this.provider.getNetwork();
    if (network.chainId !== this.CHAIN_ID) {
      throw new Error('Mauvais réseau : passez sur  Local Hardhat ADOBLOCK (31337)');
    }

    this.signer = await this.provider.getSigner();
    console.log('initContract() OK. signer =', await this.signer.getAddress());

    this.contract = new ethers.Contract(
      environment.contractAddress,
      DocumentAdministratifAbi.abi,
      this.signer
    );
  }

  private async ensureHardhatNetwork(ethereum: any) {
    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: this.CHAIN_ID_HEX }],
      });
    } catch (err: any) {
      // 4902 = réseau absent de MetaMask : on l'ajoute
      if (err.code === 4902) {
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: this.CHAIN_ID_HEX,
            chainName: 'LOCAL HARDHAT ADOBLOCK',
            rpcUrls: ['http://127.0.0.1:8545'],
            nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
          }],
        });
      } else {
        throw err;
      }
    }
  }

  /**
   * Service Ethereum permettant de demander des transactions d'enregistrement via le contrat intelligent
   * 
   * @param _hashEncoded : le hash encodé (base 64) du document à stocker
   * @param _signedHashEncoded : la signature numérique appliquée au docment à stocker
   * @param _publicKeyEncoded : la clé publique de l'auteur du document à stocker
   * @returns 
   */
  async storeDocument(_hashEncoded: string, _signedHashEncoded: string, _publicKeyEncoded: string): Promise<any> {
    console.log('Appel de ethereum.service.storeDocument()');
    await this.initContract();
    const tx = await this.contract.storeAdministrativeDocument(_hashEncoded, _signedHashEncoded, _publicKeyEncoded
      //, { gasLimit: this.gasEstimated  /* valeur standard ajustable. Exigée dans EIP-1559 obsolete */ }
    );
    console.log('========tx = ', tx);
    const receipt = await tx.wait();

    // Écouter l'événement
    const event = receipt.logs?.[0];
    console.log('Event reçu :', event);

    //retourner la reponse venant de la blockchain
    return {
      receipt,
      nonce: tx.nonce
    };
  }

  /**
   * Service Ethereum permettant de demander des transactions de recherche via le contrat intelligent
   * 
   * @param _hashEncoded : le hash encodé (base 64) du document à rechercher
   * @returns 
   */
  async getDocument(_hashEncoded: string): Promise<any> {
    console.log('Appel de ethereum.service.getDocument()');
    await this.initContract();
    try {
      const doc = await this.contract.getAdministrativeDocument(_hashEncoded);
      // doc est un tableau ou objet tuple : [hash, signedHash, pubKey, timestamp]
      console.log('Response reçue :', doc);
      return {
        hashEncoded: doc[0],
        signedHashEncoded: doc[1],
        publicKeyEncoded: doc[2],
        timestamp: Number(doc[3]),
        isKeyRevoked: doc[4]
      };
    } catch (error: any) {
      console.error("Erreur lors de l’appel du contrat :", error);
      throw error;
    }
  }

  /**
   * Service Ethereum permettant de demander des transactions de revocation via le contrat intelligent
   * 
   * @param _publicKeyEncoded : la clé publique de l'auteur du document à stocker
   * @returns 
   */
  async revokePairKeys(_publicKeyEncoded: string): Promise<any> {
    console.log('Appel de ethereum.service.revokeKey()');
    try {
      await this.initContract();
      const tx = await this.contract.revokeKey(_publicKeyEncoded
        //, { gasLimit: this.gasEstimated  /* valeur standard ajustable. Exigée dans EIP-1559 obsolete */ }
      );
      console.log('========tx = ', tx);
      const receipt = await tx.wait();

      // Écouter l'événement
      const event = receipt.logs?.[0];
      console.log('Event reçu :', event);

      //retourner la reponse venant de la blockchain
      return {
        receipt,
        nonce: tx.nonce,
        status: receipt.status
      };
    } catch (error: any) {
      console.error('Erreur revokeKey:', error);
      const reason =
        error?.reason ||
        error?.error?.message ||
        error?.data?.message ||
        error?.message;

      console.log('Raison:', reason);

      throw new Error(reason);
    }
  }
}
