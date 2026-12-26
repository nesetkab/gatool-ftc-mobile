import { useEffect, useState } from "react";

// Portrait phones by width, landscape phones by height. Tablets and laptops
// keep the original tables.
export const PHONE_QUERY =
  "(max-width: 767px), (max-height: 500px) and (pointer: coarse)";

function getQuery() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(PHONE_QUERY)
    : null;
}

export default function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => Boolean(getQuery()?.matches));

  useEffect(() => {
    const query = getQuery();
    if (!query) return undefined;
    const update = () => setIsPhone(Boolean(query.matches));
    update();
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }
    // Safari before 14
    query.addListener?.(update);
    return () => query.removeListener?.(update);
  }, []);

  return isPhone;
}
