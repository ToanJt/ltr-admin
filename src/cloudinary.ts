const CLOUD_NAME = 'f9wuvsae';
const UPLOAD_PRESET = 'ltr_projects';

export async function uploadToCloudinary(file: Blob | File, folder: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Cloudinary upload failed: ${err}`);
  }

  const data = await res.json();
  return data.secure_url as string;
}

export function cloudinaryUrl(url: string, width?: number): string {
  if (!url || !url.includes('/upload/')) return url;
  const transform = ['f_auto', 'q_auto', width ? `w_${width}` : ''].filter(Boolean).join(',');
  return url.replace('/upload/', `/upload/${transform}/`);
}
