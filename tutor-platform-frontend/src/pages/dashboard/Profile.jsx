// import { useState, useEffect, useCallback } from "react";
// import { toast } from "sonner";
// import { Pencil, FileText, Trash2, ExternalLink } from "lucide-react";
// import { useAuth } from "../../context/AuthContext";
// import { authApi, getFileUrl } from "../../services/api";
// import Avatar from "../../components/ui/Avatar";
// import Button from "../../components/ui/Button";
// import Input from "../../components/ui/Input";
// import Modal from "../../components/ui/Modal";
// import {
//   Card,
//   CardBody,
//   CardHeader,
//   CardTitle,
// } from "../../components/ui/Card";
// import Badge from "../../components/ui/Badge";

// /**
//  * My Profile & Files
//  * - Bio + passport from user (login / /auth/me)
//  * - Certificates: fetched directly via GET /auth/tutor/certificates for tutors
//  * - Children from profileExtras (parents)
//  * - Update modal writes back and refreshes
//  */
// export default function Profile() {
//   const { user, profileExtras, refreshProfile, setProfileExtras } = useAuth();
//   const [open, setOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [certsLoading, setCertsLoading] = useState(false);
//   const [certificates, setCertificates] = useState([]);
//   const [form, setForm] = useState({
//     full_name: "",
//     phone: "",
//     country: "",
//     city: "",
//   });
//   const [passportFile, setPassportFile] = useState(null);
//   const [certFiles, setCertFiles] = useState([]);
//   const [previewUrl, setPreviewUrl] = useState(null);

//   const children = profileExtras?.children || [];

//   // Sync form fields when user object changes
//   useEffect(() => {
//     if (user) {
//       setForm({
//         full_name: user.full_name || "",
//         phone: user.phone || "",
//         country: user.country || "",
//         city: user.city || "",
//       });
//     }
//   }, [user]);

//   /**
//    * Load tutor certificates from dedicated endpoint.
//    * This is the reliable source of truth for the Profile documents list.
//    */
//   const loadCertificates = useCallback(async () => {
//     if (!user || user.role !== "tutor") {
//       setCertificates([]);
//       return;
//     }
//     setCertsLoading(true);
//     try {
//       const { data } = await authApi.getMyCertificates();
//       const list = data.certificates || [];
//       setCertificates(list);
//       // Keep context in sync too
//       setProfileExtras?.((prev) => ({
//         ...(prev || {}),
//         certificates: list,
//       }));
//     } catch (err) {
//       // Fallback: try /auth/me if dedicated route fails
//       try {
//         const { data } = await authApi.getMe();
//         const list = data.certificates || [];
//         setCertificates(list);
//         setProfileExtras?.((prev) => ({
//           ...(prev || {}),
//           certificates: list,
//         }));
//       } catch {
//         console.error("Failed to load certificates", err);
//       }
//     } finally {
//       setCertsLoading(false);
//     }
//   }, [user, setProfileExtras]);

//   // Fetch certificates whenever a tutor opens Profile
//   useEffect(() => {
//     loadCertificates();
//   }, [loadCertificates]);

//   // Local preview when selecting a new passport file
//   useEffect(() => {
//     if (!passportFile) {
//       setPreviewUrl(null);
//       return;
//     }
//     const url = URL.createObjectURL(passportFile);
//     setPreviewUrl(url);
//     return () => URL.revokeObjectURL(url);
//   }, [passportFile]);

//   const handleUpdate = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const fd = new FormData();
//       fd.append("full_name", form.full_name);
//       if (form.phone !== undefined) fd.append("phone", form.phone);
//       fd.append("country", form.country);
//       fd.append("city", form.city);
//       if (passportFile) fd.append("passport", passportFile);
//       if (user?.role === "tutor" && certFiles.length) {
//         certFiles.forEach((f) => fd.append("certificates", f));
//       }

//       await authApi.updateProfile(fd);

//       // Refresh user bio/passport and certificates list
//       await refreshProfile?.();
//       await loadCertificates();

//       toast.success("Profile updated successfully");
//       setOpen(false);
//       setPassportFile(null);
//       setCertFiles([]);
//     } catch (err) {
//       toast.error(err.response?.data?.error || "Failed to update profile");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDeleteCert = async (certId) => {
//     if (!confirm("Delete this certificate?")) return;
//     try {
//       await authApi.deleteCertificate(certId);
//       setCertificates((prev) => prev.filter((c) => c.id !== certId));
//       setProfileExtras?.((prev) => ({
//         ...(prev || {}),
//         certificates: (prev?.certificates || []).filter((c) => c.id !== certId),
//       }));
//       toast.success("Certificate removed");
//     } catch (err) {
//       toast.error(err.response?.data?.error || "Failed to delete");
//     }
//   };

//   if (!user) return null;

//   const displayPassport = user.passport_url
//     ? getFileUrl(user.passport_url)
//     : null;

//   return (
//     <div className="max-w-3xl mx-auto space-y-6">
//       <div className="flex items-center justify-between">
//         <h2 className="text-xl font-semibold text-[var(--color-text)]">
//           My Profile & Files
//         </h2>
//         <Button onClick={() => setOpen(true)} size="sm">
//           <Pencil size={16} /> Edit Profile
//         </Button>
//       </div>

//       {/* Bio card */}
//       <Card>
//         <CardBody className="flex flex-col sm:flex-row gap-6 items-start">
//           <Avatar user={user} size="xl" />
//           <div className="flex-1 space-y-3">
//             <div>
//               <h3 className="text-lg font-semibold text-[var(--color-text)]">
//                 {user.full_name}
//               </h3>
//               <p className="text-sm text-[var(--color-text-muted)] capitalize">
//                 {user.role}
//               </p>
//             </div>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//               <div>
//                 <span className="text-[var(--color-text-light)]">Email</span>
//                 <p className="font-medium">{user.email}</p>
//               </div>
//               <div>
//                 <span className="text-[var(--color-text-light)]">Phone</span>
//                 <p className="font-medium">{user.phone || "—"}</p>
//               </div>
//               <div>
//                 <span className="text-[var(--color-text-light)]">Country</span>
//                 <p className="font-medium">{user.country}</p>
//               </div>
//               <div>
//                 <span className="text-[var(--color-text-light)]">City</span>
//                 <p className="font-medium">{user.city}</p>
//               </div>
//               {user.role === "tutor" && (
//                 <div>
//                   <span className="text-[var(--color-text-light)]">
//                     Quiz Status
//                   </span>
//                   <p>
//                     {user.quiz_passed ? (
//                       <Badge variant="success">Passed</Badge>
//                     ) : (
//                       <Badge variant="warning">Not yet passed</Badge>
//                     )}
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </CardBody>
//       </Card>

//       {/* Passport photograph */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Passport Photograph</CardTitle>
//         </CardHeader>
//         <CardBody>
//           {displayPassport ? (
//             <a
//               href={displayPassport}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-block"
//             >
//               <img
//                 src={displayPassport}
//                 alt="Passport"
//                 className="h-40 w-40 object-cover rounded-lg border border-[var(--color-border)]"
//               />
//             </a>
//           ) : (
//             <p className="text-sm text-[var(--color-text-muted)]">
//               No passport uploaded yet. Use Edit Profile to add one.
//             </p>
//           )}
//         </CardBody>
//       </Card>

//       {/* Children (parents) */}
//       {user.role === "parent" && (
//         <Card>
//           <CardHeader>
//             <CardTitle>Children</CardTitle>
//           </CardHeader>
//           <CardBody>
//             {children.length === 0 ? (
//               <p className="text-sm text-[var(--color-text-muted)]">
//                 No children on record.
//               </p>
//             ) : (
//               <ul className="space-y-2">
//                 {children.map((c) => (
//                   <li
//                     key={c.id}
//                     className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-soft)] text-sm"
//                   >
//                     <span className="font-medium">{c.child_name}</span>
//                     <span className="text-[var(--color-text-muted)]">
//                       Age {c.age}
//                     </span>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </CardBody>
//         </Card>
//       )}

//       {/* Certificates (tutors) – loaded from GET /auth/tutor/certificates */}
//       {user.role === "tutor" && (
//         <Card>
//           <CardHeader>
//             <CardTitle>
//               Certificates & Documents
//               {!certsLoading && certificates.length > 0 && (
//                 <span className="ml-2 text-sm font-normal text-[var(--color-text-muted)]">
//                   ({certificates.length})
//                 </span>
//               )}
//             </CardTitle>
//           </CardHeader>
//           <CardBody>
//             {certsLoading ? (
//               <p className="text-sm text-[var(--color-text-muted)]">
//                 Loading documents…
//               </p>
//             ) : certificates.length === 0 ? (
//               <p className="text-sm text-[var(--color-text-muted)]">
//                 No certificates uploaded yet. Use Edit Profile to add some.
//               </p>
//             ) : (
//               <ul className="space-y-2">
//                 {certificates.map((cert) => (
//                   <li
//                     key={cert.id}
//                     className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-soft)]"
//                   >
//                     <div className="flex items-center gap-2 min-w-0">
//                       <FileText
//                         size={18}
//                         className="text-[var(--color-primary)] shrink-0"
//                       />
//                       <div className="min-w-0">
//                         <p className="text-sm font-medium truncate">
//                           {cert.document_type}
//                         </p>
//                         <p className="text-xs text-[var(--color-text-light)]">
//                           {cert.uploaded_at
//                             ? new Date(cert.uploaded_at).toLocaleDateString()
//                             : ""}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-2 shrink-0">
//                       <a
//                         href={getFileUrl(cert.file_url)}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="p-1.5 rounded hover:bg-white"
//                         title="Open / download file"
//                       >
//                         <ExternalLink size={16} />
//                       </a>
//                       <button
//                         type="button"
//                         onClick={() => handleDeleteCert(cert.id)}
//                         className="p-1.5 rounded hover:bg-red-50 text-[var(--color-danger)]"
//                         title="Delete"
//                       >
//                         <Trash2 size={16} />
//                       </button>
//                     </div>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </CardBody>
//         </Card>
//       )}

//       {/* Update Modal */}
//       <Modal
//         open={open}
//         onClose={() => setOpen(false)}
//         title="Update Profile"
//         size="md"
//         footer={
//           <>
//             <Button variant="ghost" onClick={() => setOpen(false)}>
//               Cancel
//             </Button>
//             <Button loading={loading} onClick={handleUpdate}>
//               Save Changes
//             </Button>
//           </>
//         }
//       >
//         <form className="space-y-4" onSubmit={handleUpdate}>
//           <Input
//             label="Full Name"
//             value={form.full_name}
//             onChange={(e) => setForm({ ...form, full_name: e.target.value })}
//             required
//           />
//           <Input
//             label="Phone"
//             value={form.phone}
//             onChange={(e) => setForm({ ...form, phone: e.target.value })}
//           />
//           <Input
//             label="Country"
//             value={form.country}
//             onChange={(e) => setForm({ ...form, country: e.target.value })}
//             required
//           />
//           <Input
//             label="City"
//             value={form.city}
//             onChange={(e) => setForm({ ...form, city: e.target.value })}
//             required
//           />
//           <div>
//             <label className="block text-sm font-medium mb-1">
//               New Passport Photo
//             </label>
//             <input
//               type="file"
//               accept="image/*"
//               onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
//               className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white file:text-sm"
//             />
//             {previewUrl && (
//               <img
//                 src={previewUrl}
//                 alt="Preview"
//                 className="mt-2 h-24 w-24 object-cover rounded-lg border"
//               />
//             )}
//           </div>
//           {user.role === "tutor" && (
//             <div>
//               <label className="block text-sm font-medium mb-1">
//                 Add Certificates (multiple)
//               </label>
//               <input
//                 type="file"
//                 multiple
//                 accept=".pdf,image/*"
//                 onChange={(e) => setCertFiles(Array.from(e.target.files || []))}
//                 className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white file:text-sm"
//               />
//             </div>
//           )}
//         </form>
//       </Modal>
//     </div>
//   );
// }

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Pencil, FileText, Trash2, ExternalLink } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { authApi, getFileUrl } from "../../services/api";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";

const MAX_FILE_BYTES = 500 * 1024;

function withCacheBust(url, version) {
  if (!url || !version) return url;
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}v=${version}`;
}

/**
 * My Profile & Files
 * - Bio + passport from user (login / /auth/me)
 * - Certificates: fetched directly via GET /auth/tutor/certificates for tutors
 * - Children from profileExtras (parents)
 * - Update modal writes back and refreshes
 */
export default function Profile() {
  const { user, profileExtras, refreshProfile, setProfileExtras, updateUser } =
    useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [certsLoading, setCertsLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [passportVersion, setPassportVersion] = useState(0);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    country: "",
    city: "",
  });
  const [passportFile, setPassportFile] = useState(null);
  const [certFiles, setCertFiles] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null);

  const children = profileExtras?.children || [];

  // Sync form fields when user object changes
  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || "",
        phone: user.phone || "",
        country: user.country || "",
        city: user.city || "",
      });
    }
  }, [user]);

  // Bump version whenever the stored passport_url itself changes
  useEffect(() => {
    if (user?.passport_url) {
      setPassportVersion((v) => v + 1);
    }
  }, [user?.passport_url]);

  /**
   * Load tutor certificates from dedicated endpoint.
   * This is the reliable source of truth for the Profile documents list.
   */
  const loadCertificates = useCallback(async () => {
    if (!user || user.role !== "tutor") {
      setCertificates([]);
      return;
    }
    setCertsLoading(true);
    try {
      const { data } = await authApi.getMyCertificates();
      const list = data.certificates || [];
      setCertificates(list);
      setProfileExtras?.((prev) => ({
        ...(prev || {}),
        certificates: list,
      }));
    } catch (err) {
      try {
        const { data } = await authApi.getMe();
        const list = data.certificates || [];
        setCertificates(list);
        setProfileExtras?.((prev) => ({
          ...(prev || {}),
          certificates: list,
        }));
      } catch {
        console.error("Failed to load certificates", err);
      }
    } finally {
      setCertsLoading(false);
    }
  }, [user, setProfileExtras]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  // Local preview when selecting a new passport file
  useEffect(() => {
    if (!passportFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(passportFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [passportFile]);

  const handlePassportSelect = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setPassportFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("Passport photo must be 500 KB or smaller.");
      e.target.value = "";
      return;
    }
    setPassportFile(file);
  };

  const handleCertSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const oversized = files.find((f) => f.size > MAX_FILE_BYTES);
    if (oversized) {
      toast.error(`"${oversized.name}" exceeds the 500 KB limit.`);
      e.target.value = "";
      return;
    }
    setCertFiles(files);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("full_name", form.full_name);
      if (form.phone !== undefined) fd.append("phone", form.phone);
      fd.append("country", form.country);
      fd.append("city", form.city);
      if (passportFile) fd.append("passport", passportFile);
      if (user?.role === "tutor" && certFiles.length) {
        certFiles.forEach((f) => fd.append("certificates", f));
      }

      const { data } = await authApi.updateProfile(fd);

      if (data?.user) {
        updateUser(data.user);
      } else if (data?.passport_url) {
        updateUser({ passport_url: data.passport_url });
      }

      await refreshProfile?.();
      if (user?.role === "tutor") {
        await loadCertificates();
      }

      // Force immediate image reload even if CDN/browser keeps the same URL
      setPassportVersion(Date.now());
      if (data?.passport_url) {
        localStorage.setItem(
          "tutor_user",
          JSON.stringify({ ...user, passport_url: data.passport_url }),
        );
      }

      toast.success("Profile updated successfully");
      setOpen(false);
      setPassportFile(null);
      setCertFiles([]);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCert = async (certId) => {
    if (!confirm("Delete this certificate?")) return;
    try {
      await authApi.deleteCertificate(certId);
      setCertificates((prev) => prev.filter((c) => c.id !== certId));
      setProfileExtras?.((prev) => ({
        ...(prev || {}),
        certificates: (prev?.certificates || []).filter((c) => c.id !== certId),
      }));
      toast.success("Certificate removed");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to delete");
    }
  };

  if (!user) return null;

  const basePassportUrl = user.passport_url
    ? getFileUrl(user.passport_url)
    : null;
  const displayPassport = withCacheBust(basePassportUrl, passportVersion);
  const avatarUser = {
    ...user,
    passport_url: displayPassport || user.passport_url,
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-[var(--color-text)]">
          My Profile & Files
        </h2>
        <Button onClick={() => setOpen(true)} size="sm">
          <Pencil size={16} /> Edit Profile
        </Button>
      </div>

      {/* Bio card */}
      <Card>
        <CardBody className="flex flex-col sm:flex-row gap-6 items-start">
          <Avatar
            key={displayPassport || "no-passport"}
            user={avatarUser}
            size="xl"
          />
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-text)]">
                {user.full_name}
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] capitalize">
                {user.role}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[var(--color-text-light)]">Email</span>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">Phone</span>
                <p className="font-medium">{user.phone || "—"}</p>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">Country</span>
                <p className="font-medium">{user.country}</p>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">City</span>
                <p className="font-medium">{user.city}</p>
              </div>
              {user.role === "tutor" && (
                <div>
                  <span className="text-[var(--color-text-light)]">
                    Quiz Status
                  </span>
                  <p>
                    {user.quiz_passed ? (
                      <Badge variant="success">Passed</Badge>
                    ) : (
                      <Badge variant="warning">Not yet passed</Badge>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Passport photograph */}
      <Card>
        <CardHeader>
          <CardTitle>Passport Photograph</CardTitle>
        </CardHeader>
        <CardBody>
          {displayPassport ? (
            <a
              href={basePassportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <img
                key={displayPassport}
                src={displayPassport}
                alt="Passport"
                className="h-40 w-40 object-cover rounded-lg border border-[var(--color-border)]"
              />
            </a>
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              No passport uploaded yet. Use Edit Profile to add one.
            </p>
          )}
        </CardBody>
      </Card>

      {/* Children (parents) */}
      {user.role === "parent" && (
        <Card>
          <CardHeader>
            <CardTitle>Children</CardTitle>
          </CardHeader>
          <CardBody>
            {children.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">
                No children on record.
              </p>
            ) : (
              <ul className="space-y-2">
                {children.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-soft)] text-sm"
                  >
                    <span className="font-medium">{c.child_name}</span>
                    <span className="text-[var(--color-text-muted)]">
                      Age {c.age}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      )}

      {/* Certificates (tutors) – loaded from GET /auth/tutor/certificates */}
      {user.role === "tutor" && (
        <Card>
          <CardHeader>
            <CardTitle>
              Certificates & Documents
              {!certsLoading && certificates.length > 0 && (
                <span className="ml-2 text-sm font-normal text-[var(--color-text-muted)]">
                  ({certificates.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardBody>
            {certsLoading ? (
              <p className="text-sm text-[var(--color-text-muted)]">
                Loading documents…
              </p>
            ) : certificates.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">
                No certificates uploaded yet. Use Edit Profile to add some.
              </p>
            ) : (
              <ul className="space-y-2">
                {certificates.map((cert) => (
                  <li
                    key={cert.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-soft)]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText
                        size={18}
                        className="text-[var(--color-primary)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {cert.document_type}
                        </p>
                        <p className="text-xs text-[var(--color-text-light)]">
                          {cert.uploaded_at
                            ? new Date(cert.uploaded_at).toLocaleDateString()
                            : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={getFileUrl(cert.file_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded hover:bg-white"
                        title="Open / download file"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(cert.id)}
                        className="p-1.5 rounded hover:bg-red-50 text-[var(--color-danger)]"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      )}

      {/* Update Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Update Profile"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={loading} onClick={handleUpdate}>
              Save Changes
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleUpdate}>
          <Input
            label="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Country"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            required
          />
          <Input
            label="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium mb-1">
              New Passport Photo (max 500 KB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePassportSelect}
              className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white file:text-sm"
            />
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="mt-2 h-24 w-24 object-cover rounded-lg border"
              />
            )}
          </div>
          {user.role === "tutor" && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Add Certificates (multiple, max 500 KB each)
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={handleCertSelect}
                className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white file:text-sm"
              />
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
