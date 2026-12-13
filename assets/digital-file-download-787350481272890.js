import { zcAdapter } from './network-adapter-517015353411905.js';

const STS_EXPIRES_AFTER = '300';
const STS_SIGNED_HEADERS = 'x-stratus-extra';

function getHost(el) {
  return el.closest('[data-digital-downloads]');
}

function getLoader(host) {
  return host?.querySelector('[page-loader]') || document.querySelector('[page-loader]');
}

function setLoading(host, isLoading) {
  const loader = getLoader(host);
  if (!loader) return;
  loader.classList.toggle('hidden', !isLoading);
}

function showError(host, message) {
  const fallback =
    host?.getAttribute('data-download-error') ||
    'There was an error downloading the file. Please try again later.';
  const text = message && String(message).trim() ? String(message).trim() : fallback;
  const statusEl = document.querySelector('status-message');
  if (statusEl && typeof statusEl.showError === 'function') {
    statusEl.showError(text);
    return;
  }
  window.alert(text);
}

function getGuestCartId() {
  try {
    const fromQuery = new URLSearchParams(window.location.search).get('cart_id');
    if (fromQuery) {
      return fromQuery;
    }
    const match = window.location.pathname.match(/\/orders\/([^/]+)/);
    return match?.[1] || '';
  } catch (_e) {
    return '';
  }
}

function resolveEntityId(button, host) {
  const entityType = button.getAttribute('data-entity-type') || host?.getAttribute('data-entity-type');
  if (entityType === 'cart') {
    return getGuestCartId();
  }
  const fromButton = button.getAttribute('data-entity-id');
  if (fromButton) return fromButton;
  const fromHost = host?.getAttribute('data-entity-id');
  if (fromHost) return fromHost;
  return '';
}

function resolveStratusDomain(host) {
  const domain = host?.getAttribute('data-stratus-domain') || '';
  return domain.replace(/\/$/, '');
}

function buildSignedUrlRequest(entityType, entityId, lineItemId) {
  if (entityType === 'cart') {
    return `/storefront/api/v1/signedurl?cart_id=${encodeURIComponent(entityId)}&line_item_id=${encodeURIComponent(lineItemId)}`;
  }
  return `/storefront/api/v1/salesorders/${encodeURIComponent(entityId)}/signedurl?line_item_id=${encodeURIComponent(lineItemId)}`;
}

function buildSignedZipUrl(stratusDomain, signature) {
  if (!stratusDomain || !signature) return '';
  return (
    stratusDomain +
    '/_signed?zip&stsSignature=' +
    signature +
    '&stsExpiresAfter=' +
    STS_EXPIRES_AFTER +
    '&stsSignedHeaders=' +
    STS_SIGNED_HEADERS
  );
}

async function parseSignedUrlPayload(response) {
  const data = await response.json();
  const signedurl = data?.signedurl || data?.data?.signedurl;
  const signature = signedurl?.signature;
  const objectKeys = signedurl?.object_keys;
  if (!signature || !Array.isArray(objectKeys) || objectKeys.length === 0) {
    throw new Error(data?.message || data?.error || (typeof signedurl === 'string' ? signedurl : '') || '');
  }
  return { signature, objectKeys };
}

function buildStratusExtraHeader(entityType, entityId, variantId) {
  const extraHeaders = {};
  if (entityType === 'cart') {
    extraHeaders.cart_id = entityId;
  } else {
    extraHeaders.salesorder_id = entityId;
  }
  extraHeaders.variant_id = variantId;
  return JSON.stringify(extraHeaders);
}

async function requestZipBlob({ zipUrl, objectKeys, entityType, entityId, variantId }) {
  const response = await fetch(zipUrl, {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
      'x-stratus-extra': buildStratusExtraHeader(entityType, entityId, variantId)
    },
    body: JSON.stringify({
      objects: objectKeys.map((key) => ({ key }))
    })
  });
  const contentType = (response.headers.get('Content-Type') || '').toLowerCase();
  if (!response.ok || (!contentType.includes('application/zip') && !contentType.includes('octet-stream'))) {
    let message = '';
    try {
      if (contentType.includes('json')) {
        const errJson = await response.json();
        message = errJson?.message || errJson?.error || '';
      } else {
        const text = await response.text();
        try {
          const errJson = JSON.parse(text);
          message = errJson?.message || errJson?.error || '';
        } catch (_e) { /* ignore */ }
      }
    } catch (_e) { /* ignore */ }
    throw new Error(message);
  }
  return response.blob();
}

function triggerBrowserDownload(blob, fileName) {
  const safeName = (fileName || 'digital-files').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'digital-files';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName.endsWith('.zip') ? safeName : `${safeName}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  return url;
}

async function handleDigitalDownload(button) {
  const host = getHost(button);
  const entityType = button.getAttribute('data-entity-type') || host?.getAttribute('data-entity-type') || 'salesorder';
  const entityId = resolveEntityId(button, host);
  const lineItemId = button.getAttribute('data-line-item-id');
  const variantId = button.getAttribute('data-variant-id');
  const fileName = button.getAttribute('data-file-name') || 'digital-files';
  const stratusDomain = resolveStratusDomain(host);

  if (!entityId || !lineItemId || !variantId || !stratusDomain) {
    showError(host);
    return;
  }

  setLoading(host, true);
  try {
    const signedResponse = await zcAdapter.fetch(buildSignedUrlRequest(entityType, entityId, lineItemId), {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    if (!signedResponse.ok) {
      let message = '';
      try {
        const errJson = await signedResponse.json();
        message = errJson?.message || errJson?.error || '';
      } catch (_e) { /* ignore */ }
      throw new Error(message);
    }
    const { signature, objectKeys } = await parseSignedUrlPayload(signedResponse);
    const zipUrl = buildSignedZipUrl(stratusDomain, signature);
    if (!zipUrl) {
      throw new Error('');
    }
    const blob = await requestZipBlob({
      zipUrl,
      objectKeys,
      entityType,
      entityId,
      variantId
    });
    setLoading(host, false);
    const objectUrl = triggerBrowserDownload(blob, fileName);
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
      window.location.reload();
    }, 1000);
  } catch (error) {
    console.error(error);
    showError(host, error?.message);
    setLoading(host, false);
  }
}

function onClick(event) {
  const button = event.target.closest('[data-digital-download]');
  if (!button) return;
  event.preventDefault();
  handleDigitalDownload(button);
}

document.addEventListener('click', onClick);
