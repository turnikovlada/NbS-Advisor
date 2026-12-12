import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { resetUpdateStatus } from '../model/authSlice';
import { updateProfile } from '../model/authThunks';
import { selectProfileUpdateError, selectProfileUpdateStatus } from '../model/selectors';

export function useUpdateProfile() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProfileUpdateStatus);
  const error = useAppSelector(selectProfileUpdateError);

  // Fresh form on every visit: clear the result of a previous save
  useEffect(() => {
    dispatch(resetUpdateStatus());
  }, [dispatch]);

  const save = (name: string) => {
    void dispatch(updateProfile(name));
  };

  return { save, status, error };
}
