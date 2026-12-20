/**
 * Extract Cloudinary public_id (including folder) from a secure_url.
 * Returns null for legacy local /uploads/... paths or non-Cloudinary URLs.
 */
function extractCloudinaryPublicId(url) {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const parsed = new URL(url);
    const uploadMarker = "/upload/";
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) return null;

    let assetPath = parsed.pathname.slice(idx + uploadMarker.length);
    // Strip optional version prefix like "v1700000000/"
    assetPath = assetPath.replace(/^v\d+\//, "");
    // Strip file extension for image/raw public_id
    return assetPath.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

async function destroyCloudinaryAsset(url, resourceType = "image") {
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (err) {
    console.warn("[Cloudinary Cleanup Warning]:", err.message);
  }
}

// // HELPERS
// function extractCloudinaryPublicId(url) {
//   if (!url || !url.includes("res.cloudinary.com")) return null;
//   try {
//     const parsed = new URL(url);
//     const uploadMarker = "/upload/";
//     const idx = parsed.pathname.indexOf(uploadMarker);
//     if (idx === -1) return null;

//     let assetPath = parsed.pathname.slice(idx + uploadMarker.length);
//     assetPath = assetPath.replace(/^v\d+\//, "");
//     return assetPath.replace(/\.[^/.]+$/, "");
//   } catch {
//     return null;
//   }
// }

// async function destroyCloudinaryAsset(url, resourceType = "image") {
//   const publicId = extractCloudinaryPublicId(url);
//   if (!publicId) return;
//   try {
//     await cloudinary.uploader.destroy(publicId, {
//       resource_type: resourceType,
//     });
//   } catch (err) {
//     console.warn("[Cloudinary Cleanup Warning]:", err.message);
//   }
// }

module.exports = { extractCloudinaryPublicId, destroyCloudinaryAsset };
