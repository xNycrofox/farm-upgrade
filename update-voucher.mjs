#!/usr/bin/env node
// Run locally: node update-voucher.mjs
// No plaintext values are written to disk; only a new encrypted voucher.json.
import {createCipheriv,createDecipheriv,randomBytes,createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {Writable} from 'node:stream';
const sink=new Writable({write(chunk,enc,cb){cb()}});
const rl=createInterface({input:process.stdin,output:sink,terminal:true});
function ask(prompt){return new Promise(resolve=>{process.stderr.write(prompt+' ');rl.question('',value=>{process.stderr.write('\n');resolve(value.trim())})})}
try{
const access=(await ask('Zugangscode (verdeckt):')).toUpperCase().replace(/[\s-]/g,'');
if(!/^[0-9A-HJKMNP-TV-Z]{16}$/.test(access))throw Error('Ungültiger Zugangscode');
const key=createHash('sha256').update('farm-upgrade/v2:'+access).digest();
const old=JSON.parse(readFileSync('voucher.json','utf8'));
const joined=Buffer.from(old.ciphertext,'base64url');
const oldCipher=createDecipheriv('aes-256-gcm',key,Buffer.from(old.iv,'base64url'));
oldCipher.setAAD(Buffer.from('farm-upgrade/v2'));oldCipher.setAuthTag(joined.subarray(-16));
const data=JSON.parse(Buffer.concat([oldCipher.update(joined.subarray(0,-16)),oldCipher.final()]).toString('utf8'));
const product=await ask('Name des gewählten Add-ons (verdeckt):');
const code=await ask('Produktschlüssel (verdeckt):');
if(!product||!code)throw Error('Beide Angaben sind erforderlich');
const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,iv);
cipher.setAAD(Buffer.from('farm-upgrade/v2'));
const ciphertext=Buffer.concat([cipher.update(JSON.stringify({...data,status:'ready',product,code}),'utf8'),cipher.final(),cipher.getAuthTag()]);
const check=createDecipheriv('aes-256-gcm',key,iv);check.setAAD(Buffer.from('farm-upgrade/v2'));check.setAuthTag(ciphertext.subarray(-16));
const verified=JSON.parse(Buffer.concat([check.update(ciphertext.subarray(0,-16)),check.final()]).toString('utf8'));
if(verified.code!==code||verified.product!==product)throw Error('Prüfung fehlgeschlagen');
writeFileSync('voucher.json',JSON.stringify({v:2,iv:iv.toString('base64url'),ciphertext:ciphertext.toString('base64url')})+'\n');
console.log('Neue verschlüsselte voucher.json erstellt. Committe ausschließlich voucher.json.');
}catch(e){console.error('Abbruch: '+e.message);process.exitCode=1}finally{rl.close()}
