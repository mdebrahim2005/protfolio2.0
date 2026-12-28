import { refreshPublicSite } from "./admin-actions";
import { api } from "./api";

// Like api(), for logged-in pages: an ended session leads back to the login page.
export async function adminApi(method, path, body) {
  try {
    return await api(method, `/admin${path}`, body);
  } catch (error) {
    if (error.status === 401) {
      // This is not a component, so there is no router here.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/login");
    }
    throw error;
  }
}

// A change to something visitors can see.
export async function changeContent(method, path, body) {
  const result = await adminApi(method, path, body);
  // The change is already stored. If only this step fails, saving still counts as a success:
  // the site then shows the change within the hour.
  await refreshPublicSite().catch((error) => console.warn("The public site was not refreshed:", error));
  return result;
}
