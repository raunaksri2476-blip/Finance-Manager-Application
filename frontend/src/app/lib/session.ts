import { api } from './api';
import { closeAll } from './overlays';
import { enterSession } from './queries';
import { toast } from '../ui/toast';

export const logOut = async () => {
  try {
    await api.post('/auth/logout');
    closeAll();
    enterSession(null);
  } catch (err) {
    // Without an answer the session may still be open, so do not pretend otherwise.
    toast.error(err);
  }
};
