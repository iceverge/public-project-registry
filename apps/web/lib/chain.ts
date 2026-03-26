import { ethers } from "ethers";

const abi = [
  "function submitProject(string projectId, string contractor, string province, uint256 budget, bytes32 dataHash) external"
];

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export async function submitProjectToChain(input: {
  projectId: string;
  contractor: string;
  province: string;
  budget: number;
  dataHash: string;
}): Promise<string> {
  const rpcUrl = requiredEnv("RPC_URL");
  const privateKey = requiredEnv("ADMIN_PRIVATE_KEY");
  const contractAddress = requiredEnv("CONTRACT_ADDRESS");

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  const contract = new ethers.Contract(contractAddress, abi, wallet);

  const tx = await contract.submitProject(
    input.projectId,
    input.contractor,
    input.province,
    input.budget,
    input.dataHash
  );

  const receipt = await tx.wait();
  if (!receipt) {
    throw new Error("No transaction receipt from blockchain");
  }

  return tx.hash as string;
}

export function hashProjectData(input: {
  projectId: string;
  contractor: string;
  province: string;
  budget: number;
}): string {
  const canonical = JSON.stringify({
    projectId: input.projectId,
    contractor: input.contractor,
    province: input.province,
    budget: input.budget
  });

  return ethers.keccak256(ethers.toUtf8Bytes(canonical));
}
