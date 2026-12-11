import { useEffect, useMemo, useState } from 'react';
import { Camera, RefreshCw, Save, Search, Upload } from 'lucide-react';
import { getFile, putFile, toBase64, fileToBase64 } from './lib/github';

const SITE = 'https://www.bharatproexpert.com';
const DEFAULT_REPO = { owner: 'bharatproexperthomeservices-arch', repo: 'Bharat_Pro_Expert-Home_Services', branch: 'main' };
const SETTINGS_KEY = 'bpe_live_data_settings';

export default function LiveData({ notify }) {
  const [settings, setSettings] = useState(() => {
    try { return { ...DEFAULT_REPO, token: '', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
    catch { return { ...DEFAULT_REPO, token: '' }; }
  });
  const [catalogue, setCatalogue] = useState(null);
  const [edits, setEdits] = useState({});
  const [photos, setPhotos] = useState({});
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Loading the current website catalogue…');

  const saveSettings = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    setStatus('GitHub connection saved on this device. Token is not sent to the website.');
  };

  const loadCatalogue = async () => {
    setBusy(true); setStatus('Loading catalogue from the live website…');
    try {
      const response = await fetch(SITE + '/assets/catalogue.json?ts=' + Date.now(), { cache: 'no-store' });
      if (!response.ok) throw new Error('Website returned HTTP ' + response.status);
      const data = await response.json();
      if (!Array.isArray(data.services)) throw new Error('Catalogue JSON has no services array');
      setCatalogue(data);
      setStatus('Loaded ' + data.services.length + ' services and ' + (data.categories || []).length + ' categories.');
    } catch (error) {
      setStatus('Could not load catalogue: ' + error.message + '. The website feature branch must be deployed before this screen can load live data.');
    } finally { setBusy(false); }
  };

  useEffect(() => { loadCatalogue(); }, []);

  const services = useMemo(() => {
    const list = catalogue?.services || [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(item => String(item.name || '').toLowerCase().includes(q) || String(item.id || '').toLowerCase().includes(q) || String(item.cat || '').toLowerCase().includes(q));
  }, [catalogue, query]);

  const setEdit = (id, field, value) => setEdits(previous => ({ ...previous, [id]: { ...(previous[id] || {}), [field]: value } }));
  const editOf = (service, field) => edits[service.id]?.[field] !== undefined ? edits[service.id][field] : service[field];

  const pickPhoto = async (service, file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setStatus('Please choose a JPG, PNG or WebP image.'); return; }
    if (file.size > 2 * 1024 * 1024) { setStatus('Image is larger than 2 MB. Please choose a smaller image.'); return; }
    try {
      const base64 = await fileToBase64(file);
      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      setPhotos(previous => ({ ...previous, [service.id]: { base64, name: service.id + '.' + extension, type: file.type } }));
      notify?.('Photo ready for ' + service.name + '. Press Save & publish.');
    } catch (error) { setStatus('Could not read photo: ' + error.message); }
  };

  const publish = async () => {
    if (!settings.token) { setStatus('Add a fine-grained GitHub token with Contents: Read and write for the website repository.'); return; }
    const dirty = Object.keys(edits).length + Object.keys(photos).length;
    if (!dirty) { setStatus('No changes to publish.'); return; }
    setBusy(true); setStatus('Publishing changes to the website repository…');
    try {
      const overridesPath = 'public/assets/catalogue-overrides.json';
      const existingOverridesFile = await getFile({ ...settings, path: overridesPath });
      let overrides = { updatedAt: null, services: {}, categories: {} };
      if (existingOverridesFile?.content) {
        try { overrides = JSON.parse(decodeURIComponent(escape(atob(existingOverridesFile.content.replace(/\n/g, ''))))); }
        catch { throw new Error('Existing catalogue-overrides.json is invalid JSON; no files were changed.'); }
      }
      overrides.services = { ...(overrides.services || {}) };
      overrides.categories = { ...(overrides.categories || {}) };
      Object.entries(edits).forEach(([id, patch]) => { overrides.services[id] = { ...(overrides.services[id] || {}), ...patch }; });
      overrides.updatedAt = new Date().toISOString();
      await putFile({
        ...settings, path: overridesPath, message: 'Admin: update live service catalogue',
        contentBase64: toBase64(JSON.stringify(overrides, null, 2)), sha: existingOverridesFile?.sha
      });

      const manifestPath = 'public/assets/services/manifest.json';
      const manifestFile = await getFile({ ...settings, path: manifestPath });
      let manifest = { hero: [], categories: {}, services: {} };
      if (manifestFile?.content) {
        try { manifest = JSON.parse(decodeURIComponent(escape(atob(manifestFile.content.replace(/\n/g, ''))))); }
        catch { throw new Error('Existing photo manifest is invalid JSON.'); }
      }
      manifest.hero = Array.isArray(manifest.hero) ? manifest.hero : [];
      manifest.categories = manifest.categories || {};
      manifest.services = manifest.services || {};
      for (const [id, photo] of Object.entries(photos)) {
        const path = 'public/assets/services/' + photo.name;
        const existingPhoto = await getFile({ ...settings, path });
        await putFile({ ...settings, path, message: 'Admin: update service photo ' + id, contentBase64: photo.base64, sha: existingPhoto?.sha });
        manifest.services[id] = photo.name;
      }
      if (Object.keys(photos).length) {
        await putFile({
          ...settings, path: manifestPath, message: 'Admin: update service photo manifest',
          contentBase64: toBase64(JSON.stringify(manifest, null, 2)), sha: manifestFile?.sha
        });
      }
      setEdits({}); setPhotos({});
      setStatus('Published successfully. Vercel will rebuild the website; Android will pick up the public JSON on its next refresh.');
      notify?.('Live catalogue changes pushed to GitHub.');
      await loadCatalogue();
    } catch (error) {
      setStatus('Publish failed: ' + error.message + '. Check that the token has Contents: Read and write access to this repository.');
    } finally { setBusy(false); }
  };

  return <section className="panel">
    <div className="panel-heading">
      <div><h3>Live Data</h3><p>Manage service names, prices, MRP and photos. Published changes flow to the website and compatible Android app.</p></div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="select-button" onClick={loadCatalogue} disabled={busy}><RefreshCw size={14}/> Reload</button>
        <button className="primary" onClick={publish} disabled={busy || !catalogue}><Save size={14}/> Save &amp; publish</button>
      </div>
    </div>
    {status && <div className="notice info" role="status">{status}</div>}
    <div className="notice info" style={{ display: 'grid', gap: 8 }}>
      <strong>GitHub connection</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8 }}>
        <input value={settings.owner} onChange={e => setSettings(s => ({ ...s, owner: e.target.value }))} placeholder="GitHub owner" />
        <input value={settings.repo} onChange={e => setSettings(s => ({ ...s, repo: e.target.value }))} placeholder="Website repository" />
        <input value={settings.branch} onChange={e => setSettings(s => ({ ...s, branch: e.target.value }))} placeholder="Branch" />
      </div>
      <input type="password" autoComplete="off" value={settings.token} onChange={e => setSettings(s => ({ ...s, token: e.target.value }))} placeholder="Fine-grained GitHub token (Contents: Read and write)" />
      <button className="select-button" onClick={saveSettings} style={{ justifySelf: 'start' }}>Save connection</button>
      <small>Token is stored only in this browser's localStorage. Never paste a Supabase service-role key or any payment secret here.</small>
    </div>
    <div className="section-heading" style={{ marginTop: 12 }}>
      <div><h2>{services.length} services</h2><p>Current catalogue · edit a field and publish when ready</p></div>
      <label className="select-button" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search services" style={{ border: 0, background: 'transparent', outline: 'none' }} />
      </label>
    </div>
    {!catalogue && <p>Live catalogue is not loaded yet.</p>}
    <div style={{ display: 'grid', gap: 10 }}>
      {services.map(service => <div key={service.id} className="panel" style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '56px minmax(140px,1fr) repeat(2,minmax(90px,120px)) minmax(90px,120px)', gap: 10, alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 10, background: '#f1f1f1', display: 'grid', placeItems: 'center', overflow: 'hidden', fontSize: 22 }}>
            {photos[service.id] ? <img alt="" src={'data:' + photos[service.id].type + ';base64,' + photos[service.id].base64} style={{ width: 56, height: 56, objectFit: 'cover' }}/> : service.image ? <img alt="" src={SITE + service.image} style={{ width: 56, height: 56, objectFit: 'cover' }}/> : service.emoji || '✨'}
          </div>
          <div><strong>{service.name}</strong><small style={{ display: 'block', color: '#8e8e93' }}>{service.id} · {service.cat}</small>
            <input aria-label={'Name for ' + service.id} value={editOf(service, 'name') || ''} onChange={e => setEdit(service.id, 'name', e.target.value)} style={{ marginTop: 6, width: '100%' }}/>
          </div>
          <label style={{ display: 'grid', gap: 4 }}><small>Price ₹</small><input type="number" min="0" value={editOf(service, 'price') ?? ''} onChange={e => setEdit(service.id, 'price', Number(e.target.value))}/></label>
          <label style={{ display: 'grid', gap: 4 }}><small>MRP ₹</small><input type="number" min="0" value={editOf(service, 'mrp') ?? ''} onChange={e => setEdit(service.id, 'mrp', Number(e.target.value))}/></label>
          <label className="select-button" style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Camera size={14}/> Photo<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => pickPhoto(service, e.target.files?.[0])}/>
          </label>
        </div>
      </div>)}
    </div>
    <div className="notice info" style={{ marginTop: 12 }}><Upload size={14}/> Photos are committed to <code>public/assets/services/</code>; the manifest maps each image to its service.</div>
  </section>;
}
