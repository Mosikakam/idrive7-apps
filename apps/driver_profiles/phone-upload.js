'use strict';
// Temporary upload-only HTTP page on the BMW hotspot. Compatible with Node 8.
// No shell, root, firewall changes, cloud or profile service access.
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const A = require('./avatars');
const HOST = '172.16.222.97', PORT = 8471;
const URL = 'http://' + HOST + ':' + PORT;
const LIFE = 300000;

function page(limit) {
    return '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Driver Profiles</title><style>body{font:17px system-ui;background:#10151d;color:white;max-width:480px;margin:32px auto;padding:0 20px}input,button{box-sizing:border-box;font:inherit;width:100%;margin:12px 0;padding:12px;border-radius:8px}button{background:#176de1;color:white;border:0}p{line-height:1.5}#status{white-space:pre-wrap}</style><h2>Driver Profiles</h2><p>Введите код с экрана BMW и выберите фотографию. При необходимости она будет уменьшена до JPG 256 × 256 на телефоне.</p><input id="pin" maxlength="8" autocomplete="off" autocapitalize="off" placeholder="Код с экрана BMW"><input type="file" id="file" accept="image/*"><button id="send">Загрузить аватар</button><p id="status" role="status"></p><script>' +
    'var limit=' + limit + ';' +
    'var el=function(id){return document.getElementById(id)};function msg(s){el("status").textContent=s} ' +
    'function convert(f){return new Promise(function(resolve,reject){var im=new Image(),u=window.URL.createObjectURL(f);im.onerror=function(){window.URL.revokeObjectURL(u);reject(new Error("Не удалось открыть фото. Выберите JPG или PNG."))};im.onload=function(){window.URL.revokeObjectURL(u);try{var c=document.createElement("canvas");c.width=c.height=256;var g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,256,256);var m=Math.min(im.width,im.height);g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);var q=.92;function step(){c.toBlob(function(b){if(b&&b.size<=limit){resolve(b)}else if(q>.25){q-=.12;step()}else{reject(new Error("Не удалось уменьшить фото до лимита"))}},"image/jpeg",q)}step()}catch(e){reject(e)}};im.src=u})} ' +
    'el("send").onclick=function(){var f=el("file").files[0],pin=el("pin").value.trim().toLowerCase();if(!f||!/^[a-f0-9]{8}$/.test(pin)){msg("Выберите фото и введите 8 символов кода");return}if(f.size>25*1024*1024){msg("Фото слишком большое");return}el("send").disabled=true;msg("Обработка...");var work=(f.type==="image/jpeg"&&f.size<=limit)?Promise.resolve(f):convert(f);work.then(function(b){return fetch("/upload",{method:"POST",headers:{"Content-Type":"image/jpeg","X-Avatar-Code":pin},body:b,cache:"no-store"})}).then(function(r){return r.text().then(function(t){if(!r.ok)throw new Error(t);return t})}).then(function(t){msg(t+"\\nМожно выбрать ещё фото. Затем выберите аватар на экране BMW.");el("file").value=""}).catch(function(e){msg(e.message||"Ошибка связи с BMW")}).then(function(){el("send").disabled=false})};</script></html>';
}

function save(dataDir, cfg, bytes) {
    if (!Buffer.isBuffer(bytes) || bytes.length < 5 || bytes.length > A.maxKB(cfg)*1024 ||
        bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255 ||
        bytes[bytes.length-2] !== 255 || bytes[bytes.length-1] !== 217) throw new Error('Invalid JPG');
    const dir = A.ensureDir(dataDir), existing = A.list(dataDir,cfg);
    if (existing.error || !existing.exists || existing.files.length >= A.MAX_FILES) throw new Error('Folder unavailable or full');
    const name = 'phone-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex') + '.jpg';
    const dest = path.join(dir,name);
    let fd;
    try {
        fd = fs.openSync(dest,'wx',0o600);
        fs.writeFileSync(fd,bytes);
        fs.closeSync(fd);
        fd = undefined;
    } catch (e) {
        if (fd !== undefined) { try { fs.closeSync(fd); } catch (_) {} try { fs.unlinkSync(dest); } catch (_) {} }
        throw e;
    }
    return name;
}

class PhoneUpload {
    constructor(dataDir,cfg,change) {
        this.dataDir=dataDir; this.cfg=cfg; this.change=change;
        this.server=null; this.timer=null; this.sockets=[]; this.code=''; this.status=''; this.attempts=0; this.busy=false;
    }
    notify() { try { this.change(); } catch (_) {} }
    start() {
        if (this.server) return;
        try {
            A.ensureDir(this.dataDir);
            this.code=crypto.randomBytes(4).toString('hex'); this.attempts=0;
            this.status='Starting phone upload...';
            const server=http.createServer((req,res)=>{
                try { this.handle(req,res,server); } catch (_) { this.reply(res,500,'Upload unavailable'); }
            });
            this.server=server; server.maxConnections=4; server.timeout=10000;
            server.on('connection',sock=>{
                this.sockets.push(sock); sock.on('error',()=>{});
                sock.on('close',()=>{this.sockets=this.sockets.filter(s=>s!==sock);});
            });
            server.on('clientError',(err,sock)=>sock.destroy());
            server.on('error',err=>{if(this.server===server)this.stop('Phone upload unavailable: '+(err.code||'network error'));});
            server.listen(PORT,HOST,()=>{
                if(this.server!==server)return;
                this.status=URL+'  Code: '+this.code+' (5 min)';
                this.notify();
            });
            this.timer=setTimeout(()=>this.stop('Phone upload expired'),LIFE);
        } catch(e) { this.stop('Phone upload unavailable: '+(e.code||'initialization error')); }
        this.notify();
    }
    stop(reason) {
        if(this.timer)clearTimeout(this.timer);
        this.timer=null;
        const server=this.server; this.server=null; this.code=''; this.busy=false;
        this.sockets.slice().forEach(s=>s.destroy()); this.sockets=[];
        if(server){try{server.close();}catch(_){}}
        this.status=reason||''; this.notify();
    }
    reply(res,status,body,type) {
        if(res.finished||res.destroyed)return;
        res.writeHead(status,{'Content-Type':type||'text/plain; charset=utf-8','Cache-Control':'no-store',
            'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
            'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
            'Connection':'close'});
        res.end(body);
    }
    handle(req,res,server) {
        if(this.server!==server||req.headers.host!==HOST+':'+PORT)return this.reply(res,403,'Forbidden');
        if(req.method==='GET'&&req.url==='/')return this.reply(res,200,page(A.maxKB(this.cfg)*1024),'text/html; charset=utf-8');
        if(req.method!=='POST'||req.url!=='/upload')return this.reply(res,404,'Not found');
        if(req.headers.origin&&req.headers.origin!==URL)return this.reply(res,403,'Forbidden');
        if(this.busy)return this.reply(res,409,'Another upload is running');
        const supplied=Buffer.from(String(req.headers['x-avatar-code']||'')),expected=Buffer.from(this.code);
        if(!expected.length||supplied.length!==expected.length||!crypto.timingSafeEqual(supplied,expected)){
            this.attempts++;
            this.reply(res,403,'Wrong code. Check the BMW screen.');
            if(this.attempts>=6){this.code='';setTimeout(()=>{if(this.server===server)this.stop('Too many wrong codes. Start phone upload again.');},250);}
            return;
        }
        const limit=A.maxKB(this.cfg)*1024,declared=Number(req.headers['content-length']);
        if(req.headers['content-type']!=='image/jpeg'||!Number.isInteger(declared)||declared<5||declared>limit)return this.reply(res,413,'Invalid JPG or size exceeds limit');
        this.busy=true;
        let size=0,chunks=[],done=false;
        const finish=()=>{if(!done){done=true;if(this.server===server)this.busy=false;}};
        req.on('error',finish); req.on('aborted',finish); res.on('close',finish);
        req.on('data',b=>{if(done)return;size+=b.length;if(size>limit||size>declared){finish();chunks=[];req.destroy();return;}chunks.push(b);});
        req.on('end',()=>{
            if(done)return;finish();
            if(this.server!==server||!this.code||size!==declared)return this.reply(res,400,'Upload interrupted');
            try{save(this.dataDir,this.cfg,Buffer.concat(chunks,size));this.reply(res,200,'Фото загружено.');this.notify();}
            catch(e){this.reply(res,400,'JPG rejected, folder unavailable or six slots occupied.');}
        });
    }
}
module.exports={PhoneUpload,save,page,HOST,PORT};
