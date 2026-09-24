// Only accept real strings from request bodies. Rejects objects such as { "$ne": "" }
// which would otherwise be passed into a MongoDB query (NoSQL injection).
const str = (v) => (typeof v === 'string' ? v.trim() : '');

const isObjectId = (v) => typeof v === 'string' && /^[a-f\d]{24}$/i.test(v);

const round2 = (n) => Math.round(n * 100) / 100;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { str, isObjectId, round2, escapeRegex };
