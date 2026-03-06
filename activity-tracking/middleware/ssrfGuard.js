const net = require('net');

const DEFAULT_URL_KEYS = ['url', 'uri', 'endpoint', 'target', 'link'];

function toIpv4Int(ip) {
  return ip.split('.').reduce((accumulator, octet) => {
    return (accumulator << 8) + Number(octet);
  }, 0) >>> 0;
}

function isPrivateIpv4(ip) {
  const value = toIpv4Int(ip);
  const ranges = [
    ['10.0.0.0', '10.255.255.255'],
    ['127.0.0.0', '127.255.255.255'],
    ['169.254.0.0', '169.254.255.255'],
    ['172.16.0.0', '172.31.255.255'],
    ['192.168.0.0', '192.168.255.255'],
    ['0.0.0.0', '0.255.255.255']
  ];

  return ranges.some(([start, end]) => {
    const startValue = toIpv4Int(start);
    const endValue = toIpv4Int(end);
    return value >= startValue && value <= endValue;
  });
}

function isBlockedHostname(hostname) {
  if (!hostname) {
    return true;
  }

  const normalized = hostname.toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized.endsWith('.local') ||
    normalized.endsWith('.internal') ||
    normalized.endsWith('.localhost')
  );
}

function normalizeAllowlist(allowedHosts) {
  if (!allowedHosts) {
    return [];
  }

  if (Array.isArray(allowedHosts)) {
    return allowedHosts.map((item) => item.toLowerCase().trim()).filter(Boolean);
  }

  return String(allowedHosts)
    .split(',')
    .map((item) => item.toLowerCase().trim())
    .filter(Boolean);
}

function validateOutboundUrl(rawUrl, options = {}) {
  const allowedHosts = normalizeAllowlist(options.allowedHosts || process.env.SSRF_ALLOWED_HOSTS);

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch (_) {
    return { valid: false, reason: 'Invalid URL format' };
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return { valid: false, reason: 'Only HTTP/HTTPS URLs are allowed' };
  }

  if (parsedUrl.username || parsedUrl.password) {
    return { valid: false, reason: 'Credentials in URL are not allowed' };
  }

  const hostname = parsedUrl.hostname;

  if (isBlockedHostname(hostname)) {
    return { valid: false, reason: 'Blocked hostname' };
  }

  const ipVersion = net.isIP(hostname);
  if (ipVersion === 4 && isPrivateIpv4(hostname)) {
    return { valid: false, reason: 'Private IPv4 addresses are blocked' };
  }

  if (ipVersion === 6 && (hostname === '::1' || hostname.toLowerCase().startsWith('fc') || hostname.toLowerCase().startsWith('fd') || hostname.toLowerCase().startsWith('fe80'))) {
    return { valid: false, reason: 'Private IPv6 addresses are blocked' };
  }

  if (allowedHosts.length > 0 && !allowedHosts.includes(hostname.toLowerCase())) {
    return { valid: false, reason: 'Hostname is not in SSRF allowlist' };
  }

  return { valid: true };
}

function collectUrlFields(payload, urlKeys, pathPrefix = 'body') {
  const findings = [];

  if (!payload || typeof payload !== 'object') {
    return findings;
  }

  for (const [key, value] of Object.entries(payload)) {
    const currentPath = `${pathPrefix}.${key}`;

    if (urlKeys.includes(key.toLowerCase()) && typeof value === 'string') {
      findings.push({ fieldPath: currentPath, value });
    }

    if (Array.isArray(value)) {
      value.forEach((entry, index) => {
        findings.push(...collectUrlFields(entry, urlKeys, `${currentPath}[${index}]`));
      });
    } else if (value && typeof value === 'object') {
      findings.push(...collectUrlFields(value, urlKeys, currentPath));
    }
  }

  return findings;
}

function ssrfUrlFieldGuard(options = {}) {
  const urlKeys = (options.urlKeys || DEFAULT_URL_KEYS).map((key) => key.toLowerCase());
  const monitorOnly = options.monitorOnly === true || process.env.SSRF_MONITOR_ONLY === 'true';

  return (req, res, next) => {
    const candidates = [
      ...collectUrlFields(req.body, urlKeys, 'body'),
      ...collectUrlFields(req.query, urlKeys, 'query'),
      ...collectUrlFields(req.params, urlKeys, 'params')
    ];

    for (const candidate of candidates) {
      const validation = validateOutboundUrl(candidate.value, options);
      if (!validation.valid) {
        const message = `Blocked potential SSRF payload at ${candidate.fieldPath}: ${validation.reason}`;

        if (monitorOnly) {
          console.warn(`⚠️ ${message}`);
          continue;
        }

        return res.status(400).json({
          error: 'Potential SSRF payload blocked',
          field: candidate.fieldPath,
          reason: validation.reason
        });
      }
    }

    next();
  };
}

module.exports = {
  validateOutboundUrl,
  ssrfUrlFieldGuard
};
