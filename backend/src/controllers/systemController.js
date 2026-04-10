import { getSystemStatus } from '../services/systemStatusService.js';

export const fetchSystemStatus = async (_request, response) => {
  const status = await getSystemStatus();
  response.json(status);
};
