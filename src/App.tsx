import { useEffect, useState } from "react";
import "./App.css";
import { createZitadelAuth, type ZitadelConfig } from "@zitadel/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Callback from "./components/Callback";
import JWTContainer from "./components/JWTContainer";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import UserRoles from "./components/UserRoles";

function App() {
  const config: ZitadelConfig = {
    authority: import.meta.env.VITE_ZITADEL_AUTHORITY || "",
    client_id: import.meta.env.VITE_ZITADEL_CLIENT_ID || "",
    redirect_uri: import.meta.env.VITE_ZITADEL_REDIRECT_URI || "http://localhost:3000/callback",
    post_logout_redirect_uri: import.meta.env.VITE_ZITADEL_POST_LOGOUT_REDIRECT_URI || "http://localhost:3000",
    response_type: "code",
    scope: "openid profile email offline_access",
    disablePKCE: false, // PKCE aktif (User Agent tipi için zorunlu)
    project_resource_id: import.meta.env.VITE_ZITADEL_PROJECT_RESOURCE_ID,
  };

  const zitadel = createZitadelAuth(config);

  function login() {
    zitadel.authorize();
  }

  function logout() {
    zitadel.signout();
  }

  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  useEffect(() => {
    zitadel.userManager.getUser().then((user) => {
      if (user) {
        setAuthenticated(true);
        setAccessToken(user.access_token ?? null);
        setIdToken(user.id_token ?? null);
        setRefreshToken(user.refresh_token ?? null);
      } else {
        setAuthenticated(false);
        setAccessToken(null);
        setIdToken(null);
        setRefreshToken(null);
      }
    });
  }, [zitadel]);

  return (
    <div className="App">
      <header className="App-header">
        <BrowserRouter>
          <Navbar />
          <Login
            authenticated={authenticated}
            handleLogin={login}
            handleLogout={logout}
          />
          <JWTContainer
            accessToken={accessToken}
            idToken={idToken}
            refreshToken={refreshToken}
          />
          <UserRoles userManager={zitadel.userManager} accessToken={accessToken} />
          <Routes>
            <Route
              path="/callback"
              element={
                <Callback
                  setAuth={setAuthenticated}
                  userManager={zitadel.userManager}
                />
              }
            />
          </Routes>
        </BrowserRouter>
      </header>
    </div>
  );
}

export default App;
