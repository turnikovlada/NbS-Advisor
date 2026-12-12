import { useState } from 'react';
import { isApiErrorSimulated, setApiErrorSimulated } from '@/shared/lib/devFlags';
import { DevToolsCard } from '../ui/DevToolsCard';

/** Dev-only switch for the defense demo: makes httpClient fail every request. */
export function DevToolsContainer() {
  const [isErrorSimulated, setIsErrorSimulated] = useState(isApiErrorSimulated);

  if (!import.meta.env.DEV) return null;

  const toggle = (value: boolean) => {
    setApiErrorSimulated(value);
    setIsErrorSimulated(value);
  };

  return <DevToolsCard isErrorSimulated={isErrorSimulated} onToggle={toggle} />;
}
