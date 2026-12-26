import { Button } from "react-bootstrap";
import { useLocalApiProxy } from "../contextProviders/apiBase";
import { useAuth } from "../contextProviders/AuthProvider";

const LoginButton = ({ size = "sm", block = false, disabled = false }) => {
  const { openLoginModal } = useAuth();
  // The hosted phone copy only passes read-only event data, so a login cannot work there.
  if (useLocalApiProxy) return null;
  // @ts-ignore
  const loginButton = (
    <Button size={size} disabled={disabled} onClick={() => openLoginModal()}>
      <img src="/favicon.svg" width="16" height="16" alt="gatool logo" />
      <div className="d-none d-md-block navBarText">Log In</div>
    </Button>
  );
  return (
    <>
      {block ? <div className="d-grid gap-2">{loginButton}</div> : <>{loginButton}</>}
    </>
  );
};

export default LoginButton;
