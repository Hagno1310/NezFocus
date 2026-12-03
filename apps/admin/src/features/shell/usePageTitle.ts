import { useEffect } from 'react';
import { tabTitle } from './nav';

export function usePageTitle(page: string) {
  useEffect(() => {
    document.title = tabTitle(page);
  }, [page]);
}
