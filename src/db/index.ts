import { ProteinLog } from '../types';

let proteinLogDb: ProteinLog[] = [
  { id: '1', name: 'อกไก่', amount: 30, timestamp: new Date(Date.now() - 3600000) },
  { id: '2', name: 'เวย์โปรตีน', amount: 25, timestamp: new Date(Date.now() - 7200000) },
];

export const getProteinLogDb = () => [...proteinLogDb];
export const setProteinLogDb = (newDb: ProteinLog[]) => {
  proteinLogDb = newDb;
};
