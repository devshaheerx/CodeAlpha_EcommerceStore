import { useState } from 'react';

// If a photo fails to load, hide it. The tinted background stays as a placeholder.
export default function ProductImage({ src, alt = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img src={src} alt={alt} onError={() => setFailed(true)} {...rest} /> : null;
}
