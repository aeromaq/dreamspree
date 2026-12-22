import { fmtPHP } from './format';

export const feeText = (fee: number | null) => (fee ? `${fmtPHP(fee)} service fee` : 'Fee quoted on request');
