const API = 'https://api.github.com';
function headers(token) {
  return { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
}
export async function getFile({ owner, repo, branch, path, token }) {
  const res = await fetch(API + '/repos/' + owner + '/' + repo + '/contents/' + path + '?ref=' + encodeURIComponent(branch), { headers: headers(token) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('GitHub ' + res.status + ': ' + (await res.text()).slice(0, 400));
  return res.json();
}
export async function putFile({ owner, repo, branch, path, token, message, contentBase64, sha }) {
  const body = { message, content: contentBase64, branch };
  if (sha) body.sha = sha;
  const res = await fetch(API + '/repos/' + owner + '/' + repo + '/contents/' + path, {
    method: 'PUT', headers: { ...headers(token), 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('GitHub ' + res.status + ': ' + (await res.text()).slice(0, 400));
  return res.json();
}
export function toBase64(value) { return btoa(unescape(encodeURIComponent(value))); }
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
