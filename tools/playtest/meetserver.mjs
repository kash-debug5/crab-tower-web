// A stand-in for the public PeerJS server, so that the tests need no internet and disturb nobody. It answers like the real one.
import {createServer} from 'node:http';import {createHash} from 'node:crypto';
export async function meetserver(port=8700){
  const ids=new Map(),me={log:[],down:false,slow:0,taken:0,ids};
  const frame=s=>{const b=Buffer.from(s),n=b.length,h=n<126?Buffer.from([0x81,n]):n<65536?Buffer.from([0x81,126,n>>8,n&255]):null;return Buffer.concat([h,b])};
  const s=createServer((q,r)=>{r.writeHead(200);r.end('ok')});
  s.on('upgrade',(q,sock)=>{
    if(me.down)return sock.destroy();const u=new URL(q.url,'http://x'),id=u.searchParams.get('id'),token=u.searchParams.get('token');
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+createHash('sha1').update(q.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
    const send=m=>{if(!sock.destroyed)me.slow?setTimeout(()=>sock.write(frame(JSON.stringify(m))),me.slow):sock.write(frame(JSON.stringify(m)))},bye=()=>setTimeout(()=>sock.end(Buffer.from([0x88,2,3,232])),20);
    me.log.push('+'+id);sock.on('error',()=>{});
    const had=ids.get(id);
    if(me.taken>0||had&&had.token!==token){if(me.taken>0)me.taken--;send({type:'ID-TAKEN',payload:{msg:'ID is taken'}});return bye()}
    if(had){had.send({type:'ID-TAKEOVER'});had.bye()}
    const mine={token,send,bye,sock};ids.set(id,mine);send({type:'OPEN'});
    let buf=Buffer.alloc(0);sock.on('data',d=>{buf=Buffer.concat([buf,d]);for(;;){
      if(buf.length<2)return;const op=buf[0]&15;let n=buf[1]&127,at=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);at=4}else if(n===127){if(buf.length<10)return;n=Number(buf.readBigUInt64BE(2));at=10}
      if(buf.length<at+4+n)return;const key=buf.subarray(at,at+4),body=Buffer.from(buf.subarray(at+4,at+4+n));for(let i=0;i<n;i++)body[i]^=key[i&3];buf=buf.subarray(at+4+n);
      if(op===8){sock.end();return}if(op!==1)continue;let m;try{m=JSON.parse(body)}catch{continue}if(m.type==='HEARTBEAT'){me.log.push('beat '+id);continue}
      const ok={OFFER:q=>q?.sdp?.sdp&&q.connectionId&&q.type==='data',ANSWER:q=>q?.sdp?.sdp&&q.connectionId,CANDIDATE:q=>q?.candidate&&q.connectionId}[m.type]?.(m.payload);me.log.push(`${m.type} ${id} > ${m.dst}`);
      if(!ok){me.log.push('BAD '+body.toString().slice(0,200));sock.end();return}
      const to=ids.get(m.dst);if(to)to.send({...m,src:id});else send({type:'EXPIRE',src:m.dst,dst:id});
    }});
    sock.on('close',()=>{me.log.push('-'+id);if(ids.get(id)===mine)ids.delete(id)});
  });
  await new Promise(r=>s.listen(port,'127.0.0.1',r));me.at=`ws://127.0.0.1:${port}/peerjs?key=peerjs&version=1.5.4`;me.cut=id=>ids.get(id)?.sock.destroy();me.close=()=>{for(const q of ids.values())q.sock.destroy();s.close()};return me;
}
