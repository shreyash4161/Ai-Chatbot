import { getMemoryProfile, updateMemoryProfile } from '../memory/memoryService.js';

export const fetchMemoryProfile = async (_request, response) => {
  const profile = await getMemoryProfile();
  response.json(profile);
};

export const saveMemoryProfile = async (request, response) => {
  const profile = await updateMemoryProfile(request.body);
  response.json(profile);
};
