import { createContext, useContext } from "react";

export const ToastContext = createContext({ notify: () => {} });
export const ConfirmContext = createContext(async () => true);

/** notify("Saved") or notify("Couldn't save", "bad") */
export const useToast = () => useContext(ToastContext).notify;
/** await confirm({ title, body, confirmLabel, danger }) resolves true or false */
export const useConfirm = () => useContext(ConfirmContext);
