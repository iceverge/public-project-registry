export type ProjectRecord = {
  projectId: string;
  contractor: string;
  province: string;
  budget: number;
  dataHash: string;
  createdAt: string;
  anchored: boolean;
  txHash?: string;
};
