import type { UserManager } from "oidc-client-ts";
import { useEffect, useState } from "react";

type Props = {
  userManager: UserManager;
  accessToken: string | null;
};

interface UserInfo {
  sub: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  preferred_username?: string;
  roles?: string[];
  "urn:zitadel:iam:org:project:roles"?: {
    [projectId: string]: string[];
  };
}

const UserRoles = ({ userManager, accessToken }: Props) => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setUserInfo(null);
      return;
    }

    async function fetchUserInfo() {
      setLoading(true);
      setError(null);
      try {
        const currentUser = await userManager.getUser();

        if (!currentUser) {
          setError("Kullanıcı bilgisi bulunamadı");
          setLoading(false);
          return;
        }

        const authority = currentUser.profile.iss || "";
        const userInfoUrl = `${authority}/oidc/v1/userinfo`;

        const response = await fetch(userInfoUrl, {
          headers: {
            Authorization: `Bearer ${currentUser.access_token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: UserInfo = await response.json();
        setUserInfo(data);
      } catch (err) {
        console.error("UserInfo fetch error:", err);
        setError(err instanceof Error ? err.message : "Bilinmeyen hata");
      } finally {
        setLoading(false);
      }
    }

    fetchUserInfo();
  }, [accessToken, userManager]);

  if (!accessToken) {
    return (
      <div className="card mb-3 shadow-sm">
        <div className="card-header fw-bold">Kullanıcı Rolleri</div>
        <div className="card-body">
          <p className="text-muted mb-0">Login olunuz.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card mb-3 shadow-sm">
        <div className="card-header fw-bold">Kullanıcı Rolleri</div>
        <div className="card-body">
          <p className="text-muted mb-0">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card mb-3 shadow-sm">
        <div className="card-header fw-bold text-danger">Kullanıcı Rolleri</div>
        <div className="card-body">
          <p className="text-danger mb-0">Hata: {error}</p>
        </div>
      </div>
    );
  }

  const projectResourceId = import.meta.env.VITE_ZITADEL_PROJECT_RESOURCE_ID as
    | string
    | undefined;
  const projectRoles =
    (projectResourceId &&
      userInfo?.["urn:zitadel:iam:org:project:roles"]?.[projectResourceId]) ||
    [];
  const hasRoles = projectRoles.length > 0;

  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-header fw-bold">
        Kullanıcı Bilgileri ve Rolleri
        {hasRoles && (
          <span className="badge bg-success ms-2">
            {projectRoles.length} Rol
          </span>
        )}
        {!hasRoles && <span className="badge bg-warning ms-2">Rol Yok</span>}
      </div>
      <div className="card-body">
        <div className="mb-3">
          <strong>Kullanıcı ID:</strong> {userInfo?.sub || "N/A"}
          <br />
          <strong>İsim:</strong>{" "}
          {userInfo?.name || userInfo?.preferred_username || "N/A"}
          <br />
          <strong>Email:</strong> {userInfo?.email || "N/A"}
          {userInfo?.email_verified !== undefined && (
            <>
              <br />
              <strong>Email Doğrulandı:</strong>{" "}
              {userInfo.email_verified ? "✅ Evet" : "❌ Hayır"}
            </>
          )}
        </div>

        <hr />

        <div>
          <strong>Proje Rolleri:</strong>
          {projectResourceId ? (
            <>
              <br />
              <small className="text-muted">
                Project ID: {projectResourceId}
              </small>
              {hasRoles ? (
                <ul className="mt-2 mb-0">
                  {projectRoles.map((role: string) => (
                    <li key={role}>
                      <code>{role}</code>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="alert alert-warning mt-2 mb-0">
                  <small>
                    Bu kullanıcının bu proje için yetkilendirmesi
                    (authorization) yok. ZITADEL Console&apos;da
                    &quot;Authorizations&quot; bölümünden rol atayabilirsiniz.
                  </small>
                </div>
              )}
            </>
          ) : (
            <p className="text-muted mb-0">
              <small>
                Project Resource ID tanımlı değil. Rolleri görmek için .env
                dosyasına VITE_ZITADEL_PROJECT_RESOURCE_ID ekleyin.
              </small>
            </p>
          )}
        </div>

        {userInfo?.roles && userInfo.roles.length > 0 && (
          <>
            <hr />
            <div>
              <strong>Genel Roller:</strong>
              <ul className="mt-2 mb-0">
                {userInfo.roles.map((role: string) => (
                  <li key={role}>
                    <code>{role}</code>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserRoles;
