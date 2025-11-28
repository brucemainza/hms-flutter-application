import api from "./api";

/**
 * uploadImage(uri, fieldName = "file")
 * - uri: local file uri (expo ImagePicker result)
 * - fieldName: backend expects form field name (e.g. 'profile', 'student_id')
 */
export async function uploadImage(uri, fieldName = "file") {
  if (!uri) throw new Error("Missing uri");
  const filename = uri.split("/").pop();
  const typeMatch = filename.match(/\.(jpg|jpeg|png|heic|heif)$/i);
  const type = typeMatch ? `image/${typeMatch[1].replace("jpg","jpeg")}` : "image/jpeg";

  const form = new FormData();
  form.append(fieldName, {
    uri,
    name: filename,
    type,
  });

  const res = await api.post("/api/uploads/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}