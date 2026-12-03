// are the preview server (8765) and the test Chrome (9333) up?
Promise.all([8765, 9333].map(p => fetch('http://127.0.0.1:' + p + (p === 9333 ? '/json/version' : '/')).then(r => p + ':' + r.status).catch(() => p + ':down'))).then(r => console.log(r.join(' ')));
