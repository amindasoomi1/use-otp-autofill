import { Dispatch, useEffect, useRef } from "react";

type OTPCredential = {
  code: string;
  type: string;
  id: string;
};

export default function useOtpAutofill(
  callback: Dispatch<string | null>,
  options?: { skip?: boolean }
) {
  const callbackRef = useRef(callback);
  const controllerRef = useRef<AbortController | null>(null);

  callbackRef.current = callback;

  useEffect(() => {
    if (options?.skip) return;
    if (!("credentials" in navigator) || !("get" in navigator.credentials)) {
      console.warn("Web OTP API is not supported on this browser.");
      return;
    }

    controllerRef.current = new AbortController();
    const controller = controllerRef.current;

    navigator?.credentials
      ?.get?.({
        // eslint-disable-next-line
        // @ts-ignore
        otp: { transport: ["sms"] },
        signal: controller.signal,
      })
      .then((otp) => {
        const result = otp as OTPCredential;
        const code = result?.code || null;
        if (code) callbackRef.current(code);
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      controller?.abort("signal has been aborted.");
    };
  }, [options?.skip]);
}
