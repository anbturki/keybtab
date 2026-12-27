import { useRouter } from "next/navigation";
import { useEffect } from "react";

const GO_CODES: ReadonlySet<string> = new Set(["Enter", "NumpadEnter"]);

export function useEnterToGo(href: string | undefined): void {
  const router = useRouter();
  useEffect(() => {
    if (href === undefined) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || !GO_CODES.has(event.code) || href === undefined) {
        return;
      }
      event.preventDefault();
      router.push(href);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [href, router]);
}
