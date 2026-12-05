import { useEffect, useState } from 'react';
import { catalog } from '../api/services';
import { ROLE_CATEGORIES, USE_MOCK_ACCOUNT, WORK_CITIES } from '../config';

// Role categories and cities for the pickers: from the backend, or the built-in lists in mock mode
export default function useCatalog() {
  const [state, setState] = useState({
    roleCategories: ROLE_CATEGORIES,
    workCities: WORK_CITIES,
    loading: !USE_MOCK_ACCOUNT,
    failed: false,
  });

  useEffect(() => {
    if (USE_MOCK_ACCOUNT) return undefined;
    let alive = true;
    catalog
      .load()
      .then((c) => alive && setState({ roleCategories: c.roleCategories, workCities: c.workCities, loading: false, failed: false }))
      .catch(() => alive && setState({ roleCategories: [], workCities: [], loading: false, failed: true }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
