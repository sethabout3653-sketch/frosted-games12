const fs = require('fs');
let code = fs.readFileSync('public/proxy/epoxy.mjs', 'utf8');

// I will extract the exact code from epoxy.mjs using regex to be safe
const requestStart = '  async request(remote, method, body, headers, signal) {';
const requestEnd = '  connect(url, protocols, requestHeaders, onopen, onmessage, onclose, onerror) {';

if (code.includes(requestStart) && code.includes(requestEnd)) {
  const startIndex = code.indexOf(requestStart);
  const endIndex = code.indexOf(requestEnd);
  
  const replacementStr = `  async request(remote, method, body, headers, signal) {
    if (body instanceof Blob) body = await body.arrayBuffer();
    
    const WISPS = [
      this.wisp,
      "wss://wisp.mercurywork.shop/",
      "wss://wisp.terbiumon.top/wisp/",
      "wss://anura.pro/"
    ];
    let lastErr = null;

    let headersObj = {};
    if (headers && typeof headers[Symbol.iterator] === 'function') {
      for (let [key, value] of headers) {
        headersObj[key] = value;
      }
    } else if (headers) {
      for (let key in headers) {
        headersObj[key] = headers[key];
      }
    }

    for (let i = 0; i < WISPS.length; i++) {
      let currentWisp = WISPS[i];
      if (i > 0 && currentWisp === this.wisp) continue;

      try {
        let activeClient = this.client;
        if (currentWisp !== this.wisp) {
          let options = new EpoxyClientOptions();
          options.user_agent = navigator.userAgent;
          opts.forEach((x) => this.setopt(options, x));
          activeClient = new EpoxyClient(currentWisp, options);
        }

        let res = await activeClient.fetch(remote.href, {
          method,
          body,
          headers: headersObj,
          redirect: "manual",
        });
        
        let outHeadersObj = {};
        let rawH = res.headers || res.rawHeaders || {};
        if (typeof rawH.entries === 'function') {
          for (let [key, value] of rawH.entries()) {
            outHeadersObj[key] = outHeadersObj[key] ? [].concat(outHeadersObj[key], value) : value;
          }
        } else if (typeof rawH[Symbol.iterator] === 'function') {
          for (let [key, value] of rawH) {
            outHeadersObj[key] = outHeadersObj[key] ? [].concat(outHeadersObj[key], value) : value;
          }
        } else if (typeof rawH === 'object') {
          for (let [key, value] of Object.entries(rawH)) {
             outHeadersObj[key] = value;
          }
        }
        let lowercasedHeaders = {};
        for (let key in outHeadersObj) {
          lowercasedHeaders[key.toLowerCase()] = outHeadersObj[key];
        }
        let headersEntries = lowercasedHeaders;
        return {
          body: res.body,
          headers: headersEntries,
          status: res.status,
          statusText: res.statusText,
        };
      } catch (err) {
        lastErr = err;
        let errMsg = String(err);
        if (errMsg.includes("tls handshake eof") || errMsg.includes("UnexpectedEof") || errMsg.includes("hyper_util::client::legacy::Error") || errMsg.includes("Connect, Io")) {
          console.warn("[Epoxy] TLS handshake failed with WISP server " + currentWisp + " for " + remote.href + ", falling back to another node...");
          continue;
        }
        throw err;
      }
    }
    
    console.error(lastErr);
    throw lastErr;
  }
  
`;

  code = code.substring(0, startIndex) + replacementStr + code.substring(endIndex);
  fs.writeFileSync('public/proxy/epoxy.mjs', code);
  console.log("Successfully patched epoxy.mjs with fallback logic for tls handshake eof");
} else {
  console.log("Could not find boundaries.");
}
