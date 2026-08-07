function registerSockets(io) {
  io.on('connection', (socket) => {
    socket.on('join', ({ role, id }) => {
      if (role === 'admin') {
        socket.join('admin');
      } else if (role === 'support' && id) {
        socket.join(`support-${id}`);
      }
    });
  });
}

module.exports = registerSockets;
