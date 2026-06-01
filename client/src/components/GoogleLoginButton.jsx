import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { googleLogin } from "../redux/slices/authSlice";

export default function GoogleLoginButton({ label = "Continue with Google" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const configured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
  const isExpectedDevOrigin = window.location.port === "5173";

  if (!configured) {
    return (
      <button className="btn-secondary w-full" type="button" disabled>
        Google login needs VITE_GOOGLE_CLIENT_ID
      </button>
    );
  }

  if (!isExpectedDevOrigin) {
    return (
      <div className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-800">
        Google sign-in is configured for port 5173. Open{" "}
        <a className="underline" href="http://localhost:5173/signup">
          http://localhost:5173/signup
        </a>{" "}
        instead of {window.location.origin}.
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-center">
        <GoogleLogin
          text={label === "Sign up with Google" ? "signup_with" : "continue_with"}
          shape="rectangular"
          width="360"
          useOneTap={false}
          onSuccess={async ({ credential }) => {
            setError("");
            if (!credential) {
              setError("Google did not return a login credential.");
              return;
            }
            const result = await dispatch(googleLogin(credential));
            if (!result.error) navigate("/app");
          }}
          onError={() => setError(`Google sign-in failed. Add ${window.location.origin} as an authorized JavaScript origin in Google Cloud Console.`)}
        />
      </div>
      {error && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
