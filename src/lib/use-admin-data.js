import { useCallback, useEffect, useState } from "react";
import { adminApi } from "./admin-api";

// Loads data for an admin page. `data` is undefined until the first answer.
export function useAdminData(path) {
  const [state, setState] = useState({ data: undefined, error: null });

  const reload = useCallback(
    () =>
      adminApi("GET", path).then(
        (data) => setState({ data, error: null }),
        (error) => setState((previous) => ({ ...previous, error })),
      ),
    [path],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
