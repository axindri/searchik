import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginLocalDebug, loginWithTelegram } from "../api";
import { DEBUG_INIT_DATA } from "../constants";
import { initTelegram } from "../lib/telegram";
import type { UserProfile } from "../types";

type Status = "loading" | "ready" | "error";

export function useSession() {
  const navigate = useNavigate();
  const redirectedRef = useRef(false);
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [initData, setInitData] = useState(DEBUG_INIT_DATA);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const webApp = initTelegram();
        if (webApp?.initData) {
          const profile = await loginWithTelegram(webApp.initData);
          if (cancelled) {
            return;
          }
          setInitData(webApp.initData);
          setUser(profile);
          setStatus("ready");
          return;
        }

        const profile = await loginLocalDebug();
        if (cancelled) {
          return;
        }
        setInitData(DEBUG_INIT_DATA);
        setUser(profile);
        setStatus("ready");
      } catch {
        if (cancelled) {
          return;
        }
        setStatus("error");
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready" || !user || redirectedRef.current) {
      return;
    }
    redirectedRef.current = true;
    navigate(user.is_new ? "/" : "/themes", { replace: true });
  }, [status, user, navigate]);

  return { status, user, initData };
}
