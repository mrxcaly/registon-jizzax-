(function () {
  if (!window.REGISTON_USER || typeof io === 'undefined') return;

  const socket = io();

  socket.on('connect', () => {
    socket.emit('join', window.REGISTON_USER);
  });

  socket.on('new-request', (data) => {
    if (typeof window.onNewRequest === 'function') {
      window.onNewRequest(data);
    }
  });

  socket.on('request-arrived', (data) => {
    if (typeof window.onRequestArrived === 'function') {
      window.onRequestArrived(data);
    }
  });
})();
