const net=require('net'),tls=require('tls'),fs=require('fs');
const ctx=tls.createSecureContext({key:fs.readFileSync('/certs/key.pem'),cert:fs.readFileSync('/certs/cert.pem')});
net.createServer(s=>{
  s.once('data',d=>{
    const isSsl=d.length===8&&d.readInt32BE(4)===80877103;
    const start=(sock)=>{
      const up=net.connect(5432,'host.docker.internal');
      sock.pipe(up);up.pipe(sock);
      sock.on('error',()=>up.destroy());up.on('error',()=>sock.destroy());
    };
    if(isSsl){s.write('S');const t=new tls.TLSSocket(s,{isServer:true,secureContext:ctx});t.on('secure',()=>start(t));t.on('error',()=>s.destroy());}
    else{const up=net.connect(5432,'host.docker.internal',()=>{up.write(d);s.pipe(up);up.pipe(s);});s.on('error',()=>up.destroy());up.on('error',()=>s.destroy());}
  });
}).listen(5433,'0.0.0.0');
// NATS plain tunnel
net.createServer(c=>{const u=net.connect(4222,'host.docker.internal');c.pipe(u);u.pipe(c);c.on('error',()=>u.destroy());u.on('error',()=>c.destroy());}).listen(4223,'0.0.0.0');
// Redis plain rebait like NATS: 6380 -> 6379, TLS terminated by Redis itself
net.createServer(c=>{const u=net.connect(6379,"host.docker.internal");c.pipe(u);u.pipe(c);c.on("error",()=>u.destroy());u.on("error",()=>c.destroy());}).listen(6380,"0.0.0.0");
